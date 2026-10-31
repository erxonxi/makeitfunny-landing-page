"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type FocusEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { announce, closeStudio, preview, togglePlay } from "../actions";
import { onStep } from "../audio";
import { useFx } from "../store";
import Knob from "./Knob";
import {
  ACID_SOUND,
  type AcidSound,
  BPM_MAX,
  BPM_MIN,
  DEFAULT_PRESET,
  DRUM_INFO,
  DRUM_SOUND,
  DRUMS,
  type Drum,
  type DrumSound,
  noteName,
  PRESETS,
  type PresetId,
  randomDrums,
  randomLine,
  SCALE,
  STEPS,
} from "./pattern";
import {
  loadPreset,
  setAcid,
  setAcidSound,
  setAcidStep,
  setDrums,
  setDrumSound,
  setDrumStep,
  setSwing,
  setTempo,
  shareUrl,
  studioStore,
  useStudio,
} from "./store";
import s from "./studio.module.css";

/**
 * The easter egg behind "Dale al acid": a 303 and a 909 to make a loop with.
 * A native modal <dialog>, so focus, Esc and the inert page come for free.
 */
export default function Studio() {
  const open = useStudio((st) => st.open);
  const page = useStudio((st) => st.page);
  const shared = useStudio((st) => st.shared);
  const playing = useFx((st) => st.playing);
  const starting = useFx((st) => st.starting);
  const message = useFx((st) => st.announcement);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const before = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    html.classList.add("studio-open");
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    // The title, not the first button: a stray Space must not stop the music.
    titleRef.current?.focus({ preventScroll: true });
    return () => {
      html.classList.remove("studio-open");
      if (dialog.open) dialog.close();
      const opener =
        before && before !== document.body && before.isConnected
          ? before
          : (document.querySelector<HTMLElement>(".mini-open") ??
            document.querySelector<HTMLElement>("button.play"));
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  // The playhead lights its column straight in the DOM, ~10 times a second.
  useEffect(() => {
    const root = innerRef.current;
    if (!root) return;
    let lit: Element[] = [];
    return onStep((step) => {
      lit.forEach((el) => el.removeAttribute("data-now"));
      lit = step < 0 ? [] : [...root.querySelectorAll(`[data-col="${step}"]`)];
      lit.forEach((el) => el.setAttribute("data-now", ""));
    });
  }, []);

  useEffect(() => {
    const stop = () => {
      painting = null;
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={s.studio}
      aria-labelledby="studio-title"
      onClose={(e) => {
        // A close the effect undid at once (React's dev double run) is stale.
        if (!e.currentTarget.open && studioStore.get().open) closeStudio();
      }}
    >
      <div ref={innerRef} className={`${s.inner} ${page ? s.p1 : s.p0}`}>
        <header className={s.top}>
          <p className={s.kicker}>Easter egg · Make It Funny</p>
          <h2
            id="studio-title"
            ref={titleRef}
            tabIndex={-1}
            className={s.title}
          >
            Haz tu <span className="outline">acid</span>
          </h2>
          <p className={s.lede}>
            Una 303 y una 909 para ti. Toca los pasos, gira las ruedas y pásale
            el loop a quien quieras.
          </p>
        </header>

        <div className={s.bar}>
          <button
            type="button"
            className={`${s.btn} ${s.go}`}
            aria-busy={starting || undefined}
            onClick={togglePlay}
          >
            <span aria-hidden="true">{playing || starting ? "■" : "▶"}</span>
            <span className={s.squeeze}>
              {starting ? "Cargando…" : playing ? "Para" : "Dale"}
            </span>
          </button>
          <Tempo />
          <Chase />
          <Pages />
          <button
            type="button"
            className={`${s.btn} ${s.close}`}
            onClick={closeStudio}
          >
            <span className={s.squeeze}>Cerrar</span>
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className={s.extras}>
          <Presets />
          <Share />
        </div>

        {shared && !playing && (
          <p className={s.banner}>Te han pasado este acid. Dale al play.</p>
        )}

        <Acid303 />
        <Drums909 />

        <p className={s.foot}>
          Se guarda solo en este navegador. Cierra con Esc: la música sigue
          sonando.
        </p>
      </div>
      {/* The page behind a modal is inert, so the studio speaks for itself. */}
      <p className="sr" aria-live="polite">
        {open ? message : ""}
      </p>
    </dialog>
  );
}

/* ---------- transport bar ---------- */

function Tempo() {
  const bpm = useStudio((st) => st.pattern.bpm);
  return (
    <div className={s.tempo} role="group" aria-label="Tempo">
      <button
        type="button"
        aria-label="Bajar el tempo"
        disabled={bpm <= BPM_MIN}
        onClick={() => setTempo(Math.max(BPM_MIN, bpm - 1))}
      >
        −
      </button>
      <span className={s.bpm}>
        <b>{bpm}</b>
        <span className={s.squeeze}> BPM</span>
      </span>
      <button
        type="button"
        aria-label="Subir el tempo"
        disabled={bpm >= BPM_MAX}
        onClick={() => setTempo(Math.min(BPM_MAX, bpm + 1))}
      >
        +
      </button>
    </div>
  );
}

function Presets() {
  const preset = useStudio((st) => st.preset);
  return (
    <div className={s.seg} role="group" aria-label="Patrones de ejemplo">
      {(Object.keys(PRESETS) as PresetId[]).map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={preset === id}
          onClick={() => {
            loadPreset(id);
            announce(`Patrón ${PRESETS[id].label}`);
          }}
        >
          {PRESETS[id].label}
        </button>
      ))}
    </div>
  );
}

function Share() {
  const [copied, setCopied] = useState(false);

  const onClick = async () => {
    const url = shareUrl();
    try {
      // The share sheet on phones; on a computer, copying is what people expect.
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({
          title: "Mi acid · Make It Funny",
          text: "Escucha el acid que he hecho:",
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      announce("Enlace copiado: pégalo donde quieras");
      setTimeout(() => setCopied(false), 2200);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      window.prompt("Copia este enlace:", url);
    }
  };

  return (
    <button type="button" className={s.btn} onClick={() => void onClick()}>
      {copied ? "¡Copiado!" : "Compartir"}
    </button>
  );
}

/**
 * Phones show half the loop at a time. Each half carries its eight lights,
 * and the playhead runs across both, so the other half is never out of mind.
 * It doesn't follow the playhead on its own: at 140 BPM a half lasts under a
 * second, and the steps would move under the finger.
 */
function Pages() {
  const page = useStudio((st) => st.page);
  return (
    <div className={s.pages} role="group" aria-label="Pasos a la vista">
      {([0, 1] as const).map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={page === p}
          onClick={() => studioStore.set({ page: p })}
        >
          {p ? "9–16" : "1–8"}
          <span className={s.lights} aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} data-col={p * 8 + i} />
            ))}
          </span>
        </button>
      ))}
    </div>
  );
}

