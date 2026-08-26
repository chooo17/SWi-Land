"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { subscribeMorph } from "@/lib/morph-driver";

/**
 * The join between two sections, drawn as a curve that flexes with scroll.
 *
 * Ported from the Framer `SectionMorph` component. A full-width band sits at
 * the boundary: the section above's colour fills a shape whose bottom edge is
 * a cubic Bézier, and the section below's colour shows through underneath.
 * Scrolling pushes the curve — down when descending, up when climbing — then
 * a spring settles it flat with a small counter-kick.
 *
 * Colours come in as CSS custom properties rather than hex, so a theme switch
 * retints the join with no JavaScript involved.
 *
 * Two departures from the original:
 *
 * - **`width: 100%`, not `100vw`.** The original goes full-bleed with
 *   `width: 100vw; margin-left: -50vw`, which overshoots by the scrollbar
 *   width and pushes the page sideways. Our sections are already full width,
 *   so percentage is both correct and safe.
 * - **The path is written straight to the DOM**, not through React state. The
 *   original calls `setState` on every spring frame, re-rendering the whole
 *   component ~60 times a second for what is one attribute change.
 */

const SVG_WIDTH = 1000;

// Cinematic preset.
const VERTICAL_SHIFT = 10;
const OVERSHOOT_LIFT = 0.18;
const TENSION_LIFT = 0.03;

export default function SectionMorph({
  topColor,
  bottomColor,
  height = 150,
  curveDepth = 90,
  curveWidth = 72,
  edgeTension = 78,
  reverse = false,
  className = "",
}: {
  /** CSS colour of the section above. */
  topColor: string;
  /** CSS colour of the section below. */
  bottomColor: string;
  height?: number;
  curveDepth?: number;
  /** Share of the width the curve spans, 10–100. */
  curveWidth?: number;
  /** 0–100. Higher pulls the curve's shoulders in tighter. */
  edgeTension?: number;
  /** Flip which way the curve bulges. */
  reverse?: boolean;
  className?: string;
}) {
  const shape = useRef<SVGPathElement>(null);
  const sheen = useRef<SVGPathElement>(null);

  useEffect(() => {
    const path = shape.current;
    if (!path) return;

    const tension = Math.min(100, Math.max(0, edgeTension)) / 100;
    const handleInset = Math.min(
      475,
      Math.max(
        40,
        (Math.min(100, Math.max(10, curveWidth)) / 100) * 500 +
          (130 + (20 - 130) * tension)
      )
    );
    const lift = OVERSHOOT_LIFT + (TENSION_LIFT - OVERSHOOT_LIFT) * tension;

    const draw = (amount: number) => {
      const signed = amount * (reverse ? -1 : 1);
      const depth = signed * curveDepth;
      // Only the divider geometry moves. Translating the whole SVG leaves
      // fractional-pixel seams against the sections either side while scrolling.
      const centerY = height / 2 + signed * VERTICAL_SHIFT;
      const curveY = centerY + depth;
      const edgeY = centerY + depth * lift;

      const d =
        `M 0 0 H ${SVG_WIDTH} V ${edgeY} ` +
        `C ${SVG_WIDTH - handleInset} ${curveY}, ${handleInset} ${curveY}, 0 ${edgeY} Z`;

      path.setAttribute("d", d);
      sheen.current?.setAttribute("d", d);
    };

    // Flat is the correct resting shape, and the only shape a visitor who
    // never scrolls should see.
    draw(0);
    if (prefersReducedMotion()) return;

    return subscribeMorph(draw);
  }, [height, curveDepth, curveWidth, edgeTension, reverse]);

  return (
    <div
      className={`section-morph ${className}`}
      style={{ height, background: topColor }}
      aria-hidden
    >
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${height}`}
        preserveAspectRatio="none"
        focusable="false"
      >
        {/* Extends past the band so the fill never reveals a hairline of page
            background as the curve swings. */}
        <rect x="0" y="-40" width={SVG_WIDTH} height={height + 80} fill={bottomColor} />
        <path ref={shape} fill={topColor} />
        <path ref={sheen} className="section-morph__sheen" />
      </svg>
    </div>
  );
}
