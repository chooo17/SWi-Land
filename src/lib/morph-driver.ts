"use client";

import { gsap } from "./gsap";

/**
 * One scroll spring, shared by every section divider on the page.
 *
 * The Framer original mounts a scroll listener, a rAF loop and a spring per
 * instance. Six dividers would mean six listeners all computing the same
 * number from the same `window.scrollY`. Scroll velocity is a property of the
 * page, not of any one divider, so it is computed once here and every divider
 * reads the result — and they all flex together, which is what makes the page
 * read as one surface rather than six independent bands.
 */

type Listener = (amount: number) => void;

// Cinematic preset from the original.
const STIFFNESS = 95;
const DAMPING = 24;
const MASS = 1;
const SENSITIVITY = 1.1;
const SMOOTHING = 0.18;
const OVERSHOOT = 0.1;
const SETTLE_DELAY = 70;
const RETURN_DELAY = 55;

let listeners: Listener[] = [];
let started = false;

let impulse = 0;
let value = 0;
let velocity = 0;
let smoothedVelocity = 0;
let previousScroll = 0;
let lastDirection = 1;
let settleTimer: ReturnType<typeof setTimeout> | undefined;
let returnTimer: ReturnType<typeof setTimeout> | undefined;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

function clearTimers() {
  if (settleTimer) clearTimeout(settleTimer);
  if (returnTimer) clearTimeout(returnTimer);
  settleTimer = undefined;
  returnTimer = undefined;
}

function scheduleSettle() {
  clearTimers();
  settleTimer = setTimeout(() => {
    // A kick back the other way before flattening. Without it the curve just
    // decays to zero and the divider reads as elastic rather than weighted.
    impulse = -lastDirection * OVERSHOOT;
    returnTimer = setTimeout(() => {
      impulse = 0;
    }, RETURN_DELAY);
  }, SETTLE_DELAY);
}

function onScroll() {
  const current = window.scrollY;
  const delta = current - previousScroll;
  previousScroll = current;
  if (delta === 0) return;

  lastDirection = Math.sign(delta) || 1;
  const raw = (delta / 42) * SENSITIVITY;
  smoothedVelocity = mix(smoothedVelocity, raw, SMOOTHING);
  impulse = clamp(smoothedVelocity, -1, 1);
  scheduleSettle();
}

function tick() {
  // Semi-implicit Euler on the same stiffness/damping/mass the original hands
  // to framer-motion's spring, so the curve carries identical weight.
  const dt = Math.min(gsap.ticker.deltaRatio(60) / 60, 1 / 20);
  const force = -STIFFNESS * (value - impulse) - DAMPING * velocity;
  velocity += (force / MASS) * dt;
  value += velocity * dt;

  const amount = clamp(value, -1.2, 1.2);
  for (const fn of listeners) fn(amount);
}

export function subscribeMorph(fn: Listener): () => void {
  listeners.push(fn);

  if (!started) {
    started = true;
    previousScroll = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
    gsap.ticker.add(tick);
  }

  return () => {
    listeners = listeners.filter((l) => l !== fn);
    if (listeners.length === 0 && started) {
      started = false;
      window.removeEventListener("scroll", onScroll);
      gsap.ticker.remove(tick);
      clearTimers();
      impulse = 0;
      value = 0;
      velocity = 0;
      smoothedVelocity = 0;
    }
  };
}
