/**
 * The site's sound: the acid studio (a 303 and a 909, see studio/rig.ts)
 * running on Tone.js's transport. Tone.js (~100 kB gzip) is only downloaded
 * the first time someone presses a button that makes sound.
 */
import { type Drum, noteFrequency, STEPS } from "./studio/pattern";
import { studioStore } from "./studio/store";

type Engine = {
  start(): void;
  stop(): void;
  /** One 303 note, e.g. "C3". */
  note(note: string): void;
  previewDrum(drum: Drum): void;
  previewNote(row: number, accent: boolean): void;
};

declare global {
  interface Window {
    TONE_SILENCE_LOGGING?: boolean;
    webkitAudioContext?: typeof AudioContext;
  }
}

let context: AudioContext | null = null;
let engine: Promise<Engine | null> | null = null;
let ready = false;
let running = false;
let meterRef: { getValue(): number | number[] } | null = null;

/** True once Tone.js has downloaded and the machines are built. */
export const audioReady = () => ready;

/* The system stopped the sound (an iPhone call, Siri…): the UI must follow. */
const interruptListeners = new Set<() => void>();

export function onInterrupt(listener: () => void): () => void {
  interruptListeners.add(listener);
  return () => {
    interruptListeners.delete(listener);
  };
}

/**
 * iPhone audio session (Safari 16.4+). "playback" plays through the silent
 * switch but pauses the visitor's other music, so it is only used while the
 * loop plays; blips and previews stay "auto".
 */
function setSession(type: "playback" | "auto"): void {
  const session = (navigator as { audioSession?: { type: string } })
    .audioSession;
  if (session && session.type !== type) session.type = type;
}

/* A stopped context still renders silence: let it sleep after a while. */
const SLEEP_MS = 4000;
let sleepTimer: ReturnType<typeof setTimeout> | undefined;
/** We suspended the context ourselves: its state changes are not the system. */
let sleeping = false;

function sleepSoon(): void {
  clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => {
    if (running || context?.state !== "running") return;
    sleeping = true;
    void context.suspend();
    setSession("auto");
  }, SLEEP_MS);
}

/* The step that is sounding right now, for the studio's lights (-1 = stopped). */
const stepListeners = new Set<(step: number) => void>();

export function onStep(listener: (step: number) => void): () => void {
  stepListeners.add(listener);
  return () => {
    stepListeners.delete(listener);
  };
}

const emitStep = (step: number) =>
  stepListeners.forEach((listener) => listener(step));

/**
 * Must run synchronously inside the click/key handler: Safari only lets
 * audio start from the user's gesture itself, not after an await.
 */
export function unlockAudio(): void {
  if (typeof window === "undefined") return;
  const Ctor = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctor) return;
  clearTimeout(sleepTimer);
  try {
    context ??= new Ctor();
  } catch (error) {
    // Too many contexts, or audio disabled: the site works without sound.
    console.error("[audio]", error);
    return;
  }
  // "suspended", or Safari's "interrupted" after a call.
  if (context.state !== "running" && context.state !== "closed")
    void context.resume().catch(() => {});
}

/** Warm up the download when the pointer gets close to a sound button. */
export function preloadAudio(): void {
  if (typeof window === "undefined") return;
  window.TONE_SILENCE_LOGGING = true;
  // A failed download shows up (and is handled) when the sound is asked for.
  import("tone").catch(() => {});
  import("./studio/rig").catch(() => {});
}

export function audioLevel(): number {
  if (!running || !meterRef) return 0;
  const value = meterRef.getValue();
  const v = Array.isArray(value) ? value[0] : value;
  return Math.min(1, (Number.isFinite(v) ? v : 0) * 2);
}

export function getAudio(): Promise<Engine | null> {
  unlockAudio();
  engine ??= build().catch((error) => {
    console.error("[audio]", error);
    engine = null;
    return null;
  });
  return engine;
}

async function build(): Promise<Engine | null> {
  if (!context) return null;
  window.TONE_SILENCE_LOGGING = true;
  const [Tone, { createMaster, createRig }] = await Promise.all([
    import("tone"),
    import("./studio/rig"),
  ]);
  // `true` closes the context Tone.js made for itself on import.
  Tone.setContext(context, true);
  await Tone.start();
  // Less scheduling delay, so the grid answers the finger quickly.
  Tone.getContext().lookAhead = 0.06;

  const transport = Tone.getTransport();
  const draw = Tone.getDraw();

  const meter = new Tone.Meter({ smoothing: 0.6, normalRange: true });
  const master = createMaster(Tone);
  master.output.connect(meter);
  master.output.toDestination();
  meterRef = meter;

  const rig = createRig(Tone, master.input);

  transport.swingSubdivision = "16n";
  // Runs on every studio change (even opening it), so only touch what moved:
  // rewriting the tempo while playing can nudge the timing.
  let bpm = 0;
  let swing = -1;
  const apply = () => {
    const { pattern } = studioStore.get();
    rig.setSound(pattern);
    if (pattern.bpm !== bpm) {
      bpm = pattern.bpm;
      transport.bpm.value = bpm;
    }
    if (pattern.swing !== swing) {
      swing = pattern.swing;
      // 0.5 is a triplet feel, about the 909's heaviest shuffle.
      transport.swing = swing * 0.5;
    }
  };
  apply();
  studioStore.subscribe(apply);

  let step = 0;
  transport.scheduleRepeat(
    (time) => {
      const i = step % STEPS;
      step++;
      const { pattern, mute } = studioStore.get();
      rig.step(i, time, pattern, mute);
      // A hidden tab never draws: queued lights would pile up for hours.
      if (!document.hidden) draw.schedule(() => emitStep(i), time);
    },
    "16n",
    0,
  );

  const stop = () => {
    transport.stop();
    rig.silence();
    draw.cancel(0);
    running = false;
    emitStep(-1);
    sleepSoon();
  };

  const raw = context;
  raw.addEventListener("statechange", () => {
    if (raw.state === "running") sleeping = false;
    // Any other change while playing comes from the system (a call, Siri…).
    if (!running || sleeping || raw.state === "running") return;
    stop();
    interruptListeners.forEach((listener) => listener());
  });

  ready = true;
  return {
    start() {
      unlockAudio();
      setSession("playback");
      step = 0;
      transport.start("+0.05", 0);
      running = true;
    },
    stop,
    note(note) {
      rig.note(Tone.Frequency(note).toFrequency());
      sleepSoon();
    },
    previewDrum(drum) {
      rig.drum(drum, studioStore.get().pattern.drumSound);
      sleepSoon();
    },
    previewNote(row, accent) {
      const { tune } = studioStore.get().pattern.acidSound;
      rig.note(noteFrequency(row, tune), accent);
      sleepSoon();
    },
  };
}
