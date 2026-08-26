"use client";

import { prefersReducedMotion } from "./gsap";

/**
 * The intro gate.
 *
 * Without this, every above-the-fold ScrollTrigger fires on its first refresh
 * — which happens while the preloader panels still cover the viewport. The
 * hero split-text finishes at ~t+1.2s behind an opaque panel that only lifts
 * at ~t+3.4s, so the visitor never sees it and the page reads as static.
 *
 * So: anything that should be *watched* by the visitor waits for
 * `whenIntroReady`. The gate opens immediately when no preloader will play
 * (repeat visit, reduced motion, SSR-less navigation), and otherwise when the
 * Preloader calls `markIntroReady` as its panels clear.
 */

const SEEN_KEY = "swi-preloaded";

let ready = false;
let waiters: Array<() => void> = [];

/** True only on the one page view where the preloader actually runs. */
export function introWillPlay(): boolean {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  try {
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return false;
  }
}

function isIntroReady(): boolean {
  return ready || !introWillPlay();
}

/** Runs `cb` now if the gate is already open, otherwise when it opens. */
export function whenIntroReady(cb: () => void): () => void {
  if (isIntroReady()) {
    cb();
    return () => {};
  }
  waiters.push(cb);
  return () => {
    waiters = waiters.filter((fn) => fn !== cb);
  };
}

export function markIntroReady(): void {
  if (ready) return;
  ready = true;
  const pending = waiters;
  waiters = [];
  pending.forEach((fn) => fn());
}

export { SEEN_KEY };
