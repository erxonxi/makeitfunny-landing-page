/**
 * The acid studio's data: a one-bar pattern (16 steps) for a 303 bass line
 * and a 909 drum machine, the presets, the dice and the share-link format.
 * Plain data, no audio: the sound engine (rig.ts) reads it on every step.
 */

export const STEPS = 16;

/** 303 rows: C minor pentatonic over two octaves from C2, so any line sounds right. */
export const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24] as const;

const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

/** "D#2" for the row, after transposing by `tune` semitones. */
export function noteName(row: number, tune = 0): string {
  const midi = 36 + SCALE[row] + tune;
  return `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

export function noteFrequency(row: number, tune = 0): number {
  const midi = 36 + SCALE[row] + tune;
  return 440 * 2 ** ((midi - 69) / 12);
}

export const DRUMS = ["kick", "snare", "clap", "hat", "open", "ride"] as const;
export type Drum = (typeof DRUMS)[number];

export const DRUM_INFO: Record<Drum, { label: string; name: string }> = {
  kick: { label: "KICK", name: "Bombo" },
  snare: { label: "SNARE", name: "Caja" },
  clap: { label: "CLAP", name: "Palmas" },
  hat: { label: "HAT", name: "Charles cerrado" },
  open: { label: "OPEN", name: "Charles abierto" },
  ride: { label: "RIDE", name: "Ride" },
};

/** One 303 step. `note` is a row of SCALE, or null for a rest. */
export type AcidStep = { note: number | null; accent: boolean; slide: boolean };

/** Knobs are 0..1, except tune: semitones, -12..12. */
export type AcidSound = {
  wave: "saw" | "square";
  tune: number;
  cutoff: number;
  reso: number;
  env: number;
  decay: number;
  accent: number;
  drive: number;
  delay: number;
  volume: number;
};

export type DrumSound = {
  kickTune: number;
  kickDecay: number;
  openDecay: number;
  volume: number;
};

export type Pattern = {
  bpm: number;
  /** 0..1, the 909's shuffle */
  swing: number;
  acid: AcidStep[];
  acidSound: AcidSound;
  drums: Record<Drum, boolean[]>;
  drumSound: DrumSound;
};

export const BPM_MIN = 90;
export const BPM_MAX = 190;

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/* ---------- presets ---------- */

/** "C2 - D#3" → steps; "-" is a rest. Accents/slides: "x" marks a step. */
function line(notes: string, accents = "", slides = ""): AcidStep[] {
  return notes
    .trim()
    .split(/\s+/)
    .map((n, i) => {
      let note: number | null = null;
      if (n !== "-") {
        const m = /^([A-G]#?)(\d)$/.exec(n);
        const semi = m
          ? NOTE_NAMES.indexOf(m[1]) + (Number(m[2]) - 2) * 12
          : -1;
        const row = SCALE.indexOf(semi as (typeof SCALE)[number]);
        if (row < 0) throw new Error(`Nota fuera de escala: ${n}`);
        note = row;
      }
      return { note, accent: accents[i] === "x", slide: slides[i] === "x" };
    });
}

const hits = (s: string) =>
  Array.from({ length: STEPS }, (_, i) => s[i] === "x");

function kit(parts: Partial<Record<Drum, string>>): Record<Drum, boolean[]> {
  return Object.fromEntries(
    DRUMS.map((d) => [d, hits(parts[d] ?? "")]),
  ) as Record<Drum, boolean[]>;
}

export const ACID_SOUND: AcidSound = {
  wave: "saw",
  tune: 0,
  cutoff: 0.32,
  reso: 0.62,
  env: 0.55,
  decay: 0.4,
  accent: 0.6,
  drive: 0.35,
  delay: 0.2,
  volume: 0.75,
};

export const DRUM_SOUND: DrumSound = {
  kickTune: 0.35,
  kickDecay: 0.45,
  openDecay: 0.35,
  volume: 0.8,
};

export type PresetId = "mif" | "hardgroove" | "acidcore";

export const PRESETS: Record<PresetId, { label: string; pattern: Pattern }> = {
  // The loop the site always had, now with the 909 around it.
  mif: {
    label: "Funny",
    pattern: {
      bpm: 140,
      swing: 0.1,
      acid: line(
        "C2 C2 C3 C2 D#2 C2 G2 A#2 C2 C3 C2 F2 C2 D#3 C2 G2",
        "x.x...x..x...x..",
        "......x.....x...",
      ),
      acidSound: ACID_SOUND,
      drums: kit({
        kick: "x...x...x...x...",
        clap: "....x.......x...",
        hat: ".x.x.x.x.x.x.x.x",
        open: "..x...x...x...x.",
      }),
      drumSound: DRUM_SOUND,
    },
  },
  hardgroove: {
    label: "Hardgroove",
    pattern: {
      bpm: 145,
      swing: 0.3,
      acid: line(
        "C2 - - C2 - C2 - D#2 - C2 - - G2 - C3 -",
        "x....x.....x..x.",
        "......x.........",
      ),
      acidSound: {
        ...ACID_SOUND,
        cutoff: 0.22,
        reso: 0.5,
        env: 0.45,
        decay: 0.3,
        drive: 0.2,
        delay: 0.4,
      },
      drums: kit({
        kick: "x...x...x...x...",
        snare: ".......x.x......",
        clap: "....x.......x...",
        hat: "xxxxxxxxxxxxxxxx",
        ride: "..x...x...x...x.",
      }),
      drumSound: { ...DRUM_SOUND, kickDecay: 0.35, openDecay: 0.25 },
    },
  },
  acidcore: {
    label: "Acidcore",
    pattern: {
      bpm: 168,
      swing: 0,
      acid: line(
        "C2 C3 C2 C2 D#3 C2 C3 A#2 C2 C3 C2 G2 D#3 C2 F3 C3",
        "x..x..x.x..x..x.",
        "....x......x..x.",
      ),
      acidSound: {
        ...ACID_SOUND,
        cutoff: 0.3,
        reso: 0.8,
        env: 0.75,
        decay: 0.25,
        accent: 0.8,
        drive: 0.75,
        delay: 0.15,
      },
      drums: kit({
        kick: "x...x...x...x...",
        snare: "....x.......x..x",
        hat: ".x.x.x.x.x.x.x.x",
        open: "..x...x...x...x.",
      }),
      drumSound: {
        ...DRUM_SOUND,
        kickTune: 0.25,
        kickDecay: 0.7,
        openDecay: 0.2,
      },
    },
  },
};

export const DEFAULT_PRESET: PresetId = "mif";

export function clonePattern(p: Pattern): Pattern {
  return {
    ...p,
    acid: p.acid.map((s) => ({ ...s })),
    acidSound: { ...p.acidSound },
    drums: Object.fromEntries(DRUMS.map((d) => [d, [...p.drums[d]]])) as Record<
      Drum,
      boolean[]
    >,
    drumSound: { ...p.drumSound },
  };
}

/* ---------- dice ---------- */

/** A random line that still sounds like acid: lots of root, a few jumps. */
export function randomLine(rand = Math.random): AcidStep[] {
  const weighted = [0, 0, 0, 0, 5, 5, 1, 2, 3, 4, 6, 7, 8];
  return Array.from({ length: STEPS }, (_, i) => {
    const rest = rand() < (i % 4 === 0 ? 0.08 : 0.25);
    return {
      note: rest ? null : weighted[Math.floor(rand() * weighted.length)],
      accent: rand() < 0.28,
      slide: rand() < 0.16,
    };
  });
}

/** Random groove: kick always on the beat, the rest rolls the dice. */
export function randomDrums(rand = Math.random): Record<Drum, boolean[]> {
  const step = (p: (i: number) => number) =>
    Array.from({ length: STEPS }, (_, i) => rand() < p(i));
  const useClap = rand() < 0.6;
  const hatDensity = 0.35 + rand() * 0.6;
  const drums = {
    kick: step((i) => (i % 4 === 0 ? 1 : i === 14 || i === 7 ? 0.18 : 0)),
    snare: step((i) =>
      i === 4 || i === 12 ? (useClap ? 0.15 : 1) : i % 2 ? 0.07 : 0,
    ),
    clap: step((i) => (i === 4 || i === 12 ? (useClap ? 1 : 0.2) : 0)),
    hat: step((i) => (i % 4 === 2 ? 0 : hatDensity)),
    open: step((i) => (i % 4 === 2 ? 0.75 : 0)),
    ride: step((i) => (rand() < 0.3 ? (i % 4 === 2 ? 0.9 : 0.3) : 0)),
  };
  return drums;
}

/* ---------- share links: #acid=<code> ---------- */

const VERSION = 1;
const ACID_KEYS = [
  "cutoff",
  "reso",
  "env",
  "decay",
  "accent",
  "drive",
  "delay",
  "volume",
] as const;
const DRUM_KEYS = ["kickTune", "kickDecay", "openDecay", "volume"] as const;

const toByte = (v: number) => Math.round(clamp(v, 0, 1) * 255);
const fromByte = (b: number) => b / 255;

export function encodePattern(p: Pattern): string {
  const bytes: number[] = [
    VERSION,
    clamp(Math.round(p.bpm), BPM_MIN, BPM_MAX) - BPM_MIN,
    toByte(p.swing),
    (p.acidSound.wave === "square" ? 1 : 0) |
      ((clamp(Math.round(p.acidSound.tune), -12, 12) + 12) << 1),
    ...ACID_KEYS.map((k) => toByte(p.acidSound[k])),
    ...DRUM_KEYS.map((k) => toByte(p.drumSound[k])),
    // per step: note+1 (0 = rest) in 4 bits, then accent and slide
    ...p.acid.map(
      (s) =>
        (s.note === null ? 0 : s.note + 1) |
        (s.accent ? 16 : 0) |
        (s.slide ? 32 : 0),
    ),
    // per drum: 16 steps in two bytes
    ...DRUMS.flatMap((d) => {
      let bits = 0;
      p.drums[d].forEach((on, i) => {
        if (on) bits |= 1 << i;
      });
      return [bits & 255, bits >> 8];
    }),
  ];
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

const CODE_LENGTH = 4 + ACID_KEYS.length + DRUM_KEYS.length + STEPS + 12;

/** Reads a share code; anything malformed gives null, never a broken pattern. */
export function decodePattern(code: string): Pattern | null {
  if (!/^[A-Za-z0-9_-]{10,200}$/.test(code)) return null;
  let binary: string;
  try {
    binary = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
  } catch {
    return null;
  }
  const b = Array.from(binary, (c) => c.charCodeAt(0));
  if (b.length !== CODE_LENGTH || b[0] !== VERSION) return null;

  let i = 1;
  const bpm = clamp(BPM_MIN + b[i++], BPM_MIN, BPM_MAX);
  const swing = fromByte(b[i++]);
  const flags = b[i++];
  const acidSound = {
    wave: flags & 1 ? "square" : "saw",
    tune: clamp((flags >> 1) - 12, -12, 12),
  } as AcidSound;
  for (const k of ACID_KEYS) acidSound[k] = fromByte(b[i++]);
  const drumSound = {} as DrumSound;
  for (const k of DRUM_KEYS) drumSound[k] = fromByte(b[i++]);

  const acid: AcidStep[] = [];
  for (let s = 0; s < STEPS; s++) {
    const v = b[i++];
    const n = (v & 15) - 1;
    acid.push({
      note: n >= 0 && n < SCALE.length ? n : null,
      accent: Boolean(v & 16),
      slide: Boolean(v & 32),
    });
  }
  const drums = {} as Record<Drum, boolean[]>;
  for (const d of DRUMS) {
    const bits = b[i] | (b[i + 1] << 8);
    i += 2;
    drums[d] = Array.from({ length: STEPS }, (_, s) =>
      Boolean(bits & (1 << s)),
    );
  }
  return { bpm, swing, acid, acidSound, drums, drumSound };
}
