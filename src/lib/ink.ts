"use client";

/**
 * The house text reveal: ink dispersing in water.
 *
 * Each split line gets its own SVG filter chain:
 *
 *   feTurbulence      a static fractal-noise field
 *   feDisplacementMap pushes the glyphs along that field — `scale` is what
 *                     animates, from a heavy smear down to nothing
 *   feGaussianBlur    softens the smear so it reads as diffusion, not tearing
 *   feColorMatrix     slams the alpha channel, which re-hardens the wisps into
 *                     a single body of ink instead of a grey haze
 *
 * Only `scale` and `stdDeviation` animate. `baseFrequency` is left alone on
 * purpose: animating it forces the browser to regenerate the whole noise field
 * every frame, which is by far the most expensive part of the chain.
 *
 * Filters are torn down on completion. `filter: url(...)` keeps the line on a
 * rasterised layer for as long as it is set, and even at scale 0 the colour
 * matrix still thickens the antialiasing — once the reveal is done the line
 * should be plain text again.
 */

import { lightFx } from "./device";

const DEFS_ID = "swi-ink-defs";
const FILTER_ATTR = "data-ink-filter";

/**
 * How far the noise field pushes the glyphs at the start, and how much blur
 * softens that smear. Tuned together: spread without softness reads as tearing.
 *
 * They live here rather than with one caller so every ink reveal on the site is
 * the same ink, not two things that merely look alike.
 */
export const INK_SPREAD = 64;
export const INK_SOFTNESS = 7;

let seq = 0;

export type InkHandles = {
  displacement: SVGElement;
  blur: SVGElement;
};

function defs(): SVGSVGElement {
  const existing = document.getElementById(DEFS_ID);
  if (existing) return existing as unknown as SVGSVGElement;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("id", DEFS_ID);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  Object.assign(svg.style, {
    position: "absolute",
    width: "0",
    height: "0",
    overflow: "hidden",
    pointerEvents: "none",
  });
  document.body.appendChild(svg);
  return svg;
}

/**
 * Attaches an ink filter to `line` and returns the two nodes to animate, or
 * null when the browser cannot do SVG filters or the device should not run
 * them (see `lightFx`). Callers fall back to a plain fade on null.
 */
export function attachInk(
  line: HTMLElement,
  spread: number,
  softness: number
): InkHandles | null {
  detachInk(line);
  if (lightFx()) return null;

  const id = `swi-ink-${(seq += 1)}`;
  const filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
  filter.setAttribute("id", id);
  // The default filter region clips a heavy displacement, which shows up as a
  // hard rectangular edge exactly where the ink should be at its wispiest.
  filter.setAttribute("x", "-35%");
  filter.setAttribute("y", "-80%");
  filter.setAttribute("width", "170%");
  filter.setAttribute("height", "260%");
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.innerHTML =
    // Anisotropic on purpose: a lower vertical frequency makes the ink bleed
    // upward in long tendrils rather than fraying evenly in all directions.
    `<feTurbulence type="fractalNoise" baseFrequency="0.018 0.009" numOctaves="2" ` +
    `seed="${Math.floor(Math.random() * 100)}" result="noise"></feTurbulence>` +
    `<feDisplacementMap in="SourceGraphic" in2="noise" scale="${spread}" ` +
    `xChannelSelector="R" yChannelSelector="G" result="spread"></feDisplacementMap>` +
    `<feGaussianBlur in="spread" stdDeviation="${softness}" result="soft"></feGaussianBlur>` +
    `<feColorMatrix in="soft" mode="matrix" ` +
    `values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6"></feColorMatrix>`;

  defs().appendChild(filter);

  // Deliberately not setting `display` here. A filter needs a block-level box,
  // but forcing one flattens a target that lays its own children out — the
  // service rows are grids, and `display: block` collapses them into a single
  // column. Split lines get their block from `.split-line` instead.
  line.style.filter = `url(#${id})`;
  line.setAttribute(FILTER_ATTR, id);

  const displacement = filter.querySelector("feDisplacementMap");
  const blur = filter.querySelector("feGaussianBlur");
  if (!displacement || !blur) return null;

  return { displacement, blur };
}

/** Removes the filter and its node, leaving plain text behind. */
export function detachInk(line: HTMLElement): void {
  const id = line.getAttribute(FILTER_ATTR);
  if (!id) return;
  document.getElementById(id)?.remove();
  line.style.filter = "";
  line.removeAttribute(FILTER_ATTR);
}

/** Safety net for route changes: drops every filter still hanging around. */
export function cleanupInk(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>(`[${FILTER_ATTR}]`).forEach(detachInk);
}
