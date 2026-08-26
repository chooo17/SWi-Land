import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import Magnetic from "@/components/motion/Magnetic";
import LinkRoll from "@/components/motion/LinkRoll";

export default function CTA({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <section className="section-y-lg relative z-10 bg-[var(--bg)]">
      <div className="shell text-center">
        <h2 data-reveal="text" className="t-display">
          {t.cta.title}
        </h2>

        <p data-reveal="text" className="t-body mx-auto mt-8 max-w-md text-muted-strong">
          {t.cta.body}
        </p>

        <div data-reveal="div" data-delay="0.35" className="mt-12 flex justify-center">
          <Magnetic strength={0.45}>
            <Link
              href={`/${locale}/kontak`}
              data-link-trigger
              className="t-meta inline-block rounded-full bg-[var(--accent)] px-10 py-5 text-[var(--color-brand-cream)] transition-transform"
            >
              <LinkRoll>{t.cta.button}</LinkRoll>
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
