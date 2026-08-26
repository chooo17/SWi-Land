"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

let registered = false;

if (!registered) {
  // Only what every page needs. Observer (orbit tiles) and MorphSVGPlugin
  // (footer mark) are registered on demand by the one component that uses
  // each, so they stay out of the chunk every page downloads.
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase);

  // Named eases keep the whole site moving with one personality.
  // "swi" is the house ease: heavy start, long glide out.
  if (!CustomEase.get("swi")) CustomEase.create("swi", "0.16,1,0.3,1");
  if (!CustomEase.get("swi-in")) CustomEase.create("swi-in", "0.7,0,0.84,0");
  if (!CustomEase.get("swi-inout")) CustomEase.create("swi-inout", "0.87,0,0.13,1");

  // The reference site's three eases, kept under its own names so any curve
  // ported from it lands identically. "Out" is the workhorse for reveals,
  // "InOut" for anything that leaves and comes back (link rolls, transitions).
  if (!CustomEase.get("Out")) CustomEase.create("Out", "0.25,1,0.5,1");
  if (!CustomEase.get("In")) CustomEase.create("In", "0.5,0,0.75,0");
  if (!CustomEase.get("InOut")) CustomEase.create("InOut", "0.76,0,0.24,1");

  gsap.defaults({ ease: "swi", duration: 1 });

  registered = true;
}

/**
 * Duration/stagger tokens lifted from the reference build so every ported
 * effect keeps its original rhythm. Change these and the whole site retimes
 * together, which is the point — individual tweens should not invent numbers.
 */
export const MOTION = {
  durXS: 0.2,
  durS: 0.4,
  durM: 0.8,
  durL: 1.2,
  stagger: 0.1,
  delayReveal: 0.2,
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
