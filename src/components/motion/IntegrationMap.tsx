"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import swiMark from "@/assets/brand/swi-mark.png";

export type IntegrationBranch = {
  key: string;
  title: string;
  badge: string;
  body: string;
  items: string[];
  note: string;
};

/** Below this width the map stacks and a CSS spine replaces the curves. */
const STACKED_BELOW = 1024;

/**
 * A mind map: the SIMRS in the middle, one card per integration around it,
 * joined by curved connectors.
 *
 * The connectors are measured, not hand-placed. The cards sit in an ordinary
 * CSS grid, and after layout each connector is drawn from the hub's centre to
 * the card's nearest edge (the hub sits above the lines and hides their
 * start). So the grid can reflow freely and the lines follow it.
 *
 * The map runs its own entrance rather than using `data-reveal`: the reveal
 * engine moves elements while it animates them, and a connector measured
 * mid-move would point at where the card *was*. Fading opacity only keeps
 * every box where the lines were drawn to.
 */
export default function IntegrationMap({
  center,
  branches,
}: {
  center: { title: string; sub: string };
  branches: IntegrationBranch[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = root.current;
    const canvas = svg.current;
    if (!el || !canvas) return;

    const hub = el.querySelector<HTMLElement>("[data-map-hub]");
    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-map-card]"));
    if (!hub) return;

    const animate = !prefersReducedMotion();
    let entered = !animate;
    const NS = "http://www.w3.org/2000/svg";

    const draw = () => {
      const box = el.getBoundingClientRect();
      canvas.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      canvas.replaceChildren();
      if (box.width < STACKED_BELOW) return;

      const h = hub.getBoundingClientRect();
      const hx = h.left - box.left + h.width / 2;
      const hy = h.top - box.top + h.height / 2;

      cards.forEach((card) => {
        const c = card.getBoundingClientRect();
        const left = c.left - box.left;
        const top = c.top - box.top;
        let ex: number, ey: number, d: string;

        // Beside the hub: join at the facing side edge, level with the title.
        // Underneath it: join at the top edge.
        if (c.right < h.left || c.left > h.right) {
          const toRight = c.left > h.right;
          ex = toRight ? left : left + c.width;
          ey = top + Math.min(44, c.height / 2);
          const mx = hx + (ex - hx) * 0.55;
          d = `M${hx},${hy} C${mx},${hy} ${mx},${ey} ${ex},${ey}`;
        } else {
          ex = left + c.width / 2;
          ey = top;
          const my = hy + (ey - hy) * 0.55;
          d = `M${hx},${hy} C${hx},${my} ${ex},${my} ${ex},${ey}`;
        }

        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("class", "imap__line");
        canvas.appendChild(path);

        const dot = document.createElementNS(NS, "circle");
        dot.setAttribute("cx", String(ex));
        dot.setAttribute("cy", String(ey));
        dot.setAttribute("r", "5");
        dot.setAttribute("class", "imap__dot");
        canvas.appendChild(dot);
      });

      // Before the entrance has played, new lines start undrawn.
      if (!entered) {
        canvas.querySelectorAll<SVGPathElement>(".imap__line").forEach((line) => {
          const len = line.getTotalLength();
          gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.set(canvas.querySelectorAll(".imap__dot"), { opacity: 0 });
      }
    };

    // Fonts and images settle after first paint; redraw whenever the box changes.
    const ro = new ResizeObserver(() => draw());
    ro.observe(el);
    draw();

    let trigger: ScrollTrigger | undefined;
    if (animate) {
      gsap.set([hub, ...cards], { opacity: 0 });
      trigger = ScrollTrigger.create({
        trigger: el,
        start: "top 72%",
        once: true,
        onEnter: () => {
          entered = true;
          const tl = gsap.timeline();
          tl.to(hub, { opacity: 1, duration: 0.6, ease: "swi" })
            .to(canvas.querySelectorAll(".imap__line"), {
              strokeDashoffset: 0, duration: 1.2, ease: "swi", stagger: 0.1,
            }, 0.2)
            .to(canvas.querySelectorAll(".imap__dot"), { opacity: 1, duration: 0.3, stagger: 0.1 }, 0.9)
            .to(cards, { opacity: 1, duration: 0.7, ease: "swi", stagger: 0.1 }, 0.6);
        },
      });
    }

    return () => {
      ro.disconnect();
      trigger?.kill();
      gsap.set([hub, ...cards], { clearProps: "opacity" });
    };
  }, [branches.length]);

  return (
    <div ref={root} className="imap">
      <svg ref={svg} className="imap__svg" aria-hidden />

      <div className="imap__hub-cell">
        <div data-map-hub className="imap__hub">
          <Image src={swiMark} alt="" className="imap__hub-mark" sizes="48px" />
          <span className="imap__hub-title">{center.title}</span>
          <span className="t-meta imap__hub-sub">{center.sub}</span>
        </div>
      </div>

      {branches.map((b) => (
        <article key={b.key} data-map-card className={`imap__card imap__card--${b.key}`}>
          <header className="imap__head">
            <h3 className="t-h3 imap__title">{b.title}</h3>
            <span className="t-meta imap__badge">{b.badge}</span>
          </header>
          <p className="imap__body">{b.body}</p>
          <ul className="imap__chips">
            {b.items.map((item) => (
              <li key={item} className="imap__chip">
                {item}
              </li>
            ))}
          </ul>
          {b.note ? <p className="imap__note">{b.note}</p> : null}
        </article>
      ))}
    </div>
  );
}
