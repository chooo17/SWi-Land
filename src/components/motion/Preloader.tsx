"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { markIntroReady, SEEN_KEY } from "@/lib/intro";
import { storageGet, storageSet } from "@/lib/storage";

/**
 * First-visit-only preloader: a counter runs 0 → 100 while two panels
 * hold the viewport, then the panels clip away upward and the page's own
 * hero animation takes over.
 *
 * Kept to sessionStorage so internal navigation never replays it.
 */
export default function Preloader({ label = "Solution Web Infotech" }: { label?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const seen = storageGet("session", SEEN_KEY);
    if (seen || prefersReducedMotion()) {
      document.documentElement.classList.remove("is-loading");
      markIntroReady();
      return;
    }

    setActive(true);
    document.documentElement.classList.add("is-loading");

    const ctx = gsap.context(() => {
      const value = { n: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          storageSet("session", SEEN_KEY, "1");
          document.documentElement.classList.remove("is-loading");
          setActive(false);
          markIntroReady();
        },
      });

      tl.to(value, {
        n: 100,
        duration: 1.6,
        ease: "swi-inout",
        onUpdate: () => {
          if (counter.current) {
            counter.current.textContent = String(Math.round(value.n)).padStart(3, "0");
          }
        },
      })
        .to(".preloader__word", { yPercent: -110, duration: 0.8, ease: "swi-in" }, "-=0.25")
        .to(
          ".preloader__panel",
          {
            yPercent: -100,
            duration: 1.05,
            ease: "swi",
            stagger: 0.07,
            // Hand off at ~55% of the panel travel: the hero reveal then runs in
            // the gap the rising panels open, instead of after a dead beat.
            onUpdate() {
              if (this.progress() > 0.55) markIntroReady();
            },
          },
          "-=0.45"
        );
    }, root);

    return () => ctx.revert();
  }, []);

  if (!active) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[10000] flex items-end justify-between overflow-hidden"
      aria-hidden
    >
      <div className="absolute inset-0 flex">
        <div className="preloader__panel h-full w-1/2 bg-[var(--color-brand-blue)]" />
        <div className="preloader__panel h-full w-1/2 bg-[var(--color-brand-blue)]" />
      </div>

      <div className="relative z-10 flex w-full items-end justify-between p-[clamp(1.25rem,4vw,4rem)]">
        <div className="overflow-hidden">
          <span className="preloader__word t-h3 block text-[var(--color-brand-cream)]">
            {label}
          </span>
        </div>
        <div className="overflow-hidden">
          <span
            ref={counter}
            className="preloader__word block font-display text-[clamp(3rem,12vw,9rem)] leading-[0.8] font-semibold tracking-[-0.05em] text-[var(--color-brand-orange)]"
          >
            000
          </span>
        </div>
      </div>
    </div>
  );
}
