"use client";

/**
 * Phones and tablets get the light version of the motion layer.
 *
 * The ink reveal and the blur reveals put a filtered, rasterised layer on every
 * line they touch. Desktop GPUs shrug that off; iOS Safari at 3x density runs
 * out of memory, kills the page and reloads it until it gives up with an error.
 * So on touch devices the same reveals run as plain fades and rises.
 */
export const lightFx = () => {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent;
  const iOS =
    /iPad|iPhone|iPod/.test(ua) ||
    // iPadOS reports itself as a Mac; the touch points give it away.
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return (
    iOS ||
    window.matchMedia("(hover: none), (pointer: coarse), (max-width: 991px)").matches
  );
};