/** 16 lights in the sticky bar that follow the loop (big screens). */
function Chase() {
  return (
    <span className={s.chase} aria-hidden="true">
      {Array.from({ length: STEPS }, (_, c) => (
        <i key={c} data-col={c} data-beat={(c >> 2) & 1} />
      ))}
    </span>
  );
}

/* ---------- the machines ---------- */

type KnobSpec<K extends string> = {
  key: K;
  label: string;
  name: string;
  min?: number;
  max?: number;
  step?: number;
  format?: (v: number) => string;
};

const ACID_KNOBS: KnobSpec<Exclude<keyof AcidSound, "wave">>[] = [
  {
    key: "tune",
    label: "Tune",
    name: "Tune, afinación",
    min: -12,
    max: 12,
    step: 1,
    format: (v) => `${v > 0 ? "+" : ""}${v} st`,
  },
  { key: "cutoff", label: "Cutoff", name: "Cutoff del filtro" },
  { key: "reso", label: "Reso", name: "Reso, resonancia del filtro" },
  { key: "env", label: "Env mod", name: "Env mod, cuánto abre cada nota" },
  { key: "decay", label: "Decay", name: "Decay, caída del filtro" },
  { key: "accent", label: "Accent", name: "Accent, fuerza de los acentos" },
  { key: "drive", label: "Drive", name: "Drive, distorsión" },
  { key: "delay", label: "Delay", name: "Delay, eco" },
  { key: "volume", label: "Vol", name: "Volumen de la 303" },
];

const DRUM_KNOBS: KnobSpec<keyof DrumSound>[] = [
  { key: "kickTune", label: "BD tune", name: "BD tune, afinación del bombo" },
  { key: "kickDecay", label: "BD decay", name: "BD decay, cola del bombo" },
  {
    key: "openDecay",
    label: "OH decay",
    name: "OH decay, cola del charles abierto",
  },
  { key: "volume", label: "Vol", name: "Volumen de la 909" },
];

