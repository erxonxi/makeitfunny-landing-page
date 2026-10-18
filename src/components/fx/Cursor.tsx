"use client";

import { useEffect, useRef } from "react";
import { pointer, trackPointer } from "./pointer";
import { prefersReducedMotion } from "./store";

/** Smiley cursor that squashes in the direction it moves and grows over links. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      prefersReducedMotion() ||
      !window.matchMedia("(pointer: fine)").matches
    )
      return;
    trackPointer();
    const root = document.documentElement;
    root.classList.add("has-cursor");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let raf = 0;

    const loop = () => {
      const vx = pointer.clientX - x;
      const vy = pointer.clientY - y;
      // Only move it while it is catching up with the pointer.
      if (pointer.seen && Math.abs(vx) + Math.abs(vy) > 0.1) {
        x += vx * 0.22;
        y += vy * 0.22;
        const v = Math.min(1.2, Math.hypot(vx, vy) / 90);
        const angle = Math.atan2(vy, vx);
        el.style.transform = `translate(${x}px,${y}px) rotate(${angle}rad) scale(${1 + v},${1 - v * 0.45}) rotate(${-angle}rad)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const interactive = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(target.closest("a, button, [data-cursor]"));
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const overIframe =
        e.target instanceof Element && e.target.tagName === "IFRAME";
      el.classList.toggle("on", !overIframe);
      el.classList.toggle("cursor-grow", interactive(e.target));
    };
    // Leaving the window or entering an iframe (embeds have their own cursor)
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget || (e.relatedTarget as Element).tagName === "IFRAME")
        el.classList.remove("on");
    };
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
    };
  }, []);

  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#ff5a00" />
        <g stroke="#0b0b0b" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M27 30l14 14M41 30L27 44M59 30l14 14M73 30L59 44M26 60q24 26 48 0" />
        </g>
      </svg>
    </div>
  );
}
