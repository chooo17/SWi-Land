import Image from "next/image";
import type { Dictionary } from "@/i18n/get-dictionary";
import Marquee from "@/components/motion/Marquee";
import { CLIENTS } from "@/data/clients";

export default function Clients({ t }: { t: Dictionary }) {
  return (
    <section className="section-y relative z-10 bg-[var(--surface)]">
      <div className="shell">
        <p data-reveal="div" className="t-meta text-muted">{t.clients.label}</p>
      </div>

      {/* The marquee measures its own track, so the row can hold any mix of
          marks and plain names. */}
      <Marquee className="mt-8" speed={55}>
        {CLIENTS.map((client) => (
          <span
            key={client.name}
            className="mx-[clamp(1.5rem,3vw,3rem)] flex items-center gap-[clamp(0.75rem,1.2vw,1.25rem)] whitespace-nowrap"
          >
            {client.logo ? (
              <Image
                src={client.logo}
                alt=""
                aria-hidden
                className="h-[clamp(2.5rem,4.5vw,4rem)] w-auto"
                sizes="128px"
              />
            ) : null}
            <span className="t-h2 opacity-80">{client.name}</span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}