const EMPTY_LINE = Array.from({ length: STEPS }, () => ({
  note: null,
  accent: false,
  slide: false,
}));

const EMPTY_KIT = Object.fromEntries(
  DRUMS.map((d) => [d, Array<boolean>(STEPS).fill(false)]),
) as Record<Drum, boolean[]>;

function Acid303() {
  const acid = useStudio((st) => st.pattern.acid);
  // Just the tune: a knob drag must not redraw the 208 cells of the grid.
  const tune = useStudio((st) => st.pattern.acidSound.tune);
  const muted = useStudio((st) => st.mute.acid);

  const rows: RowSpec[] = [...SCALE.keys()].reverse().map((row) => {
    const name = noteName(row, tune);
    return {
      id: `n${row}`,
      label: name,
      name: `Nota ${name}`,
      kind: "note",
      variant: /^C\d/.test(name) ? "root" : undefined,
      on: (c) => acid[c].note === row,
      set(c, on) {
        const step = studioStore.get().pattern.acid[c];
        if (on) {
          setAcidStep(c, { note: row });
          void preview({ row, accent: step.accent });
        } else if (step.note === row) setAcidStep(c, { note: null });
      },
    };
  });
  rows.push(
    {
      id: "acc",
      label: "ACC",
      name: "Acento",
      kind: "acc",
      variant: "acc",
      gap: true,
      on: (c) => acid[c].accent,
      set: (c, accent) => setAcidStep(c, { accent }),
    },
    {
      id: "slide",
      label: "SLIDE",
      name: "Slide, la nota se arrastra a la siguiente",
      kind: "slide",
      variant: "slide",
      on: (c) => acid[c].slide,
      set: (c, slide) => setAcidStep(c, { slide }),
    },
  );

  return (
    <section
      className={`${s.machine} ${s.tb}`}
      aria-labelledby="tb-title"
      data-muted={muted || undefined}
    >
      <Screws />
      <div className={s.head}>
        <h3 id="tb-title" className={s.brand}>
          <b>303</b> Acid line
          <small>Bass line · Make It Funny</small>
        </h3>
        <MachineTools
          name="303"
          muted={muted}
          onRandom={() => setAcid(randomLine())}
          onClear={() => setAcid(EMPTY_LINE.map((st) => ({ ...st })))}
          onMute={() =>
            studioStore.set({
              mute: { ...studioStore.get().mute, acid: !muted },
            })
          }
        />
      </div>

      <Sound>
        <AcidKnobs />
      </Sound>

      <div className={s.roll}>
        <Grid label="Secuencia de la 303" rows={rows} />
        <Leds />
      </div>
    </section>
  );
}

function Drums909() {
  const drums = useStudio((st) => st.pattern.drums);
  const muted = useStudio((st) => st.mute.drums);

  const rows: RowSpec[] = DRUMS.map((drum) => ({
    id: drum,
    label: DRUM_INFO[drum].label,
    name: DRUM_INFO[drum].name,
    kind: drum,
    on: (c) => drums[drum][c],
    set(c, on) {
      setDrumStep(drum, c, on);
      if (on) void preview({ drum });
    },
  }));

  return (
    <section
      className={`${s.machine} ${s.tr}`}
      aria-labelledby="tr-title"
      data-muted={muted || undefined}
    >
      <Screws />
      <div className={s.head}>
        <h3 id="tr-title" className={s.brand}>
          <b>909</b> Drums
          <small>Rhythm composer · Make It Funny</small>
        </h3>
        <MachineTools
          name="909"
          muted={muted}
          onRandom={() => setDrums(randomDrums())}
          onClear={() => setDrums(structuredClone(EMPTY_KIT))}
          onMute={() =>
            studioStore.set({
              mute: { ...studioStore.get().mute, drums: !muted },
            })
          }
        />
      </div>

      <Sound>
        <DrumKnobs />
      </Sound>

      <div className={s.pads}>
        <Grid label="Secuencia de la 909" rows={rows} />
        <Leds />
      </div>
    </section>
  );
}

/**
 * Phones fold the knobs away behind a button, so the steps come first and a
 * scroll can't land on a knob by accident. Bigger screens always show them.
 */
