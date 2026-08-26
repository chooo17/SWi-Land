import type { StaticImageData } from "next/image";
import smartHospitalDashboard from "@/assets/work/smart-hospital-dashboard.webp";

/**
 * Project screenshots, keyed by the `image` value in the dictionaries.
 *
 * These are imported rather than referenced by a `/public` path so the build
 * reads each file's real width and height. The card needs those: it sizes its
 * frame from the shot's own proportions instead of assuming every project ships
 * a wide desktop screenshot, so a portrait phone capture is framed as a
 * portrait and nothing is cropped to fit an assumption. The import also yields
 * a blur placeholder for free.
 *
 * To add a shot: drop the file in `src/assets/work/`, import it here, and put
 * its key in the dictionary's `image` field. A key with no entry falls back to
 * the hatch panel rather than breaking the card.
 */
export const WORK_SHOTS: Record<string, StaticImageData> = {
  "smart-hospital-dashboard": smartHospitalDashboard,
};
