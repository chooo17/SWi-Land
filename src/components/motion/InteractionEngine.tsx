"use client";

import { usePathname } from "next/navigation";
import { useGSAP, gsap, ScrollTrigger, MOTION, prefersReducedMotion } from "@/lib/gsap";

/**
 * Pointer-driven interactions, attribute-addressed the same way RevealEngine
 * handles scroll ones. Everything here is desktop-and-hover only: these are
 * garnishes on a pointer, and on touch they either cannot fire or fire once
 * on tap and look broken.
 *
 *   <div data-tilt="wrap"><div data-tilt="card">…</div></div>
 *   <article data-works-item="wrap">…<span data-works-item="button">…</span></article>
 *   <div data-sticky-meta>…</div>
 */

const TILT_X = 25;
const TILT_Y = 40;

export default function InteractionEngine() {
  const pathname = usePathname();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const mm = gsap.matchMedia();

      // ---- Sticky meta ---------------------------------------------------
      // The label holds position while its section scrolls past (CSS `position:
      // sticky` does the holding) and steps aside as the section ends, so it
      // never collides with whatever comes next.
      //
      // Paired onEnter/onLeaveBack rather than a progress read: a progress
      // handler only runs *inside* its range, so scrolling out of the top of
      // the range would strand the label at whatever value it last wrote.
      gsap.utils.toArray<HTMLElement>("[data-sticky-meta]").forEach((el) => {
        const section = el.closest("section");
        if (!section) return;

        // Whatever opacity the design gave it — usually a muted 0.5 — is the
        // value to come back to, not a hardcoded 1.
        const resting = parseFloat(getComputedStyle(el).opacity) || 1;

        ScrollTrigger.create({
          trigger: section,
          start: "bottom bottom-=120",
          end: "bottom top",
          onEnter: () => gsap.to(el, { opacity: 0, duration: 0.4, overwrite: "auto" }),
          onLeaveBack: () =>
            gsap.to(el, { opacity: resting, duration: 0.4, overwrite: "auto" }),
        });
      });

      mm.add("(min-width: 992px) and (hover: hover)", () => {
        const local: Array<() => void> = [];

        // ---- Tilt --------------------------------------------------------
        gsap.utils.toArray<HTMLElement>('[data-tilt="wrap"]').forEach((wrap) => {
          const card = wrap.querySelector<HTMLElement>('[data-tilt="card"]');
          if (!card) return;

          gsap.set(card, { transformPerspective: 1000, transformStyle: "preserve-3d" });

          const rotX = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
          const rotY = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });

          const onMove = (e: PointerEvent) => {
            const r = wrap.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            rotY(gsap.utils.mapRange(0, 1, -TILT_Y, TILT_Y, x));
            rotX(gsap.utils.mapRange(0, 1, TILT_X, -TILT_X, y));
          };
          const onLeave = () => {
            rotX(0);
            rotY(0);
          };

          wrap.addEventListener("pointermove", onMove);
          wrap.addEventListener("pointerleave", onLeave);
          local.push(() => {
            wrap.removeEventListener("pointermove", onMove);
            wrap.removeEventListener("pointerleave", onLeave);
            gsap.set(card, { clearProps: "transform" });
          });
        });

        // ---- Works item button --------------------------------------------
        gsap.utils.toArray<HTMLElement>('[data-works-item="wrap"]').forEach((wrap) => {
          const button = wrap.querySelector<HTMLElement>('[data-works-item="button"]');
          if (!button) return;

          gsap.set(button, { bottom: "-2.5rem", autoAlpha: 0 });

          const enter = () =>
            gsap.to(button, {
              bottom: "1.25rem",
              autoAlpha: 1,
              duration: MOTION.durM,
              ease: "InOut",
              overwrite: "auto",
            });
          const leave = () =>
            gsap.to(button, {
              bottom: "-2.5rem",
              autoAlpha: 0,
              duration: MOTION.durM,
              ease: "InOut",
              overwrite: "auto",
            });

          wrap.addEventListener("pointerenter", enter);
          wrap.addEventListener("pointerleave", leave);
          local.push(() => {
            wrap.removeEventListener("pointerenter", enter);
            wrap.removeEventListener("pointerleave", leave);
          });
        });

        return () => local.forEach((fn) => fn());
      });

      return () => mm.revert();
    },
    { dependencies: [pathname], revertOnUpdate: true }
  );

  return null;
}
