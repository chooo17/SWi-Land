import type { Dictionary } from "@/i18n/get-dictionary";
import Counter from "@/components/motion/Counter";
import StretchHeading from "@/components/motion/StretchHeading";

export default function Stats({ t }: { t: Dictionary }) {
  return (
    <section className="section-y relative z-10 bg-[var(--color-brand-blue)] text-[var(--color-brand-cream)]">
      <div className="shell">
        <StretchHeading className="t-h2">
          {t.stats.label.split(" ").map((word) => (
            <span key={word}>{word}</span>
          ))}
        </StretchHeading>

        {/* Sizes are deliberately below the display scale: four numbers sharing
            one row need room to breathe, or "120+" and "45+" read as one token. */}
        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-4">
          {t.stats.items.map((s) => (
            <div key={s.label} data-reveal="div" className="pr-4">
              <dd className="font-display text-[clamp(2.25rem,4.5vw,4.25rem)] leading-[0.85] font-semibold tracking-[-0.04em] text-[var(--color-brand-orange)] tabular-nums">
                <Counter value={s.value} suffix={s.suffix} />
              </dd>
              <dt className="t-meta mt-4 opacity-60">{s.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
