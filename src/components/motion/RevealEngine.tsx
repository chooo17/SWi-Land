"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  useGSAP,
  gsap,
  ScrollTrigger,
  SplitText,
  MOTION,
  prefersReducedMotion,
} from "@/lib/gsap";
import {
  attachInk,
  detachInk,
  cleanupInk,
  INK_SPREAD,
  INK_SOFTNESS,
} from "@/lib/ink";
import { whenIntroReady } from "@/lib/intro";
import { lightFx } from "@/lib/device";

/**
 * The attribute-driven animation layer.
 *
 * Instead of wiring GSAP per component, one engine sweeps the DOM and reads
 * HTML attributes. Adding a new animated section then costs zero JavaScript:
 *
 *   <p data-reveal="text">…</p>            ink dispersing in water — the one
 *                                          treatment every non-scrambled piece
 *                                          of text on the site uses
 *   <div data-reveal="div">…</div>         blur + fade up
 *   <div data-reveal="clip-left">…</div>   clip wipe (down/left/right/top)
 *   <p data-reveal="up">…</p>              fade + rise
 *   <div data-reveal="up" data-stagger>…</div> stagger direct children
 *   <img data-parallax="0.2">              scrub parallax
 *
 * This mirrors the reference site, which drives its whole page off a handful
 * of `[data-reveal]` values resolved by one init pass.
 *
 * Everything is gated on `whenIntroReady`. Above-the-fold triggers otherwise
 * fire on the first ScrollTrigger refresh — which happens while the preloader
 * still covers the screen — and the visitor never sees them.
 */

const CLIP_STATES = {
  "clip-down": { hidden: "inset(0% 0% 100% 0%)", visible: "inset(0% 0% 0% 0%)" },
  "clip-left": { hidden: "inset(0% 100% 0% 0%)", visible: "inset(0% 0% 0% 0%)" },
  "clip-right": { hidden: "inset(0% 0% 0% 100%)", visible: "inset(0% 0% 0% 0%)" },
  "clip-top": { hidden: "inset(100% 0% 0% 0%)", visible: "inset(0% 0% 0% 0%)" },
} as const;

type ClipKind = keyof typeof CLIP_STATES;

