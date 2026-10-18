"use client";

import { useEffect, useRef } from "react";
import { setParty } from "./actions";
import { onStep, preloadAudio } from "./audio";
import { fxStore, partyBeat, prefersReducedMotion, useFx } from "./store";
import { studioStore } from "./studio/store";

/** Above this tempo, flash every other beat: never more than 3 flashes/s. */
const FAST_BPM = 170;

const flashMs = () => {
  const { bpm } = studioStore.get().pattern;
  return (60000 / bpm) * (bpm > FAST_BPM ? 2 : 1);
};

/**
 * Party mode: orange page, shaking sections and a flash on the beat, taken
 * from the loop itself. The flash rate stays under the 3 flashes/s limit for
 * photosensitive people; reduced-motion users get no flashes at all.
 */
export function PartyFx() {
  const party = useFx((s) => s.party);
  const flashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.classList.toggle("party-on", party);
    const flash = flashRef.current;
    if (!party || !flash || prefersReducedMotion()) return;

    let flashedAt = -Infinity;
    let heardAt = -Infinity;
    let count = 0;
    const fire = (now: number) => {
      flashedAt = now;
      count++;
      partyBeat.cream = count % 2 === 0;
      flash.style.background = partyBeat.cream ? "#efebe3" : "#ff5a00";
    };

    const off = onStep((step) => {
      if (step < 0) return;
      const now = performance.now();
      heardAt = now;
      const every = studioStore.get().pattern.bpm > FAST_BPM ? 8 : 4;
      if (step % every === 0) fire(now);
    });

    let raf = 0;
    const loop = (now: number) => {
      const period = flashMs();
      // No loop playing (audio blocked, or stopped): keep time with a clock.
      if (now - heardAt > 1000 && now - flashedAt >= period) fire(now);
      const phase = (now - flashedAt) / period;
      flash.style.opacity = String(Math.max(0, 0.7 * (1 - phase * 3)));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      off();
      cancelAnimationFrame(raf);
      flash.style.opacity = "0";
      partyBeat.cream = false;
    };
  }, [party]);

  useEffect(() => () => document.body.classList.remove("party-on"), []);

  return <div className="flash" ref={flashRef} aria-hidden="true" />;
}

export function PartyButton({ label }: { label: string }) {
  const party = useFx((s) => s.party);
  const textRef = useRef<HTMLSpanElement>(null);

  const onClick = () => {
    const on = !fxStore.get().party;
    setParty(on);
    if (on && textRef.current && !prefersReducedMotion()) {
      void import("gsap").then(({ gsap }) =>
        gsap.fromTo(
          textRef.current,
          { scale: 1.4, skewX: -20 },
          { scale: 1, skewX: 0, duration: 0.6, ease: "elastic.out(1,.3)" },
        ),
      );
    }
  };

  return (
    <button
      type="button"
      className="party"
      aria-pressed={party}
      onClick={onClick}
      onPointerEnter={preloadAudio}
    >
      <span ref={textRef}>{label}</span>
    </button>
  );
}
