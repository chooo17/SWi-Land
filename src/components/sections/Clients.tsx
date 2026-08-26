import type { Dictionary } from "@/i18n/get-dictionary";
import Marquee from "@/components/motion/Marquee";

const PLACEHOLDER = [
  "KLIEN SATU",
  "KLIEN DUA",
  "KLIEN TIGA",
  "KLIEN EMPAT",
  "KLIEN LIMA",
  "KLIEN ENAM",
];

export default function Clients({ t }: { t: Dictionary }) {
  return (
    <section className="section-y relative z-10 bg-[var(--surface)]">
      <div className="shell">
        <p data-reveal="div" className="t-meta text-muted">{t.clients.label}</p>
      </div>

      {/* Logo slot — replace each span with an <Image> when the client
          marks arrive. The marquee measures its track, so nothing else changes. */}
      <Marquee className="mt-8" speed={55}>
        {PLACEHOLDER.map((name, i) => (
          <span
            key={`${name}-${i}`}
            className="t-h2 mx-[clamp(1.5rem,3vw,3rem)] whitespace-nowrap opacity-25"
          >
            {name}
          </span>
        ))}
      </Marquee>
    </section>
  );
}
