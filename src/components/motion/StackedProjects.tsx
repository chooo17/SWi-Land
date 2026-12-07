"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image, { type StaticImageData } from "next/image";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import type { Locale } from "@/i18n/config";

/**
 * Projects dealt as a stack, ported from the Framer `StackedProjectScroller`.
 *
 * The section is tall; a stage inside it is `sticky` and holds the viewport
 * while you scroll past. Scroll progress maps to a continuous `phase`, and at
 * any moment exactly three states exist:
 *
 * - the **base** card, easing back and shrinking into the stack
 * - the **incoming** card, rising 800px from below and passing *over* the base
 * - **passed** cards, parked behind at a fixed gap, permanently
 *
 * The transition is one-way by design: a card that has been read never rises
 * back to the front, so scrolling back up reveals the stack rather than
 * replaying it.
 *
 * Two departures from the original:
 *
 * - **ScrollTrigger drives progress, not a raw scroll listener.** This page
 *   runs Lenis, so `window.scrollY` and the painted position are not the same
 *   number mid-frame; ScrollTrigger is already fed by Lenis and stays in step.
 * - **Transforms are written straight to the DOM.** The original calls
 *   `setState` on every scroll frame, re-rendering every card ~60 times a
 *   second to change two numbers each.
 */

const ENTER_DISTANCE = 800;
const TAB_STACK_GAP = 39;
const DEPTH_SCALE = 0.025;
/** Tabs shown behind the front card. The stage leaves 3 × TAB_STACK_GAP of
    headroom; deeper than that and a long list climbs out of the viewport. */
const MAX_STACK_DEPTH = 3;
/** Viewport heights of scroll per card after the first. */
const SCROLL_PER_CARD = 90;

export type StackedItem = {
  name: string;
  year: string;
  category: string;
  /** One or two sentences on what the system does. */
  description?: string;
  /** An imported shot, so its real proportions are known. Without one the
      card shows the hatch stand-in. */
  image?: StaticImageData;
  /** Falls back to the project name, which is a poor description of a shot. */
  imageAlt?: string;
};

/** Brand-only rotation. Every pairing keeps large text above 3:1 on its card. */
const SKINS = [
  { card: "var(--color-cream-deep)", ink: "var(--color-brand-blue)" },
  { card: "var(--color-blue-100)", ink: "var(--color-brand-blue)" },
  { card: "var(--color-brand-blue)", ink: "var(--color-brand-cream)" },
  { card: "var(--color-orange-soft)", ink: "var(--color-brand-blue)" },
];

export default function StackedProjects({
  items,
  locale,
}: {
  items: StackedItem[];
  locale: Locale;
}) {
  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = section.current;
    const stageEl = stage.current;
    if (!root || !stageEl || items.length < 2) return;

    const cards = Array.from(stageEl.querySelectorAll<HTMLElement>("[data-stack-card]"));
    if (!cards.length) return;

    if (prefersReducedMotion()) {
      // No stack without motion: the cards simply sit in a column.
      root.dataset.static = "true";
      cards.forEach((card) => {
        gsap.set(card, { clearProps: "all" });
      });
      return;
    }

    const count = cards.length;
    const setters = cards.map((card) => ({
      card,
      y: gsap.quickSetter(card, "y", "px"),
      // scaleX/scaleY rather than the `scale` shorthand: GSAP cannot reset the
      // shorthand when this effect reverts and warns on every card.
      scaleX: gsap.quickSetter(card, "scaleX"),
      scaleY: gsap.quickSetter(card, "scaleY"),
      opacity: gsap.quickSetter(card, "opacity"),
    }));

    const draw = (progress: number) => {
      const phase = progress * (count - 1);
      const baseIndex = Math.min(Math.floor(phase), count - 1);
      const t = baseIndex < count - 1 ? gsap.utils.clamp(0, 1, phase - baseIndex) : 0;

      // The frontmost card, rounded: below the halfway point of a transition
      // that is still the base card, past it the incoming one. Keying "active"
      // off `isBase` alone leaves the second half of every transition with no
      // active card at all, and the call-to-action blinks out.
      const activeIndex = gsap.utils.clamp(0, count - 1, Math.round(phase));

      setters.forEach(({ card, y, scaleX, scaleY, opacity }, index) => {
        const passed = index < baseIndex;
        const isBase = index === baseIndex;
        const isIncoming = index === baseIndex + 1 && baseIndex < count - 1;

        let offset: number;
        let depth: number;
        let zIndex: number;

        if (passed) {
          const behind = Math.min(baseIndex - index, MAX_STACK_DEPTH);
          offset = -behind * TAB_STACK_GAP;
          depth = behind;
          zIndex = 800 - Math.min(baseIndex - index, 50);
        } else if (isBase) {
          offset = -t * TAB_STACK_GAP;
          depth = t;
          zIndex = 900;
        } else if (isIncoming) {
          offset = (1 - t) * ENTER_DISTANCE;
          depth = 0;
          // Above the base card, so it reads as passing in front on its way up.
          zIndex = 1000;
        } else {
          offset = ENTER_DISTANCE;
          depth = 0;
          zIndex = 700 - Math.min(index - baseIndex, 50);
        }

        y(offset);
        const s = passed || isBase ? 1 - depth * DEPTH_SCALE : 0.985;
        scaleX(s);
        scaleY(s);
        opacity(index > baseIndex + 1 ? 0 : 1);
        card.style.zIndex = String(zIndex);

        const isActive = index === activeIndex;
        card.toggleAttribute("data-active", isActive);
        if (isActive) card.setAttribute("aria-current", "true");
        else card.removeAttribute("aria-current");
      });
    };

    draw(0);

    const trigger = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => draw(self.progress),
      invalidateOnRefresh: true,
    });

    return () => {
      trigger.kill();
      delete root.dataset.static;
    };
  }, [items.length]);

  return (
    <div
      ref={section}
      className="stack"
      // The first card is already on screen; every card after it earns its own
      // slice of scroll.
      style={{ height: `calc(100svh + ${(items.length - 1) * SCROLL_PER_CARD}svh)` }}
    >
      <div className="stack__sticky">
        <div ref={stage} className="stack__stage">
          {items.map((item, i) => {
            const skin = SKINS[i % SKINS.length];
            return (
              <article
                key={item.name}
                data-stack-card
                className="stack__card"
                style={{ background: skin.card, color: skin.ink }}
              >
                <div className="stack__body">
                  <p className="t-meta stack__meta">
                    <span>{item.year}</span>
                    <span aria-hidden>·</span>
                    <span>{item.category}</span>
                  </p>

                  <h3 className="t-h2 stack__title">{item.name}</h3>

                  {item.description ? (
                    <p className="stack__desc">{item.description}</p>
                  ) : null}

                  <Link
                    href={`/${locale}/portofolio`}
                    className="t-meta stack__link"
                    tabIndex={-1}
                  >
                    {locale === "id" ? "Lihat proyek" : "View project"}
                  </Link>
                </div>

                <div className="stack__media" data-shot={item.image ? "" : undefined}>
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.imageAlt ?? item.name}
                      fill
                      sizes="(max-width: 767px) 92vw, 45vw"
                      placeholder="blur"
                      className="stack__shot"
                    />
                  ) : (
                    <div className="stack__hatch" aria-hidden />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
