import Image from "next/image";
import type { Dictionary } from "@/i18n/get-dictionary";
import { CLIENTS } from "@/data/clients";

/** Our partners: one card per organisation, its own mark on top. */
export default function Clients({ t }: { t: Dictionary }) {
  return (
    <section className="section-y relative z-10 bg-[var(--surface)]">
      <div className="shell">
        <p data-reveal="div" className="t-meta text-muted">{t.clients.label}</p>
        <h2 data-reveal="text" className="t-h1 mt-4 max-w-[22ch]">{t.clients.title}</h2>

        <ul data-reveal="up" data-stagger className="partners">
          {CLIENTS.map((client) => (
            <li key={client.name} className="partner">
              <div className="partner__logo">
                <Image
                  src={client.logo}
                  alt={`Logo ${client.name}`}
                  className={client.wide ? "partner__img partner__img--wide" : "partner__img"}
                  sizes="(min-width: 1024px) 220px, 45vw"
                />
              </div>
              <p className="partner__name">{client.name}</p>
              <p className="t-meta text-muted">{t.clients.kinds[client.kind]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