function Sound({ children }: { children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={s.soundToggle}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {open ? "Recoger las ruedas" : "Gira las ruedas"}
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      <div id={id} className={s.sound} data-open={open || undefined}>
        {children}
      </div>
    </>
  );
}

function AcidKnobs() {
  const sound = useStudio((st) => st.pattern.acidSound);
  return (
    <div className={s.knobs}>
      <div className={s.wave} role="group" aria-label="Forma de onda">
        <div className={s.waveBtns}>
          {(["saw", "square"] as const).map((wave) => (
            <button
              key={wave}
              type="button"
              aria-pressed={sound.wave === wave}
              aria-label={wave === "saw" ? "Diente de sierra" : "Cuadrada"}
              onClick={() => setAcidSound("wave", wave)}
            >
              {wave === "saw" ? "SAW" : "SQR"}
            </button>
          ))}
        </div>
        <span className={s.knobText} aria-hidden="true">
          Wave
        </span>
      </div>
      {ACID_KNOBS.map((k) => (
        <Knob
          key={k.key}
          label={k.label}
          name={k.name}
          value={sound[k.key]}
          defaultValue={ACID_SOUND[k.key]}
          min={k.min}
          max={k.max}
          step={k.step}
          format={k.format}
          onChange={(v) => setAcidSound(k.key, v)}
        />
      ))}
    </div>
  );
}

function DrumKnobs() {
  const sound = useStudio((st) => st.pattern.drumSound);
  const bpm = useStudio((st) => st.pattern.bpm);
  const swing = useStudio((st) => st.pattern.swing);
  return (
    <div className={s.knobs}>
      <div className={s.display} aria-hidden="true">
        <span>Tempo</span>
        <b>{bpm}</b>
      </div>
      <Knob
        label="Tempo"
        value={bpm}
        defaultValue={PRESETS[DEFAULT_PRESET].pattern.bpm}
        min={BPM_MIN}
        max={BPM_MAX}
        step={1}
        format={(v) => `${v} BPM`}
        onChange={setTempo}
      />
      <Knob
        label="Shuffle"
        name="Shuffle, swing de la 909"
        value={swing}
        defaultValue={0}
        onChange={setSwing}
      />
      {DRUM_KNOBS.map((k) => (
        <Knob
          key={k.key}
          label={k.label}
          name={k.name}
          value={sound[k.key]}
          defaultValue={DRUM_SOUND[k.key]}
          onChange={(v) => setDrumSound(k.key, v)}
        />
      ))}
    </div>
  );
}

function MachineTools({
  name,
  muted,
  onRandom,
  onClear,
  onMute,
}: {
  name: string;
  muted: boolean;
  onRandom(): void;
  onClear(): void;
  onMute(): void;
}) {
  return (
    <div
      className={s.tools}
      role="group"
      aria-label={`Controles de la ${name}`}
    >
      <button
        type="button"
        className={s.tool}
        onClick={() => {
          onRandom();
          announce(`La ${name} tira los dados`);
        }}
      >
        Aleatorio
      </button>
      <button
        type="button"
        className={s.tool}
        onClick={() => {
          onClear();
          announce(`${name} vacía`);
        }}
      >
        Borrar
      </button>
      <button
        type="button"
        className={s.tool}
        aria-pressed={muted}
        onClick={onMute}
      >
        Mute
      </button>
    </div>
  );
}

