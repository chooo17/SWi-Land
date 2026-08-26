"use client";

import { useRef } from "react";
import { useGSAP, gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import type { Dictionary } from "@/i18n/get-dictionary";
import CrowdBand from "@/components/motion/CrowdBand";

/**
 * The works intro: a small window in the middle of the screen widens into a
 * full-bleed panel as you scroll.
 *
 * The reference cuts a hole in an overlay with `polygon(evenodd, …)`. This
 * inverts that — the panel itself carries an `inset()` clip that opens up —
 * which paints the same picture, needs no fill-rule support, and animates one
 * element instead of masking the whole viewport.
 *
 * Scrub-driven and pin-free: the section is simply tall, and its contents are
 * sticky. ScrollTrigger's own pinning re-parents nodes into a wrapper, which
 * would break the two engines that address this page by attribute.
 */
export default function WorksIntro({ t }: { t: Dictionary }) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set(panel.current, { clipPath: "inset(0% 0% 0% 0%)" });
        return;
      }

      // Half-extents of the closed window, as a share of the viewport. The
      // window starts as a letterbox slot roughly one grid cell wide.
      const startX = 14;
      const startY = 12;

      const set = (progress: number) => {
        const x = gsap.utils.interpolate(50 - startX, 0, progress);
        const y = gsap.utils.interpolate(50 - startY, 0, progress);
        gsap.set(panel.current, { clipPath: `inset(${y}% ${x}% ${y}% ${x}%)` });
      };

      set(0);

      const trigger = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => set(self.progress),
      });

      return () => trigger.kill();
    },
    { scope: root }
  );

  return (
    <div ref={root} className="relative z-10 h-[240vh] bg-[var(--surface)]">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        {/* The panel that opens. Sits behind the title, so the title reads as
            two curtains pulling away from it. */}
        <div
          ref={panel}
          className="absolute inset-0 flex items-center justify-center bg-[var(--color-brand-blue)] text-[var(--color-brand-cream)]"
        >
          <div className="shell text-center">
            <p className="t-h1 mx-auto mt-6 max-w-[16ch] lowercase">{t.statement.quote}</p>
          </div>

          {/* Inside the panel, not over it: the panel's own clip-path then
              reveals the crowd as the window opens, and the figures always sit
              on blue rather than half-vanishing against the cream outside. */}
          <CrowdBand className="crowd-band--on-panel" />
        </div>
      </div>
    </div>
  );
}
