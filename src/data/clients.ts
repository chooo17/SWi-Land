import type { StaticImageData } from "next/image";
import rsSukmaWijaya from "@/assets/clients/rs-sukma-wijaya.webp";
import rsudMohammadZyn from "@/assets/clients/rsud-mohammad-zyn.webp";
import rsQonaah from "@/assets/clients/rs-qonaah.webp";

/**
 * Organisations running systems we built (see the portfolio). The marks are
 * taken from each client's own app and cropped to the symbol, since the name
 * is set beside it; a client with no published mark shows its name alone.
 */
export const CLIENTS: { name: string; logo?: StaticImageData }[] = [
  { name: "RS Sukma Wijaya", logo: rsSukmaWijaya },
  { name: "RSUD dr. Mohammad Zyn", logo: rsudMohammadZyn },
  { name: "RS Qonaah", logo: rsQonaah },
  { name: "RLS Medica" },
  { name: "Ameera" },
];
