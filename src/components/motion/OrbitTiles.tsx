"use client";

import { useRef } from "react";
import { Observer } from "gsap/Observer";
import { useGSAP, gsap, prefersReducedMotion } from "@/lib/gsap";

// Registered here, not in the shared setup: this is the only component that
// uses Observer, and it appears on one page.
gsap.registerPlugin(Observer);

/**
 * Tiles carried around an ellipse, nearest-to-front.
 *
 * Each tile's angle is `(index - progress) / count * 2π`. Depth is faked from
 * `cos(angle)`: the tile at the front gets full scale, opacity and z-index and
 * no blur, and everything behind it falls off along a 1.3 power curve — steep
 * enough that only one tile ever reads as "the" front one.
 *
 * `progress` is a single float, so drag, wheel and the idle drift all write to
 * the same place and can never disagree about where the ring is.
 */

const RADIUS_X = 1.15; // in tile widths
const RADIUS_Y = 0.32;
const MIN_SCALE = 0.55;
const MIN_OPACITY = 0.25;
const MAX_BLUR = 0.09; // in tile widths
const MIN_BRIGHTNESS = 0.7;
const DRIFT = 0.06; // ring-fractions per second

export default function OrbitTiles({
  items,
  className = "",
}: {
  items: Array<{ title: string; meta?: string }>;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      const tiles = gsap.utils.toArray<HTMLElement>("[data-orbit-item]", el);
      if (!tiles.length) return;

      if (prefersReducedMotion()) {
        // No orbit without motion: fall back to a plain grid of the same tiles.
        gsap.set(tiles, { clearProps: "all" });
        el.dataset.static = "true";
        return;
      }

      const count = tiles.length;
      const state = { progress: 0 };
      let active = -1;

      const draw = () => {
        const width = tiles[0].offsetWidth || 1;
        const rx = width * RADIUS_X;
        const ry = width * RADIUS_Y;
        const maxBlur = width * MAX_BLUR;

        let best = 0;
        let bestDepth = -Infinity;

        tiles.forEach((tile, i) => {
          const angle = ((i - state.progress) / count) * Math.PI * 2;
          // 0 at the back, 1 at the front.
          const depth = Math.pow((Math.cos(angle) + 1) / 2, 1.3);

          if (depth > bestDepth) {
            bestDepth = depth;
            best = i;
          }

          gsap.set(tile, {
            // Centring lives here rather than in a Tailwind translate class:
            // GSAP owns `transform` on these nodes and would drop it.
            xPercent: -50,
            yPercent: -50,
            x: Math.sin(angle) * rx,
            y: Math.cos(angle) * ry,
            scale: gsap.utils.interpolate(MIN_SCALE, 1, depth),
            opacity: gsap.utils.interpolate(MIN_OPACITY, 1, depth),
            filter: `blur(${gsap.utils.interpolate(maxBlur, 0, depth).toFixed(2)}px) brightness(${gsap.utils
              .interpolate(MIN_BRIGHTNESS, 1, depth)
              .toFixed(3)})`,
            zIndex: Math.round(depth * 1000),
          });
        });

        if (best !== active) {
          active = best;
          tiles.forEach((tile, i) =>
            tile.setAttribute("data-orbit-status", i === active ? "active" : "idle")
          );
        }
      };

      draw();

      // Idle drift, so the ring is alive before anyone touches it.
      const ticker = () => {
        state.progress += DRIFT * (gsap.ticker.deltaRatio(60) / 60);
        draw();
      };
      gsap.ticker.add(ticker);

      // One Observer covers wheel, touch and pointer drag. Dragging pauses the
      // drift by simply outrunning it — no mode flag to get stuck in.
      const observer = Observer.create({
        target: el,
        type: "wheel,touch,pointer",
        onPress: () => gsap.ticker.remove(ticker),
        onRelease: () => gsap.ticker.add(ticker),
        onChangeX: (self) => {
          const width = tiles[0].offsetWidth || 1;
          state.progress -= (self.deltaX / (width * RADIUS_X)) * 0.5;
          draw();
        },
        tolerance: 4,
        preventDefault: false,
      });

      return () => {
        gsap.ticker.remove(ticker);
        observer.kill();
      };
    },
    { scope: root, dependencies: [items.length] }
  );

  return (
    <div
      ref={root}
      className={`orbit relative h-[clamp(18rem,34vw,30rem)] w-full touch-pan-y select-none ${className}`}
    >
      {items.map((item) => (
        <div
          key={item.title}
          data-orbit-item
          data-orbit-status="idle"
          className="orbit__tile absolute top-1/2 left-1/2 w-[clamp(9rem,17vw,15rem)]"
        >
          <div className="aspect-[3/4] w-full bg-[var(--surface)] p-5 ring-1 ring-[var(--hairline)]">
            <p className="t-meta opacity-50">{item.meta}</p>
            <p className="t-h3 mt-3 leading-tight">{item.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
