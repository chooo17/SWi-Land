import type { Dictionary } from "@/i18n/get-dictionary";

export default function Statement({ t }: { t: Dictionary }) {
  return (
    <section className="section-y-lg relative z-10 bg-[var(--surface)]">
      <div className="shell">
        <p data-reveal="text" className="t-h1 max-w-[14ch] lowercase">
          {t.statement.quote}
        </p>

        <div className="grid-12 mt-[clamp(3rem,7vw,7rem)]">
          <p
            data-reveal="text"
            className="t-body col-span-12 max-w-prose md:col-span-5 md:col-start-7"
          >
            {t.statement.body}
          </p>
        </div>
      </div>
    </section>
  );
}
