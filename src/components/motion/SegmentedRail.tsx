"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { attachInk, detachInk, INK_SPREAD, INK_SOFTNESS } from "@/lib/ink";

/**
 * A scroll rail that deals out the list it measures.
 *
 * Built on the Framer `Progress Bar` component — a 2px track with a fill bound
 * to a scroll section — but the rail is the reference line for the whole list
 * rather than one indicator. The section opens as nothing but that line; each
 * service then materialises as the rail fills past its own slice, so the line
 * is both the progress readout and the thing dealing out the content.
 *
 * Reveal and fill are scrubbed off the same progress value, which is why they
 * cannot drift apart: a row is exactly as visible as its own segment is full.
 *
 * The reveal itself is the house ink — the same filter chain and the same
 * tuning the rest of the site's text uses — scrubbed by scroll instead of
 * played once, so the section matches everything around it.
 *
 * Once a row has arrived it stays. Content that faded back out on the way down
 * would be reporting scroll position, not progress, and would make the list
 * unreadable to anyone scrolling back to re-read it.
 *
 * Renders nothing — it wires markup the section already emits, so the section
 * itself stays a server component.
 */

// Share of a row's own scroll span spent materialising. The rest of the span
// is the segment finishing its fill, so the text settles well before the
// pointer reaches the next row.
const REVEAL_PORTION = 0.45;

// The smear finishes a little ahead of the softness, so a row firms up before
// it fully sharpens — the same lead the one-shot reveal gets from running its
// blur tween 15% longer than its displacement tween.
const SMEAR_LEAD = 0.87;

// Hysteresis around the moment the ink resolves. A filter is DOM work to build
// and to tear down, and scrubbing back and forth across a bare threshold would
// do both on every frame.
const INK_REATTACH = 0.92;

export default function SegmentedRail() {
  const pathname = usePathname();

  useEffect(() => {
    const rows = Array.from(
      document.querySelectorAll<HTMLElement>("[data-rail-item]")
    );
    if (!rows.length) return;

    const parts = rows.map((row) => ({
      row,
      fill: row.querySelector<HTMLElement>("[data-rail-fill]"),
      content: row.querySelector<HTMLElement>("[data-rail-content]"),
    }));

    if (prefersReducedMotion()) {
      parts.forEach(({ fill, content }) => {
        if (fill) fill.style.transform = "scaleY(1)";
        if (content) {
          content.style.opacity = "1";
          content.style.filter = "none";
        }
      });
      return;
    }

    const ease = gsap.parseEase("Out");

    const triggers = parts.map(({ row, fill, content }) => {
      const setFill = fill ? gsap.quickSetter(fill, "scaleY") : null;
      const setOpacity = content ? gsap.quickSetter(content, "opacity") : null;

      // The row's own ink filter, scrubbed rather than played. Held in a
      // closure because it is detached the moment it resolves and rebuilt only
      // if the visitor scrolls far enough back to need it again.
      let ink = content ? attachInk(content, INK_SPREAD, INK_SOFTNESS) : null;

      /** Both run 0 (dispersed) to 1 (resolved), `smear` slightly ahead. */
      const setInk = (smear: number, soft: number) => {
        if (!ink) return;
        ink.displacement.setAttribute("scale", String(INK_SPREAD * (1 - smear)));
        ink.blur.setAttribute("stdDeviation", String(INK_SOFTNESS * (1 - soft)));
      };

      setFill?.(0);
      // Opacity still carries the row in and out. The ink alone cannot: a
      // dispersed row is a dark smudge rather than nothing, and every row below
      // the fold would sit there smudged waiting for its turn.
      setOpacity?.(0);
      setInk(0, 0);

      return ScrollTrigger.create({
        trigger: row,
        // The row plays out across the middle band of the screen: begun as it
        // arrives, complete by the time it sits comfortably above centre.
        start: "top 85%",
        end: "bottom 55%",
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress;
          setFill?.(p);

          const reveal = gsap.utils.clamp(0, 1, p / REVEAL_PORTION);
          const soft = ease(reveal);
          const smear = ease(gsap.utils.clamp(0, 1, reveal / SMEAR_LEAD));
          setOpacity?.(soft);

          if (reveal >= 1) {
            // Resolved: drop the filter. Leaving it attached would hold the row
            // on its own rasterised layer for the rest of the session, and the
            // chain's alpha boost keeps thickening the type even at scale 0.
            if (ink && content) {
              detachInk(content);
              ink = null;
            }
          } else {
            if (!ink && content && reveal < INK_REATTACH) {
              ink = attachInk(content, INK_SPREAD, INK_SOFTNESS);
            }
            setInk(smear, soft);
          }

          // "Current" is the row actually filling, so exactly one carries the
          // marker at a time.
          row.toggleAttribute("data-current", p > 0.001 && p < 0.999);
          row.toggleAttribute("data-done", p >= 0.999);
        },
      });
    });

    return () => {
      triggers.forEach((t) => t.kill());
      parts.forEach(({ row, content }) => {
        if (content) detachInk(content);
        row.removeAttribute("data-current");
        row.removeAttribute("data-done");
      });
    };
  }, [pathname]);

  return null;
}
