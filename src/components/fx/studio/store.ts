import { useSyncExternalStore } from "react";
import {
  type AcidSound,
  type AcidStep,
  clonePattern,
  DEFAULT_PRESET,
  decodePattern,
  type Drum,
  type DrumSound,
  encodePattern,
  type Pattern,
  PRESETS,
  type PresetId,
} from "./pattern";

export type StudioState = {
  open: boolean;
  /** Narrow screens show half a bar: steps 1–8 (0) or 9–16 (1). */
  page: 0 | 1;
  pattern: Pattern;
  /** The preset loaded, until something is edited. */
  preset: PresetId | null;
  mute: { acid: boolean; drums: boolean };
  /** Opened from someone's share link and not played yet. */
  shared: boolean;
};

const INITIAL: StudioState = {
  open: false,
  page: 0,
  pattern: clonePattern(PRESETS[DEFAULT_PRESET].pattern),
  preset: DEFAULT_PRESET,
  mute: { acid: false, drums: false },
  shared: false,
};

let state = INITIAL;
const listeners = new Set<() => void>();

export const studioStore = {
  get: () => state,
  set(patch: Partial<StudioState>) {
    const before = state.pattern;
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
    if (state.pattern !== before) scheduleSave();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useStudio<T>(select: (s: StudioState) => T): T {
  return useSyncExternalStore(
    studioStore.subscribe,
    () => select(state),
    () => select(INITIAL),
  );
}

/* ---------- edits: each one only replaces the branch it touches ---------- */

function edit(next: Partial<Pattern>) {
  studioStore.set({ pattern: { ...state.pattern, ...next }, preset: null });
}

export function setAcidStep(i: number, patch: Partial<AcidStep>) {
  edit({
    acid: state.pattern.acid.map((s, j) => (j === i ? { ...s, ...patch } : s)),
  });
}

export function setAcid(acid: AcidStep[]) {
  edit({ acid });
}

export function setDrumStep(drum: Drum, i: number, on: boolean) {
  const { drums } = state.pattern;
  edit({
    drums: { ...drums, [drum]: drums[drum].map((v, j) => (j === i ? on : v)) },
  });
}

export function setDrums(drums: Record<Drum, boolean[]>) {
  edit({ drums });
}

export function setAcidSound<K extends keyof AcidSound>(
  key: K,
  value: AcidSound[K],
) {
  edit({ acidSound: { ...state.pattern.acidSound, [key]: value } });
}

export function setDrumSound<K extends keyof DrumSound>(
  key: K,
  value: DrumSound[K],
) {
  edit({ drumSound: { ...state.pattern.drumSound, [key]: value } });
}

export function setTempo(bpm: number) {
  edit({ bpm });
}

export function setSwing(swing: number) {
  edit({ swing });
}

export function loadPreset(id: PresetId) {
  studioStore.set({
    pattern: clonePattern(PRESETS[id].pattern),
    preset: id,
  });
}

/* ---------- this browser remembers the last pattern ---------- */

const KEY = "mif-acid";
let saveTimer: ReturnType<typeof setTimeout> | undefined;

function scheduleSave() {
  if (typeof window === "undefined") return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          code: encodePattern(state.pattern),
          preset: state.preset,
        }),
      );
    } catch {
      // Private mode or storage blocked: the pattern just isn't remembered.
    }
  }, 500);
}

let hydrated = false;

/** Loads state without counting as an edit, so nothing is saved over. */
function load(patch: Partial<StudioState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

/**
 * Loads a pattern from a share link (#acid=…) or from the last visit.
 * Returns true when it came from a share link.
 */
export function hydrateStudio(): boolean {
  if (hydrated || typeof window === "undefined") return false;
  hydrated = true;

  const match = /^#acid=([A-Za-z0-9_-]+)$/.exec(window.location.hash);
  if (match) {
    const pattern = decodePattern(match[1]);
    history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
    if (pattern) {
      // Someone else's loop: yours stays saved until you edit this one.
      load({ pattern, preset: null, shared: true });
      return true;
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as {
      code?: unknown;
      preset?: unknown;
    } | null;
    const pattern =
      typeof saved?.code === "string" ? decodePattern(saved.code) : null;
    if (pattern) {
      const preset =
        typeof saved?.preset === "string" && saved.preset in PRESETS
          ? (saved.preset as PresetId)
          : null;
      load({ pattern, preset });
    }
  } catch {
    // Nothing saved, or storage blocked.
  }
  return false;
}

export function shareUrl(): string {
  return `${window.location.origin}/#acid=${encodePattern(state.pattern)}`;
}
