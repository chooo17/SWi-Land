"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useLenis } from "./SmoothScroll";

/**
 * A scrollbar that reports Lenis' position rather than the browser's.
 *
 * The native bar is useless here: Lenis animates `scrollTop` toward a target,
 * so the native thumb lags behind the visible page and reads as stutter. This
 * one reads `lenis.scroll` — the same number the page is actually drawn from.
 *
 * Idles out after a moment of stillness so it does not sit as permanent
 * furniture on the right edge.
 */

const IDLE_MS = 900;

export default function Scrollbar() {
  const wrap = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (!lenis || !wrap.current || !thumb.current) return;

    const wrapEl = wrap.current;
    const thumbEl = thumb.current;

    let idleTimer: ReturnType<typeof setTimeout>;
    let visible = false;

    const setVisible = (next: boolean) => {
      if (visible === next) return;
      visible = next;
      gsap.to(wrapEl, { autoAlpha: next ? 1 : 0, duration: 0.3, overwrite: "auto" });
    };

    const moveTo = gsap.quickTo(thumbEl, "y", { duration: 0.2, ease: "power2.out" });

    const sync = () => {
      const limit = lenis.limit;
      if (!limit || limit <= 0) {
        setVisible(false);
        return;
      }

      const trackH = wrapEl.clientHeight - 16; // matches the wrap's vertical padding
      const ratio = gsap.utils.clamp(0, 1, window.innerHeight / (limit + window.innerHeight));
      const thumbH = Math.max(48, trackH * ratio);
      thumbEl.style.height = `${thumbH}px`;

      moveTo(gsap.utils.clamp(0, 1, lenis.scroll / limit) * (trackH - thumbH));

      setVisible(true);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setVisible(false), IDLE_MS);
    };

    gsap.set(wrapEl, { autoAlpha: 0 });
    lenis.on("scroll", sync);
    window.addEventListener("resize", sync);
    sync();

    return () => {
      clearTimeout(idleTimer);
      lenis.off("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [lenis]);

  return (
    <div ref={wrap} className="scrollbar-wrap" aria-hidden>
      <div ref={thumb} className="scrollbar-thumb" />
    </div>
  );
}
