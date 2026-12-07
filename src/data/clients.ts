import type { StaticImageData } from "next/image";
import rsSukmaWijaya from "@/assets/clients/rs-sukma-wijaya.webp";
import rsudMohammadZyn from "@/assets/clients/rsud-mohammad-zyn.webp";
import rsQonaah from "@/assets/clients/rs-qonaah.webp";
import rlsMedica from "@/assets/clients/rls-medica-runat.webp";
import ameera from "@/assets/clients/ameera.webp";

/**
 * Partners running systems we built (see the portfolio). The hospital marks
 * come from each one's own app, cropped to the symbol; RLS Medica and Ameera
 * supplied theirs. `kind` keys into `t.clients.kinds`.
 */
export type PartnerKind = "hospital" | "regional" | "clinic" | "cafe";

export const CLIENTS: {
  name: string;
  logo: StaticImageData;
  kind: PartnerKind;
  /** Wide lockups (mark + wordmark on their own ground) get more width. */
  wide?: boolean;
}[] = [
  { name: "RS Sukma Wijaya", logo: rsSukmaWijaya, kind: "hospital" },
  { name: "RS Qonaah", logo: rsQonaah, kind: "hospital" },
  { name: "RSUD dr. Mohammad Zyn", logo: rsudMohammadZyn, kind: "regional" },
  { name: "RLS Medica", logo: rlsMedica, kind: "clinic", wide: true },
  { name: "Ameera", logo: ameera, kind: "cafe" },
];
