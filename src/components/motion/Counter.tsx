"use client";

import { useRef } from "react";
import { useGSAP, gsap, prefersReducedMotion } from "@/lib/gsap";

/** Counts up to `value` the first time it scrolls into view. */
export default function Counter({
  value,
  suffix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      if (prefersReducedMotion()) {
        el.textContent = `${value}${suffix}`;
        return;
      }

      const state = { n: 0 };
      gsap.to(state, {
        n: value,
        duration: 1.8,
        ease: "swi",
        onUpdate: () => {
          el.textContent = `${Math.round(state.n)}${suffix}`;
        },
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    },
    { scope: ref, dependencies: [value, suffix] }
  );

  return (
    <span ref={ref} className={className}>
      0{suffix}
    </span>
  );
}