export default function RevealEngine() {
  const pathname = usePathname();
  const [armed, setArmed] = useState(false);

  // Re-close the gate on navigation so a route change never animates the new
  // page's hero before its markup has settled.
  useEffect(() => {
    setArmed(false);
    return whenIntroReady(() => setArmed(true));
  }, [pathname]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        ScrollTrigger.getAll().forEach((t) => t.kill());
        cleanupInk();
        gsap.set("[data-reveal]", { clearProps: "all", opacity: 1, visibility: "visible" });
        return;
      }
      if (!armed) return;

      const light = lightFx();
      const splits: SplitText[] = [];
      const inkLines: HTMLElement[] = [];

      const readDelay = (el: HTMLElement) =>
        el.dataset.delay ? parseFloat(el.dataset.delay) : MOTION.delayReveal;

      // Marks an element as done. The CSS hidden state is keyed on
      // `[data-reveal]` alone, so clearing GSAP's inline styles would drop the
      // element straight back into it — `data-revealed` is what releases it.
      const settle = (el: HTMLElement) => {
        el.setAttribute("data-revealed", "");
        // Safe to drop now that `[data-revealed]` holds the visible state: a
        // lingering `filter` or `will-change` keeps the element on its own
        // compositing layer for the rest of the session.
        gsap.set(el, { clearProps: "filter,willChange" });
      };

      // ---- 1. Ink reveal — the one text treatment -----------------------
      gsap.utils.toArray<HTMLElement>('[data-reveal="text"]').forEach((el) => {
        const split = new SplitText(el, { type: "lines", linesClass: "split-line" });
        splits.push(split);

        const lines = split.lines as HTMLElement[];

        // The line boxes only exist for the reveal. Left in place they freeze
        // the wrap the page had at load, so after a resize or zoom the copy
        // keeps breaking where the old width broke it. Back to plain text.
        const done = () => {
          const at = splits.indexOf(split);
          if (at < 0) return;
          splits.splice(at, 1);
          split.revert();
          settle(el);
        };

        // Phones, or no SVG filter support: a plain fade, so the copy is never
        // left invisible and no filtered layers pile up.
        const fallback = () => {
          gsap.set(el, { visibility: "visible", autoAlpha: 0 });
          gsap.to(el, {
            autoAlpha: 1,
            duration: MOTION.durL,
            ease: "Out",
            onComplete: done,
            scrollTrigger: { trigger: el, start: "top bottom", once: true },
          });
        };

        if (light) {
          fallback();
          return;
        }

        gsap.set(el, { visibility: "visible", autoAlpha: 0 });

        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          once: true,
          onEnter: () => {
            // Filters go on only when the line is about to play. Attaching them
            // all at load holds every line of the page on its own rasterised
            // layer before the visitor has scrolled to any of it.
            const handles = lines.map((line) => {
              inkLines.push(line);
              return attachInk(line, INK_SPREAD, INK_SOFTNESS);
            });

            if (handles.every((h) => h === null)) {
              gsap.to(el, {
                autoAlpha: 1,
                duration: MOTION.durL,
                ease: "Out",
                onComplete: done,
              });
              return;
            }

            gsap.set(el, { autoAlpha: 1 });
            const tl = gsap.timeline({
              delay: readDelay(el),
              onComplete: () => {
                lines.forEach(detachInk);
                done();
              },
            });

            handles.forEach((handle, i) => {
              if (!handle) return;
              const at = i * MOTION.stagger;
              // Displacement and blur resolve together but not at the same
              // rate: the smear collapses a little ahead of the softness, so
              // the line firms up before it fully sharpens.
              tl.to(
                handle.displacement,
                { attr: { scale: 0 }, duration: MOTION.durL, ease: "Out" },
                at
              ).to(
                handle.blur,
                { attr: { stdDeviation: 0 }, duration: MOTION.durL * 1.15, ease: "Out" },
                at
              );
            });
          },
        });
      });

      // ---- 2. Clip wipes, four directions --------------------------------
      (Object.keys(CLIP_STATES) as ClipKind[]).forEach((kind) => {
        gsap.utils.toArray<HTMLElement>(`[data-reveal="${kind}"]`).forEach((el) => {
          const state = CLIP_STATES[kind];
          gsap.set(el, { clipPath: state.hidden, visibility: "visible" });
          gsap.to(el, {
            clipPath: state.visible,
            duration: MOTION.durL,
            delay: readDelay(el),
            ease: "Out",
            onComplete: () => settle(el),
            scrollTrigger: { trigger: el, start: "top bottom", once: true },
          });
        });
      });

      // ---- 3. Generic reveals --------------------------------------------
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const kind = el.dataset.reveal || "up";
        if (kind === "text" || kind in CLIP_STATES) return;

        const isStagger = el.hasAttribute("data-stagger");
        const targets = isStagger ? Array.from(el.children) : el;
        const delay = parseFloat(el.dataset.delay || "0");

        // fromTo, never from: the hidden state lives in CSS (so no-JS users and
        // slow first paints never flash), and `from` would read that CSS value
        // as the *end* state and animate 0 → 0. Explicit end values fix that.
        const fromVars: gsap.TweenVars = {};
        const toVars: gsap.TweenVars = {
          duration: 1.1,
          ease: "swi",
          delay,
          onComplete: () => settle(el),
        };

        if (kind === "fade") {
          Object.assign(fromVars, { opacity: 0 });
          Object.assign(toVars, { opacity: 1 });
        }
        if (kind === "up") {
          Object.assign(fromVars, { opacity: 0, y: 40 });
          Object.assign(toVars, { opacity: 1, y: 0 });
        }
        // The reference's workhorse block reveal: copy resolves out of a blur
        // instead of sliding, which is what keeps its page from feeling like a
        // list of things flying in from the bottom.
        if (kind === "div") {
          // No blur on phones: a 20px blur on a whole block is a large filtered
          // layer, and a page of them is what takes iOS Safari down.
          Object.assign(fromVars, light ? { opacity: 0, y: 24 } : { opacity: 0, y: 24, filter: "blur(20px)" });
          Object.assign(toVars, {
            opacity: 1,
            y: 0,
            ...(light ? {} : { filter: "blur(0px)" }),
            duration: MOTION.durL,
            ease: "Out",
          });
        }
        if (kind === "clip") {
          Object.assign(fromVars, { clipPath: "inset(0 0 100% 0)" });
          Object.assign(toVars, { clipPath: "inset(0 0 0% 0)" });
        }
        if (kind === "scale") {
          Object.assign(fromVars, { opacity: 0, scale: 1.08 });
          Object.assign(toVars, { opacity: 1, scale: 1 });
        }

        gsap.fromTo(targets, fromVars, {
          ...toVars,
          stagger: isStagger ? 0.08 : 0,
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      // ---- 4. Scrub parallax ---------------------------------------------
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const strength = parseFloat(el.dataset.parallax || "0.15");
        gsap.to(el, {
          yPercent: -strength * 100,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement || el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // ---- 5. Scroll-velocity skew (the "weight" trick) -------------------
      const skewTargets = gsap.utils.toArray<HTMLElement>("[data-skew]");
      if (skewTargets.length) {
        const setters = skewTargets.map((el) => gsap.quickSetter(el, "skewY", "deg"));
        const clamp = gsap.utils.clamp(-6, 6);
        ScrollTrigger.create({
          onUpdate: (self) => {
            const skew = clamp(self.getVelocity() / -320);
            setters.forEach((set) => set(skew));
          },
        });
      }

      ScrollTrigger.refresh();

      return () => {
        inkLines.forEach(detachInk);
        splits.forEach((s) => s.revert());
        document
          .querySelectorAll("[data-revealed]")
          .forEach((el) => el.removeAttribute("data-revealed"));
      };
    },
    { dependencies: [pathname, armed], revertOnUpdate: true }
  );

  return null;
}
