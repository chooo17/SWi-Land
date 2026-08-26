"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * A cursor that points where it is going.
 *
 * Ported from the Framer `Directional Cursor`: an arrowhead whose rotation is
 * `atan2(vy, vx)` of the pointer's velocity, sprung so it swings rather than
 * snaps, shrinking slightly while in motion.
 *
 * Two details carried over because they are what make it feel right:
 *
 * - **Angle unwrapping.** Crossing from 179° to -179° is a 2° turn, but the
 *   raw difference is 358°, and a spring fed the raw number whips the arrow
 *   the long way round. The delta is normalised into ±180 and accumulated, so
 *   the arrow always takes the short path.
 * - **Anchor per quadrant.** The tip should lead, so the element's origin
 *   shifts between the four headings instead of staying pinned at the centre.
 *
 * GSAP's `quickTo` stands in for framer-motion's `useSpring` — same critically
 * damped feel, and it shares the ticker Lenis and ScrollTrigger already run on
 * rather than starting a second rAF loop.
 */

const IDLE_MS = 120;

export default function DirectionalCursor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    // A pointing cursor is meaningless without a pointer to point with.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.documentElement.classList.add("has-directional-cursor");

    const toX = gsap.quickTo(el, "x", { duration: 0.14, ease: "power3.out" });
    const toY = gsap.quickTo(el, "y", { duration: 0.14, ease: "power3.out" });
    const toRotate = gsap.quickTo(el, "rotation", { duration: 0.42, ease: "power3.out" });
    const toScale = gsap.quickTo(el, "scale", { duration: 0.3, ease: "power2.out" });

    let last = { x: 0, y: 0, t: performance.now() };
    let previousAngle = 0;
    let accumulated = 0;
    let idleTimer: ReturnType<typeof setTimeout>;
    let visible = false;

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(1, now - last.t);
      const vx = (e.clientX - last.x) / dt;
      const vy = (e.clientY - last.y) / dt;
      last = { x: e.clientX, y: e.clientY, t: now };

      toX(e.clientX);
      toY(e.clientY);

      if (!visible) {
        visible = true;
        gsap.to(el, { autoAlpha: 1, duration: 0.2 });
      }

      const speed = Math.hypot(vx, vy);
      if (speed > 0.1) {
        // +90° because the arrow artwork points up, while atan2 measures from
        // the positive x-axis.
        const angle = Math.atan2(vy, vx) * (180 / Math.PI) + 90;

        let delta = angle - previousAngle;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        accumulated += delta;
        previousAngle = angle;

        toRotate(accumulated);
        toScale(0.94);

        // Move the anchor so the tip leads the travel rather than trailing it.
        const heading = ((angle % 360) + 360) % 360;
        let originX = "-50%";
        let originY = "0%";
        if (heading >= 45 && heading < 135) {
          originX = "-100%";
          originY = "-50%";
        } else if (heading >= 135 && heading < 225) {
          originX = "-50%";
          originY = "-100%";
        } else if (heading >= 225 && heading < 315) {
          originX = "0%";
          originY = "-50%";
        }
        el.style.setProperty("--cursor-anchor-x", originX);
        el.style.setProperty("--cursor-anchor-y", originY);

        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => toScale(1), IDLE_MS);
      }
    };

    const onLeave = () => {
      visible = false;
      gsap.to(el, { autoAlpha: 0, duration: 0.2 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      clearTimeout(idleTimer);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-directional-cursor");
    };
  }, []);

  return (
    <div ref={root} className="dcursor" aria-hidden>
      {/* The arrowhead: a rounded chevron with a light outline, so it stays
          readable over both the cream ground and the blue sections. */}
      <svg width="34" height="37" viewBox="0 0 50 54" fill="none">
        <path
          d="M42.68 41.15 27.51 6.80c-.78-1.78-3.30-1.78-4.12 0L7.60 41.15c-.84 1.83.93 3.74 2.81 3.05l13.97-5.15c.50-.19 1.06-.19 1.56 0l13.87 5.15c1.87.69 3.68-1.22 2.87-3.05Z"
          fill="var(--fg)"
        />
        <path
          d="M43.71 40.69 28.54 6.34c-1.19-2.69-4.96-2.65-6.18-.02L6.57 40.68c-1.26 2.74 1.40 5.62 4.23 4.58l13.96-5.15c.26-.09.54-.09.79 0l13.87 5.15c2.81 1.04 5.51-1.82 4.30-4.56Z"
          stroke="var(--bg)"
          strokeWidth="2.26"
        />
      </svg>
    </div>
  );
}
