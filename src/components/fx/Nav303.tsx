"use client";

import type { MouseEvent } from "react";
import { playNote } from "./actions";
import { preloadAudio } from "./audio";
import { prefersReducedMotion } from "./store";

export type NavItem = { href: `#${string}`; label: string; note: string };

const POWER3_IN = "cubic-bezier(0.55, 0.055, 0.675, 0.19)";
const POWER3_OUT = "cubic-bezier(0.215, 0.61, 0.355, 1)";

/** Orange curtain that covers the screen, jumps to the section and uncovers it. */
async function wipeTo(target: HTMLElement, hash: string) {
  const curtain = document.querySelector<HTMLElement>(".curtain");
  if (!curtain?.animate) {
    target.scrollIntoView();
    return;
  }
  await curtain.animate(
    [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)" }],
    {
      duration: 350,
      easing: POWER3_IN,
      fill: "forwards",
    },
  ).finished;
  target.scrollIntoView();
  target.focus({ preventScroll: true });
  history.replaceState(null, "", hash);
  await curtain.animate(
    [{ clipPath: "inset(0 0 0% 0)" }, { clipPath: "inset(0 0 100% 0)" }],
    {
      duration: 450,
      easing: POWER3_OUT,
      fill: "forwards",
    },
  ).finished;
}

/** Section nav styled as TB-303 step keys: each one plays its note. */
export default function Nav303({ items }: { items: NavItem[] }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    const link = e.currentTarget;
    link.classList.add("hit");
    window.setTimeout(() => link.classList.remove("hit"), 180);
    void playNote(item.note);

    const target = document.querySelector<HTMLElement>(item.href);
    if (
      !target ||
      prefersReducedMotion() ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey
    )
      return;
    e.preventDefault();
    void wipeTo(target, item.href);
  };

  return (
    <nav className="tb303" aria-label="Secciones" onPointerEnter={preloadAudio}>
      {items.map((item, i) => (
        <a key={item.href} href={item.href} onClick={(e) => onClick(e, item)}>
          <i>{String(i + 1).padStart(2, "0")}</i>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
