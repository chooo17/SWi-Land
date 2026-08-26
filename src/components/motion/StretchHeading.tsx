"use client";

import { useRef } from "react";
import { useGSAP, gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * The reference's featured-heading trick: a row of words that spreads to the
 * full column width as it scrolls into the middle of the screen, then closes
 * back up on the way out.
 *
 * It works by animating the row's `width` between its natural `scrollWidth`
 * and its container's width while `justify-content: space-between` does the
 * spreading — so the glyphs never distort, only the gaps between them move.
 * That is the whole reason it looks typographic rather than like a stretch.
 */
export default function StretchHeading({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const rowEl = row.current;
      const wrapEl = wrap.current;
      if (!rowEl || !wrapEl || prefersReducedMotion()) return;

      let natural = 0;
      let full = 0;

      const measure = () => {
        gsap.set(rowEl, { width: "auto" });
        natural = rowEl.scrollWidth;
        full = wrapEl.offsetWidth;
        gsap.set(rowEl, { width: natural });
      };

      measure();

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapEl,
          start: "top 75%",
          end: "bottom 25%",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      tl.to(rowEl, { width: () => full, ease: "none" }).to(rowEl, {
        width: () => natural,
        ease: "none",
      });

      const onRefresh = () => measure();
      ScrollTrigger.addEventListener("refreshInit", onRefresh);

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", onRefresh);
        tl.kill();
      };
    },
    { scope: wrap }
  );

  return (
    <div ref={wrap} className={`w-full ${className}`}>
      <div ref={row} className="flex items-baseline justify-between gap-[2ch] whitespace-nowrap">
        {children}
      </div>
    </div>
  );
}
