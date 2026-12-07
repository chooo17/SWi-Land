import Image from "next/image";
import type { Dictionary } from "@/i18n/get-dictionary";
import Marquee from "@/components/motion/Marquee";
import swiLogo from "@/assets/brand/swi-logo.png";

/** Every name here is something our deployed systems actually run on. */
const STACK = [
  "Laravel", "CodeIgniter", "Filament", "React", "Next.js", "Tailwind CSS",
  "Bootstrap", "MySQL", "MariaDB", "Redis", "Docker", "Linux", "Apache",
  "Nginx", "REST API", "FHIR R4", "HL7", "DICOM",
];

const pad = (n: number) => String(n + 1).padStart(2, "0");

/** Logo, facts and the company's story. */
export function AboutStory({ t }: { t: Dictionary }) {
  const a = t.about;
  return (
    <section className="section-y-lg relative z-10 bg-[var(--surface)]">
      <div className="shell grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-5">
          <div data-reveal="div" className="about-logo">
            <Image
              src={swiLogo}
              alt="Logo PT Solution Web Infotech"
              className="h-auto w-[clamp(9rem,16vw,13rem)]"
              sizes="208px"
              priority
            />
          </div>

          <dl className="mt-10">
            {a.facts.map((f) => (
              <div key={f.label} data-reveal="div" className="hairline grid grid-cols-5 gap-4 py-4">
                <dt className="t-meta text-muted col-span-2">{f.label}</dt>
                <dd className="col-span-3 font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="col-span-12 md:col-span-6 md:col-start-7">
          <p data-reveal="text" className="t-h1 lowercase">
            {a.lead}
          </p>
          {a.story.map((p) => (
            <p key={p.slice(0, 24)} data-reveal="text" className="t-body text-muted-strong mt-8">
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Why everything we build runs in the browser. */
export function AboutPrinciples({ t }: { t: Dictionary }) {
  const a = t.about;
  return (
    <section className="section-y relative z-10 bg-[var(--bg)]">
      <div className="shell">
        <div className="grid-12 hairline items-baseline gap-y-4 pt-6">
          <p data-reveal="div" className="t-meta text-muted col-span-12 md:col-span-4">
            {a.principlesLabel}
          </p>
          <h2 data-reveal="text" className="t-h2 col-span-12 md:col-span-8">
            {a.principlesTitle}
          </h2>
        </div>

        <ul data-reveal="up" data-stagger className="about-principles">
          {a.principles.map((p, i) => (
            <li key={p.title} className="about-principle">
              <span className="about-principle__no">{pad(i)}</span>
              <h3 className="t-h3 mt-6">{p.title}</h3>
              <p className="about-principle__body">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The five steps, as a numbered timeline on the brand blue. */
export function AboutProcess({ t }: { t: Dictionary }) {
  const a = t.about;
  return (
    <section className="section-y relative z-10 bg-[var(--color-brand-blue)] text-[var(--color-brand-cream)]">
      <div className="shell">
        <p data-reveal="div" className="t-meta opacity-60">{a.processLabel}</p>
        <h2 data-reveal="text" className="t-h2 mt-4 max-w-[22ch]">
          {a.processTitle}
        </h2>

        <ol data-reveal="up" data-stagger className="about-process">
          {a.process.map((step, i) => (
            <li key={step.title} className="about-step">
              <span className="about-step__no">{pad(i)}</span>
              <h3 className="t-h3 mt-5">{step.title}</h3>
              <p className="about-step__body">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Sectors, then the technology underneath them. */
export function AboutSectors({ t }: { t: Dictionary }) {
  const a = t.about;
  return (
    <section className="section-y relative z-10 bg-[var(--surface)]">
      <div className="shell">
        <div className="grid-12 hairline items-baseline gap-y-4 pt-6">
          <p data-reveal="div" className="t-meta text-muted col-span-12 md:col-span-4">
            {a.sectorsLabel}
          </p>
          <h2 data-reveal="text" className="t-h2 col-span-12 md:col-span-8">
            {a.sectorsTitle}
          </h2>
        </div>

        <ul className="mt-[clamp(2rem,5svh,4rem)]">
          {a.sectors.map((s, i) => (
            <li key={s.title} data-reveal="div" className="about-sector hairline grid-12 items-baseline gap-y-2 py-[clamp(1.25rem,3.5svh,2.25rem)]">
              <span className="t-meta text-muted col-span-2 md:col-span-1">{pad(i)}</span>
              <h3 className="t-h2 about-sector__title col-span-10 md:col-span-5">{s.title}</h3>
              <p className="t-body text-muted-strong col-span-12 md:col-span-5 md:col-start-8">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="shell mt-[clamp(4rem,10svh,7rem)]">
        <p data-reveal="div" className="t-meta text-muted">{a.stackLabel}</p>
      </div>
      <Marquee className="mt-6" speed={45}>
        {STACK.map((name) => (
          <span key={name} className="about-stack-item t-h2">
            {name}
          </span>
        ))}
      </Marquee>
    </section>
  );
}
