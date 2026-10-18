"use client";

import { useEffect } from "react";
import { openStudio } from "./actions";
import { preloadAudio } from "./audio";
import { useFx } from "./store";
import { studioStore } from "./studio/store";
import { preloadStudio } from "./StudioHost";

const preload = () => {
  preloadAudio();
  preloadStudio();
};

/**
 * "Dale al acid": the loop starts and a 303 and a 909 come out to play with.
 * Typing "acid" anywhere on the page does the same.
 */
export default function PlayButton() {
  const playing = useFx((s) => s.playing);

  useEffect(() => {
    let typed = "";
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === "acid" && !studioStore.get().open) openStudio();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <button
      type="button"
      className="play"
      aria-haspopup="dialog"
      data-playing={playing || undefined}
      onClick={openStudio}
      onPointerEnter={preload}
      onFocus={preload}
    >
      <span className="dot" aria-hidden="true" />
      <span>Dale al acid</span>
    </button>
  );
}
