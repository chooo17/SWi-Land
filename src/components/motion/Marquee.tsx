"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * Seamless marquee whose speed and direction respond to scroll velocity —
 * scroll down and it accelerates, scroll up and it reverses. The loop itself
 * never stops, so the row always feels alive.
 */
export default function Marquee({
  children,
  speed = 40,
  className = "",
}: {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;

    const track = el.firstElementChild as HTMLElement | null;
    if (!track) return;

    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const half = track.scrollWidth / 2;
      const tween = gsap.to(track, {
        x: -half,
        duration: half / speed,
        ease: "none",
        repeat: -1,
        // Wraps x back into [-half, 0] every frame, so the duplicated track
        // scrolls forever without a visible seam or a timeline restart.
        modifiers: { x: gsap.utils.unitize((x: number) => x % half) },
      });

      const st = ScrollTrigger.create({
        onUpdate: (self) => {
          const v = self.getVelocity();
          tween.timeScale(gsap.utils.clamp(-4, 4, 1 + v / 900));
          gsap.to(tween, { timeScale: 1, duration: 0.9, overwrite: true, ease: "swi" });
        },
      });

      return () => {
        st.kill();
        tween.kill();
      };
    }, el);

    return () => ctx.revert();
  }, [speed]);

  return (
    <div ref={wrap} className={`overflow-hidden ${className}`}>
      <div className="flex w-max items-center">
        {children}
        {children}
      </div>
    </div>
  );
}
