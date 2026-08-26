"use client";

import { useRef } from "react";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { useGSAP, gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

// Registered here rather than in the shared setup: one mark, in one place,
// does not justify shipping the plugin to every page.
gsap.registerPlugin(MorphSVGPlugin);

/**
 * The footer mark, morphing from a plain block into its finished shape as the
 * footer arrives.
 *
 * MorphSVGPlugin interpolates the path data itself, so the shape stays a real
 * outline the whole way across — a scale or clip fake would give away the trick
 * at the halfway point, which is exactly where the eye is.
 *
 * The block is the *start* state, so the finished mark is what lives in the
 * markup and what a no-JS or reduced-motion visitor gets.
 */

const START = "M0 0 L95 0 L95 160 L0 160 Z";

export default function LogoMorph({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const el = path.current;
      if (!el || prefersReducedMotion()) return;

      const final = el.getAttribute("d");
      if (!final) return;

      gsap.fromTo(
        el,
        { morphSVG: START },
        {
          morphSVG: final,
          duration: 1.1,
          ease: "InOut",
          scrollTrigger: { trigger: root.current, start: "top 92%", once: true },
        }
      );

      return () => ScrollTrigger.getById("logo-morph")?.kill();
    },
    { scope: root }
  );

  return (
    <div ref={root} className={className}>
      <svg viewBox="0 0 95 160" className="h-full w-auto" role="img" aria-label="SWI">
        {/* The S-bend of the wordmark's initial, drawn as one closed outline so
            it has a single subpath to morph against the starting block. */}
        <path
          ref={path}
          fill="currentColor"
          d="M95 42 L60 42 C60 28 48 24 36 24 C24 24 16 30 16 40 C16 52 30 56 48 60 C72 66 95 74 95 108 C95 140 70 160 44 160 C18 160 0 142 0 114 L35 114 C35 130 44 136 46 136 C60 136 68 128 68 116 C68 102 52 98 34 93 C12 87 0 72 0 44 C0 16 22 0 46 0 C74 0 95 16 95 42 Z"
        />
      </svg>
    </div>
  );
}
