"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { DEFAULT_SCRAMBLE_CHARS, runScramble } from "@/lib/scramble";

/**
 * The oversized footer wordmark, decoding as it arrives.
 *
 * Drawn as SVG rather than styled text because `textLength` with
 * `lengthAdjust="spacingAndGlyphs"` makes the string span the column exactly
 * at every viewport width — a CSS `font-size` that "usually fits" always finds
 * a screen where it doesn't.
 *
 * That choice happens to make it the easiest thing on the page to scramble.
 * `ScrambleText` has to measure every glyph and pin each character's box,
 * because swapping proportional glyphs otherwise re-flows the line 20 times a
 * second. Here `textLength` already pins the total width, so the browser
 * re-fits whatever characters it is handed and nothing can move. The character
 * count never changes during the run, so the fit stays visually steady too.
 *
 * Fires when the footer scrolls into view, and once only — the mark is a
 * signature, not a toy.
 */

const MARK = "SOLUTION WEB INFOTECH";
const SPEED = 50;
const DURATION = 1200;

export default function FooterMark() {
  const root = useRef<HTMLDivElement>(null);
  const text = useRef<SVGTextElement>(null);

  useEffect(() => {
    const el = root.current;
    const node = text.current;
    if (!el || !node) return;
    if (prefersReducedMotion()) return;

    const chars = Array.from(MARK);
    const pool = Array.from(DEFAULT_SCRAMBLE_CHARS);
    let cancel: (() => void) | null = null;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 92%",
      once: true,
      onEnter: () => {
        el.setAttribute("data-scrambling", "");
        cancel = runScramble({
          count: chars.length,
          speed: SPEED,
          duration: DURATION,
          onSwap: (settled) => {
            node.textContent = chars
              .map((ch, i) =>
                // Spaces are left alone: scrambling them would weld the three
                // words into one 21-character block.
                settled(i) || ch === " "
                  ? ch
                  : pool[(Math.random() * pool.length) | 0]
              )
              .join("");
          },
          onComplete: () => {
            el.removeAttribute("data-scrambling");
            node.textContent = MARK;
          },
        });
      },
    });

    return () => {
      trigger.kill();
      cancel?.();
      node.textContent = MARK;
      el.removeAttribute("data-scrambling");
    };
  }, []);

  return (
    <div ref={root} className="footer-mark px-[clamp(1.25rem,4vw,4rem)] pb-6">
      <svg viewBox="0 0 1000 108" className="w-full" role="img" aria-label={MARK}>
        <text
          ref={text}
          x="0"
          y="86"
          textLength="1000"
          lengthAdjust="spacingAndGlyphs"
          fill="currentColor"
          fontSize="104"
          fontWeight="600"
          style={{ fontFamily: "var(--font-archivo), sans-serif" }}
        >
          {MARK}
        </text>
      </svg>
    </div>
  );
}
