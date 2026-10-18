"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "./store";

/**
 * Scroll choreography from the design (GSAP + ScrollTrigger): hero parallax,
 * marquee, headings that fill with orange and glitch, sections that unfold,
 * reveals and a skew that follows scroll speed. Plus the card hover warp.
 */
export default function ScrollFx() {
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const cleanups: (() => void)[] = [];

    // Card hover: the glow follows the pointer, the title tilts towards it.
    let activeCard: HTMLElement | null = null;
    const resetCard = () => {
      activeCard
        ?.querySelector<HTMLElement>(".card-vis span")
        ?.style.removeProperty("transform");
      activeCard = null;
    };
    const onMove = (e: PointerEvent) => {
      const card =
        (e.target as Element | null)?.closest?.<HTMLElement>(".card") ?? null;
      if (card !== activeCard) resetCard();
      if (!card) return;
      activeCard = card;
      const vis = card.querySelector<HTMLElement>(".card-vis");
      const text = vis?.querySelector<HTMLElement>("span");
      if (!vis) return;
      const r = vis.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      vis.style.setProperty("--mx", `${x * 100}%`);
      vis.style.setProperty("--my", `${y * 100}%`);
      if (text && !reduce) {
        text.style.transform = `perspective(600px) rotateY(${(x - 0.5) * 30}deg) rotateX(${(0.5 - y) * 20}deg) skewX(${(x - 0.5) * -20}deg) scale(1.08)`;
      }
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", resetCard);
    cleanups.push(() => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", resetCard);
    });

    if (reduce) return () => cleanups.forEach((fn) => fn());

    let cancelled = false;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          const scrub = (
            trigger: string | Element,
            start: string,
            end: string,
          ) => ({
            scrollTrigger: { trigger, start, end, scrub: true },
          });

          gsap.to(".hero .split:first-child", {
            xPercent: -25,
            ease: "none",
            ...scrub(".hero", "top top", "bottom top"),
          });
          gsap.to(".hero .split.outline", {
            xPercent: 25,
            ease: "none",
            ...scrub(".hero", "top top", "bottom top"),
          });
          gsap.to(".hero-in", {
            opacity: 0,
            filter: "blur(8px)",
            ...scrub(".hero", "30% top", "bottom top"),
          });

          gsap.fromTo(
            ".marquee .track",
            { xPercent: 0 },
            {
              xPercent: -50,
              ease: "none",
              scrollTrigger: {
                trigger: ".marquee",
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            },
          );

          const glitch = (heading: Element) =>
            gsap
              .timeline()
              .to(heading, { x: -12, skewX: 20, duration: 0.05 })
              .to(heading, { x: 8, skewX: -10, opacity: 0.4, duration: 0.05 })
              .to(heading, { x: 0, skewX: 0, opacity: 1, duration: 0.08 });

          gsap.utils.toArray<HTMLElement>(".big").forEach((heading) => {
            gsap.fromTo(
              heading,
              { "--fill": "0%" },
              {
                "--fill": "100%",
                ease: "none",
                ...scrub(heading, "top 85%", "top 30%"),
              },
            );
            gsap.from(heading.querySelector("span"), {
              xPercent: heading.closest(".center") ? 0 : 30,
              skewX: -25,
              scaleY: 1.6,
              opacity: 0,
              duration: 1,
              ease: "expo.out",
              scrollTrigger: { trigger: heading, start: "top 85%" },
            });
            ScrollTrigger.create({
              trigger: heading,
              start: "top 80%",
              onEnter: () => glitch(heading),
              onEnterBack: () => glitch(heading),
            });
          });

          gsap.utils.toArray<HTMLElement>(".wipe").forEach((section) =>
            gsap.fromTo(
              section,
              { clipPath: "inset(12% 6% 0% 6% round 24px)" },
              {
                clipPath: "inset(0% 0% 0% 0% round 0px)",
                ease: "none",
                ...scrub(section, "top bottom", "top 25%"),
              },
            ),
          );

          gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) =>
            gsap.from(el, {
              y: 60,
              opacity: 0,
              clipPath: "inset(0 0 100% 0)",
              duration: 1,
              ease: "expo.out",
              // Leave nothing behind: a leftover clip-path would cut hover effects.
              clearProps: "transform,opacity,clipPath",
              scrollTrigger: { trigger: el, start: "top 90%" },
            }),
          );

          // Big type leans with scroll speed and straightens up when scrolling stops.
          const skewTargets = ".big span, .marquee .track";
          let lastSkew = 0;
          ScrollTrigger.create({
            onUpdate: (self) => {
              const v = Math.max(-25, Math.min(25, self.getVelocity() / 120));
              if (Math.abs(v - lastSkew) > 0.5) {
                lastSkew = v;
                gsap.to(skewTargets, {
                  skewX: -v,
                  duration: 0.4,
                  overwrite: "auto",
                });
              }
            },
          });
          const straighten = () => {
            lastSkew = 0;
            gsap.to(skewTargets, {
              skewX: 0,
              duration: 0.5,
              ease: "power3.out",
              overwrite: "auto",
            });
          };
          ScrollTrigger.addEventListener("scrollEnd", straighten);
          cleanups.push(() =>
            ScrollTrigger.removeEventListener("scrollEnd", straighten),
          );
        });
        cleanups.push(() => ctx.revert());

        // Webfonts change the height of the big headings.
        void document.fonts?.ready.then(
          () => !cancelled && ScrollTrigger.refresh(),
        );
      },
    );

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}
