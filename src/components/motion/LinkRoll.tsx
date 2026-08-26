"use client";

import { useRef } from "react";
import { useGSAP, gsap, SplitText, MOTION, prefersReducedMotion } from "@/lib/gsap";

/**
 * The reference site's link hover: the label rolls out of the top while a
 * duplicate ("shadow") rolls in from the bottom, character by character.
 *
 * Two copies rather than one is what makes it read as a mechanical flap
 * instead of a fade — there is never a moment with no text in the slot.
 *
 * Desktop pointers only. On touch there is no hover state to speak of, and
 * splitting text there costs layout work for nothing.
 */
export default function LinkRoll({
  children,
  className = "",
  as: Tag = "span",
}: {
  children: string;
  className?: string;
  as?: "span" | "div";
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 992px) and (hover: hover)", () => {
        const label = el.querySelector<HTMLElement>('[data-link="label"]');
        const shadow = el.querySelector<HTMLElement>('[data-link="shadow"]');
        if (!label || !shadow) return;

        const splits = [label, shadow].map(
          (target) =>
            new SplitText(target, {
              type: "lines,words,chars",
              tag: "span",
              linesClass: "split-line",
            })
        );

        // clip, not hidden: `overflow: hidden` on an inline-level wrapper also
        // clips the character's side bearings and makes wide glyphs jitter.
        splits.forEach((split) => {
          (split.lines as HTMLElement[]).forEach((line) => {
            line.style.display = "block";
            line.style.overflow = "clip";
          });
          (split.words as HTMLElement[]).forEach((word) => {
            word.style.overflow = "clip";
          });
        });

        const [labelSplit, shadowSplit] = splits;
        gsap.set(shadow, { display: "block" });
        gsap.set(shadowSplit.chars, { yPercent: 100 });

        const tl = gsap.timeline({ paused: true });
        tl.to(
          labelSplit.chars,
          {
            yPercent: -100,
            duration: MOTION.durS,
            ease: "InOut",
            stagger: { amount: 0.075 },
          },
          0
        ).to(
          shadowSplit.chars,
          {
            yPercent: 0,
            duration: MOTION.durS,
            ease: "InOut",
            stagger: { amount: 0.075 },
          },
          0
        );

        // The trigger is whatever wraps the link — a whole card row should roll
        // its label, not just the twenty pixels of text itself.
        const trigger = el.closest<HTMLElement>("[data-link-trigger]") ?? el;
        const play = () => tl.play();
        const back = () => tl.reverse();

        trigger.addEventListener("pointerenter", play);
        trigger.addEventListener("pointerleave", back);

        return () => {
          trigger.removeEventListener("pointerenter", play);
          trigger.removeEventListener("pointerleave", back);
          tl.kill();
          splits.forEach((s) => s.revert());
        };
      });

      return () => mm.revert();
    },
    { dependencies: [children] }
  );

  return (
    <Tag
      ref={root as React.Ref<HTMLSpanElement & HTMLDivElement>}
      className={`link-roll ${className}`}
    >
      <span data-link="label" className="link-roll__layer">
        {children}
      </span>
      <span data-link="shadow" className="link-roll__layer link-roll__shadow" aria-hidden>
        {children}
      </span>
    </Tag>
  );
}
