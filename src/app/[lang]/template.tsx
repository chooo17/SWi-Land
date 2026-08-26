"use client";

import { useRef } from "react";
import { useGSAP, gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { introWillPlay } from "@/lib/intro";

/**
 * Module-level, so it survives remounts of this component but resets on a real
 * page load. The very first mount happens underneath the preloader; running the
 * veil there would stack two full-screen covers and hide the hero reveal twice.
 */
let hasMounted = false;

/**
 * Page transition.
 *
 * The reference site uses Barba for this. Barba hijacks link clicks and swaps
 * containers itself, which fights the App Router — so we use Next's own
 * `template.tsx` instead. It remounts on every navigation, which gives us the
 * exact same hook without a second router in the page.
 *
 * The veil is parked OFF-SCREEN in its inline style and only ever animated
 * with fromTo. If GSAP never runs — reduced motion, a JS error, an old
 * browser — the page is simply visible instead of hidden behind a blue panel.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const isFirstMount = !hasMounted;
      hasMounted = true;

      // First paint of a fresh load: the preloader owns the screen. Skip the
      // veil entirely and let the reveal engine take over when the gate opens.
      if (isFirstMount && introWillPlay()) {
        gsap.set(scope.current, { opacity: 1, y: 0 });
        return;
      }

      window.scrollTo(0, 0);

      gsap
        .timeline({ onComplete: () => ScrollTrigger.refresh() })
        .fromTo(
          veil.current,
          { yPercent: 0 },
          { yPercent: -101, duration: 0.9, ease: "swi" }
        )
        .fromTo(
          scope.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.7, ease: "swi" },
          "-=0.6"
        );
    },
    { scope }
  );

  return (
    <>
      <div
        ref={veil}
        className="pointer-events-none fixed inset-0 z-[9000] bg-[var(--color-brand-blue)]"
        style={{ transform: "translateY(-101%)" }}
        aria-hidden
      />
      <div ref={scope}>{children}</div>
    </>
  );
}
