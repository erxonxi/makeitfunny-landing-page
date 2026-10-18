import { useSyncExternalStore } from "react";

/** Shared state for the interactive bits: acid loop, party mode, screen reader messages. */
export type FxState = {
  playing: boolean;
  /** Asked to play, waiting for Tone.js to download. */
  starting: boolean;
  party: boolean;
  announcement: string;
};

const INITIAL: FxState = {
  playing: false,
  starting: false,
  party: false,
  announcement: "",
};

/** The party flash's color right now, so the hero strobes on the same beat. */
export const partyBeat = { cream: false };

let state = INITIAL;
const listeners = new Set<() => void>();

export const fxStore = {
  get: () => state,
  set(patch: Partial<FxState>) {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useFx<T>(select: (s: FxState) => T): T {
  return useSyncExternalStore(
    fxStore.subscribe,
    () => select(state),
    () => select(INITIAL),
  );
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