function Screws() {
  return (
    <span className={s.screws} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

function Leds() {
  return (
    <div className={s.leds} aria-hidden="true">
      <span />
      {Array.from({ length: STEPS }, (_, c) => (
        <span key={c} data-col={c} data-half={c >> 3} data-beat={(c >> 2) & 1}>
          <i />
          {c + 1}
        </span>
      ))}
    </div>
  );
}

/* ---------- the step grid ---------- */

type RowSpec = {
  id: string;
  label: string;
  /** What screen readers hear for the row. */
  name: string;
  /** Rows of the same kind can be painted in one mouse drag. */
  kind: string;
  variant?: "root" | "acc" | "slide";
  gap?: boolean;
  on(c: number): boolean;
  set(c: number, on: boolean): void;
};

/* Mouse drag painting: the press decides on/off, the drag repeats it. */
let painting: { kind: string; value: boolean } | null = null;
let pressedWithMouse = false;
/* When a finger last flipped the half: that touch must not switch a step. */
let swipedAt = -Infinity;

function paint(kind: string, on: boolean, set: (on: boolean) => void) {
  return {
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      pressedWithMouse = e.pointerType === "mouse";
      if (!pressedWithMouse || e.button !== 0) return;
      painting = { kind, value: !on };
      set(!on);
    },
    onPointerEnter(e: PointerEvent<HTMLButtonElement>) {
      if (painting?.kind !== kind || !(e.buttons & 1)) return;
      if (on !== painting.value) set(painting.value);
    },
    onClick(e: MouseEvent<HTMLButtonElement>) {
      // Keyboard and touch toggle here; a mouse press already did on pointerdown.
      if (e.detail > 0 && pressedWithMouse) return;
      if (performance.now() - swipedAt < 500) return;
      set(!on);
    },
  };
}

/* Where the grid shows half the loop: keep it in step with the CSS. */
const NARROW = "(max-width: 599px)";

function onNarrowChange(callback: () => void) {
  const query = matchMedia(NARROW);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function useNarrow() {
  return useSyncExternalStore(
    onNarrowChange,
    () => matchMedia(NARROW).matches,
    () => false,
  );
}

/**
 * Rows of toggle buttons with one tab stop: arrows move around, Home/End jump
 * to the ends, Enter or Space switch a step. On phones, moving past the
 * visible half flips the page, and so does a sideways swipe.
 */
function Grid({ label, rows }: { label: string; rows: RowSpec[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const hint = useId();
  const page = useStudio((st) => st.page);
  const narrow = useNarrow();
  const [focus, setFocus] = useState({ r: 0, c: 0 });
  const stopCol =
    narrow && focus.c >> 3 !== page ? page * 8 + (focus.c & 7) : focus.c;

  const go = (r: number, c: number) => {
    flushSync(() => {
      if (narrow && c >> 3 !== page)
        studioStore.set({ page: (c >> 3) as 0 | 1 });
      setFocus({ r, c });
    });
    ref.current
      ?.querySelector<HTMLElement>(`[data-r="${r}"][data-col="${c}"]`)
      ?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-r]");
    if (!cell) return;
    let r = Number(cell.dataset.r);
    let c = Number(cell.dataset.col);
    switch (e.key) {
      case "ArrowLeft":
        c = Math.max(0, c - 1);
        break;
      case "ArrowRight":
        c = Math.min(STEPS - 1, c + 1);
        break;
      case "ArrowUp":
        r = Math.max(0, r - 1);
        break;
      case "ArrowDown":
        r = Math.min(rows.length - 1, r + 1);
        break;
      case "Home":
        c = 0;
        break;
      case "End":
        c = STEPS - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    go(r, c);
  };

  const onSwipeStart = (e: PointerEvent<HTMLDivElement>) => {
    swipe.current =
      narrow && e.pointerType !== "mouse"
        ? { x: e.clientX, y: e.clientY }
        : null;
  };

  const onSwipeEnd = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < 2 * Math.abs(dy)) return;
    swipedAt = performance.now();
    studioStore.set({ page: dx < 0 ? 1 : 0 });
  };

  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    const { r, col } = (e.target as HTMLElement).dataset;
    if (r === undefined || col === undefined) return;
    if (Number(r) !== focus.r || Number(col) !== focus.c)
      setFocus({ r: Number(r), c: Number(col) });
  };

  return (
    <div
      ref={ref}
      className={s.grid}
      role="group"
      aria-label={label}
      aria-describedby={hint}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onPointerDown={onSwipeStart}
      onPointerUp={onSwipeEnd}
      onPointerCancel={() => {
        swipe.current = null;
      }}
    >
      <p id={hint} className="sr">
        Usa las flechas para moverte y Enter o Espacio para activar un paso.
      </p>
      {rows.map((row, r) => (
        <div
          key={row.id}
          role="group"
          aria-label={row.name}
          className={s.row}
          data-v={row.variant}
          data-gap={row.gap || undefined}
        >
          <span className={s.rowLabel} aria-hidden="true">
            {row.label}
          </span>
          {Array.from({ length: STEPS }, (_, c) => {
            const on = row.on(c);
            return (
              <button
                key={c}
                type="button"
                className={s.cell}
                data-r={r}
                data-col={c}
                data-half={c >> 3}
                data-beat={(c >> 2) & 1}
                aria-pressed={on}
                aria-label={`Paso ${c + 1}`}
                tabIndex={r === focus.r && c === stopCol ? 0 : -1}
                {...paint(row.kind, on, (v) => row.set(c, v))}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
