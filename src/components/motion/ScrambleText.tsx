"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { whenIntroReady } from "@/lib/intro";
import { DEFAULT_SCRAMBLE_CHARS, runScramble } from "@/lib/scramble";

/**
 * Text that decodes out of a scramble.
 *
 * Ported from the Framer `HoverTextReveal` component: characters are replaced
 * with random glyphs from a fixed set, the text tints to an accent colour while
 * it churns, and it settles back to the real string. Two deliberate departures
 * from that original:
 *
 * 1. **Per-character width locking.** The Framer version defaults to a
 *    monospace font because it has to — swapping proportional glyphs every
 *    50ms re-measures the line on every tick and the layout jitters. Here each
 *    character is pinned to its final width for the length of the churn, so a
 *    display-size headline in a proportional face stays perfectly still, and
 *    released afterwards so the fluid type can still reflow.
 *
 * 2. **One frame loop, not seventeen timers.** The original schedules
 *    `duration / speed` separate `setTimeout`s. This drives off `gsap.ticker`,
 *    the same clock Lenis and ScrollTrigger already run on, so the scramble
 *    cannot tear against the smooth scroll.
 *
 * Characters settle left-to-right rather than all snapping at once. At 8vw a
 * simultaneous snap reads as a glitch artefact; a progressive settle reads as
 * the word resolving, which is the point.
 */

export default function ScrambleText({
  children,
  className = "",
  as: Tag = "span",
  chars = DEFAULT_SCRAMBLE_CHARS,
  speed = 50,
  duration = 850,
  delay = 0,
  hover = true,
  once = true,
  style,
}: {
  children: string;
  className?: string;
  as?: "span" | "p" | "div";
  /** Glyph pool the scramble draws from. */
  chars?: string;
  /** Milliseconds between glyph swaps. */
  speed?: number;
  /** Milliseconds from first churn to fully settled. */
  duration?: number;
  /** Milliseconds to wait after the intro gate opens. */
  delay?: number;
  /** Re-run the decode when the pointer enters. */
  hover?: boolean;
  /**
   * Decode once and then stay put — the `hasAnimated` latch the original
   * component uses. Off means every pointer entry replays it.
   */
  once?: boolean;
  style?: React.CSSProperties;
}) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const text = children;

    // Reduced motion keeps the plain text that was server-rendered. Nothing to
    // build, nothing to tear down.
    if (prefersReducedMotion()) return;

    // ---- Build one locked-width box per character ------------------------
    //
    // Characters are grouped into per-word boxes. An `inline-block` per
    // character otherwise hands the browser a line-break opportunity between
    // every letter, and a headline wraps mid-word ("Indot / ech"). Word boxes
    // are `nowrap`, so the only break opportunities are the plain text-node
    // spaces between them — exactly where they belong.
    const spans: HTMLSpanElement[] = [];
    const finals: string[] = [];

    const frag = document.createDocumentFragment();

    text.split(" ").forEach((word, wordIndex) => {
      if (wordIndex > 0) frag.appendChild(document.createTextNode(" "));
      if (!word) return;

      const wordBox = document.createElement("span");
      wordBox.className = "scramble__word";

      for (const ch of Array.from(word)) {
        const span = document.createElement("span");
        span.className = "scramble__char";
        span.textContent = ch;
        wordBox.appendChild(span);
        spans.push(span);
        finals.push(ch);
      }

      frag.appendChild(wordBox);
    });

    const original = el.textContent;
    el.textContent = "";
    el.appendChild(frag);

    const pool = Array.from(chars);
    let poolFor: string[][] = [];

    // Widths are pinned only WHILE the glyphs churn, and released the moment
    // the text settles. The type is fluid (`vw`-based), so a width measured at
    // load is wrong as soon as the window is resized or the page zoomed: pinned
    // boxes that stay small while the glyphs grow pile the headline on top of
    // itself. Measuring at the start of every run also means the real web
    // font is in, not the fallback face that was showing at mount.
    const pin = () => {
      // One read pass, then one write pass, so the browser lays out twice
      // rather than once per character.
      const widths = spans.map((s) => s.getBoundingClientRect().width);
      spans.forEach((s, i) => {
        s.style.width = `${widths[i]}px`;
      });

      // Each character may only be replaced by a glyph that FITS ITS BOX.
      // Dropping a wide `@` into the slot reserved for an `i` makes it spill
      // over its neighbours, so every slot gets its own shortlist.
      const ruler = document.createElement("span");
      ruler.style.cssText =
        "position:absolute;visibility:hidden;white-space:pre;width:auto;pointer-events:none";
      el.appendChild(ruler);
      const poolWidths = pool.map((ch) => {
        ruler.textContent = ch;
        return ruler.getBoundingClientRect().width;
      });
      ruler.remove();

      const narrowest = poolWidths.indexOf(Math.min(...poolWidths));
      poolFor = widths.map((w) => {
        const fits = pool.filter((_, i) => poolWidths[i] <= w + 0.5);
        return fits.length ? fits : [pool[narrowest]];
      });
    };

    const unpin = () => {
      spans.forEach((s) => (s.style.width = ""));
    };

    // Every span is a real character now — spaces live in text nodes.
    const scrambleIndexes = spans.map((_, i) => i);

    let running = false;
    let hasRun = false;
    let cancel: (() => void) | null = null;

    const stop = () => {
      cancel?.();
      cancel = null;
      running = false;
      el.removeAttribute("data-scrambling");
      spans.forEach((s, i) => (s.textContent = finals[i]));
      unpin();
    };

    const run = () => {
      if (running || !scrambleIndexes.length) return;
      if (once && hasRun) return;
      running = true;
      hasRun = true;
      pin();
      el.setAttribute("data-scrambling", "");

      cancel = runScramble({
        count: scrambleIndexes.length,
        speed,
        duration,
        onSwap: (settled) => {
          scrambleIndexes.forEach((charIndex, n) => {
            if (settled(n)) {
              spans[charIndex].textContent = finals[charIndex];
            } else {
              const fitting = poolFor[charIndex];
              spans[charIndex].textContent = fitting[(Math.random() * fitting.length) | 0];
            }
          });
        },
        onComplete: stop,
      });
    };

    // ---- Triggers ---------------------------------------------------------
    let introTimer: ReturnType<typeof setTimeout> | undefined;
    const release = whenIntroReady(() => {
      introTimer = setTimeout(run, delay);
    });

    const onEnter = () => run();
    if (hover) el.addEventListener("pointerenter", onEnter);

    // A resize or zoom mid-churn invalidates the pinned widths: settle at once.
    const onResize = () => {
      if (running) stop();
    };
    window.addEventListener("resize", onResize);

    return () => {
      release();
      if (introTimer) clearTimeout(introTimer);
      if (hover) el.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("resize", onResize);
      stop();
      el.textContent = original;
    };
  }, [children, chars, speed, duration, delay, hover, once]);

  return (
    <Tag ref={root as React.Ref<never>} className={`scramble ${className}`} style={style}>
      {children}
    </Tag>
  );
}
