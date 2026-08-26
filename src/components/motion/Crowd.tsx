import type { CSSProperties } from "react";

/**
 * A thin crowd walking past, behind the statement.
 *
 * Deliberately zero JavaScript. Walking is a fixed, endless loop — there is no
 * state, no scroll input and nothing to react to — so it is expressed entirely
 * in CSS animation on `translate` and `rotate`. Those run on the compositor,
 * off the main thread, which means the crowd costs nothing on the frame budget
 * the rest of the page is competing for. This is also a server component: it
 * ships markup and no client bundle at all.
 *
 * Each walker is built from primitives (head, torso, two legs, two arms) rather
 * than drawn as a single silhouette path, because the limbs have to swing
 * independently for it to read as walking rather than sliding.
 *
 * Depth comes from three things moving together — scale, opacity and speed.
 * Near figures are larger, darker and faster; far ones smaller, fainter and
 * slower. Vary only one and the row reads as flat.
 */

type Walker = {
  /** Depth: 0 = furthest, 1 = nearest. */
  depth: number;
  /** Seconds to cross the full width. */
  duration: number;
  /**
   * Where in its own crossing the figure starts, 0–1. Converted to a negative
   * `animation-delay` below: an absolute delay in seconds would bunch the row
   * together, because the same offset is a different fraction of each walker's
   * crossing. Expressing it as a phase keeps them spread whatever their speed.
   */
  phase: number;
  /** Right-to-left when true. */
  reverse?: boolean;
  /** Seconds per stride. Shorter legs step quicker. */
  stride: number;
};

/**
 * Eleven, not seven. The phases spread them evenly at t=0, but the durations
 * differ, so by the time a visitor actually scrolls here the row has drifted
 * into clumps and gaps — which is what a real crowd does, except that a thin
 * row reads as "everyone left" rather than "people are passing". More figures
 * keep any given moment populated. They are composited layers of a 40×100 box,
 * so the extra four cost nothing measurable.
 */
const WALKERS: Walker[] = [
  { depth: 0.0, duration: 48, phase: 0.05, stride: 1.18 },
  { depth: 0.1, duration: 44, phase: 0.57, stride: 1.12, reverse: true },
  { depth: 0.2, duration: 40, phase: 0.31, stride: 1.06 },
  { depth: 0.28, duration: 37, phase: 0.84, stride: 1.02, reverse: true },
  { depth: 0.38, duration: 33, phase: 0.18, stride: 0.97 },
  { depth: 0.47, duration: 30, phase: 0.69, stride: 0.93 },
  { depth: 0.56, duration: 28, phase: 0.42, stride: 0.9, reverse: true },
  { depth: 0.68, duration: 25, phase: 0.93, stride: 0.86 },
  { depth: 0.78, duration: 23, phase: 0.24, stride: 0.83, reverse: true },
  { depth: 0.89, duration: 21, phase: 0.75, stride: 0.79 },
  { depth: 1, duration: 19, phase: 0.48, stride: 0.76, reverse: true },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function Figure({ walker }: { walker: Walker }) {
  const { depth } = walker;

  const style = {
    "--walk-duration": `${walker.duration}s`,
    "--walk-delay": `${(-walker.duration * walker.phase).toFixed(2)}s`,
    "--walk-stride": `${walker.stride}s`,
    "--walk-scale": lerp(0.42, 1, depth).toFixed(3),
    // Nearer figures are more present, but none of them may compete with the
    // sentence they are walking behind.
    "--walk-ink": `${lerp(6, 17, depth).toFixed(1)}%`,
  } as CSSProperties;

  return (
    <div className="crowd__walker" data-reverse={walker.reverse || undefined} style={style}>
      <div className="crowd__bob">
        <svg viewBox="0 0 40 100" width="40" height="100" aria-hidden focusable="false">
          {/* Back limbs first so the front pair overlaps them. */}
          <rect className="crowd__arm crowd__arm--back" x="17.5" y="30" width="5" height="26" rx="2.5" />
          <rect className="crowd__leg crowd__leg--back" x="16.5" y="56" width="7" height="34" rx="3.5" />

          <circle className="crowd__head" cx="20" cy="12" r="8" />
          <rect className="crowd__torso" x="12" y="22" width="16" height="36" rx="7" />

          <rect className="crowd__leg crowd__leg--front" x="16.5" y="56" width="7" height="34" rx="3.5" />
          <rect className="crowd__arm crowd__arm--front" x="17.5" y="30" width="5" height="26" rx="2.5" />
        </svg>
      </div>
    </div>
  );
}

export default function Crowd({ className = "" }: { className?: string }) {
  return (
    <div className={`crowd ${className}`} aria-hidden>
      {WALKERS.map((walker, i) => (
        <Figure key={i} walker={walker} />
      ))}
    </div>
  );
}
