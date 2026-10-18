import { audioReady, getAudio, onInterrupt, unlockAudio } from "./audio";
import { fxStore, prefersReducedMotion } from "./store";
import type { Drum } from "./studio/pattern";
import { hydrateStudio, studioStore } from "./studio/store";

export function announce(message: string): void {
  // Screen readers skip a message identical to the last one: tweak it.
  const last = fxStore.get().announcement;
  fxStore.set({
    announcement: last === message ? `${message}\u00a0` : message,
  });
}

/*
 * What the visitor last asked for. Tone.js may still be downloading, so each
 * press only records it, and it is applied once the sound is ready: a quick
 * "play, stop" ends stopped, and closing the studio cancels its auto-start.
 */
let wantPlaying = false;
let syncing: Promise<void> | null = null;

function requestPlaying(on: boolean): void {
  unlockAudio();
  wantPlaying = on;
  fxStore.set({ starting: on && !fxStore.get().playing && !audioReady() });
  syncing ??= applyPlaying().finally(() => {
    syncing = null;
  });
}

async function applyPlaying(): Promise<void> {
  const audio = await getAudio();
  fxStore.set({ starting: false });
  const want = wantPlaying;
  if (!audio) {
    wantPlaying = false;
    if (want) announce("El sonido no ha podido arrancar. Prueba otra vez.");
    return;
  }
  if (want === fxStore.get().playing) return;
  if (want) audio.start();
  else audio.stop();
  fxStore.set({ playing: want });
  if (want) studioStore.set({ shared: false });
  announce(want ? "Acid sonando" : "Acid parado");
}

onInterrupt(() => {
  wantPlaying = false;
  fxStore.set({ playing: false });
  announce("Acid parado");
});

/** Call it straight from a click or key handler (see unlockAudio). */
export function togglePlay(): void {
  requestPlaying(!wantPlaying);
}

/** "Dale al acid": the 303 and the 909 come out, and the loop starts. */
export function openStudio(): void {
  unlockAudio();
  hydrateStudio();
  studioStore.set({ open: true });
  if (!wantPlaying) requestPlaying(true);
}

/** The machines go away; the music keeps playing. */
export function closeStudio(): void {
  studioStore.set({ open: false });
  // Closed before the sound loaded: don't start it behind the visitor's back.
  if (wantPlaying && !fxStore.get().playing) requestPlaying(false);
}

export function setParty(on: boolean): void {
  fxStore.set({ party: on });
  announce(on ? "Modo fiesta activado" : "Modo fiesta desactivado");
  if (on && !wantPlaying && !prefersReducedMotion()) requestPlaying(true);
  else if (!on && wantPlaying && !fxStore.get().playing) requestPlaying(false);
}

/** One TB-303 note, e.g. when a nav key is pressed. */
export async function playNote(note: string): Promise<void> {
  unlockAudio();
  const startedAt = performance.now();
  const audio = await getAudio();
  // If Tone.js took long to download, a late blip would feel like a bug.
  if (audio && performance.now() - startedAt < 400) audio.note(note);
}

/** Lets you hear a step you just switched on, while the loop is stopped. */
export async function preview(
  sound: { drum: Drum } | { row: number; accent: boolean },
): Promise<void> {
  if (fxStore.get().playing) return;
  unlockAudio();
  const audio = await getAudio();
  if (!audio) return;
  if ("drum" in sound) audio.previewDrum(sound.drum);
  else audio.previewNote(sound.row, sound.accent);
}
