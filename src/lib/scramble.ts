"use client";

import { gsap } from "./gsap";

/**
 * The timing core of the scramble/decode effect, with no opinion about what it
 * is decoding.
 *
 * Two very different things need it: HTML text, which is split into
 * width-locked per-character spans, and an SVG `<text>` whose `textLength`
 * already pins the whole string's width so nothing needs locking at all. Both
 * want the same clock, the same left-to-right settle order and the same
 * one-swap-per-`speed`-ms rhythm — so that part lives here and each caller
 * renders however its medium requires.
 *
 * Driven by `gsap.ticker`, the clock Lenis and ScrollTrigger already share, so
 * the churn cannot tear against the smooth scroll. The original Framer
 * component schedules `duration / speed` separate `setTimeout`s instead.
 */

export const DEFAULT_SCRAMBLE_CHARS = "1234567890@*#!?&$£+";

/** Share of the run spent fully unreadable before characters start settling. */
const CHURN_PORTION = 0.35;

export type ScrambleRun = {
  /** Slots to decode, left to right. */
  count: number;
  /** Milliseconds between glyph swaps. */
  speed: number;
  /** Milliseconds from first churn to fully settled. */
  duration: number;
  /**
   * Called at most once per `speed` ms. `settled(i)` reports whether slot `i`
   * has reached its own settle moment yet.
   */
  onSwap: (settled: (index: number) => boolean) => void;
  onComplete?: () => void;
};

/** Starts a run and returns a function that stops it early. */
export function runScramble({
  count,
  speed,
  duration,
  onSwap,
  onComplete,
}: ScrambleRun): () => void {
  if (count <= 0) {
    onComplete?.();
    return () => {};
  }

  const start = performance.now();
  let lastSwap = -Infinity;
  let tick: (() => void) | null = null;

  // Each slot gets its own settle moment. The first stretch of the run is pure
  // churn, so the word is unreadable before it begins to resolve.
  const settleAt = Array.from(
    { length: count },
    (_, i) =>
      duration * (CHURN_PORTION + (1 - CHURN_PORTION) * (i / Math.max(1, count - 1)))
  );

  const stop = () => {
    if (tick) gsap.ticker.remove(tick);
    tick = null;
  };

  tick = () => {
    const elapsed = performance.now() - start;

    if (elapsed - lastSwap >= speed) {
      lastSwap = elapsed;
      onSwap((index) => elapsed >= settleAt[index]);
    }

    if (elapsed >= duration) {
      stop();
      // One final pass with everything settled, so the last frame is never a
      // partially-churned string.
      onSwap(() => true);
      onComplete?.();
    }
  };

  gsap.ticker.add(tick);
  return stop;
}
