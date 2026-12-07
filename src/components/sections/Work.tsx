import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import Magnetic from "@/components/motion/Magnetic";
import LinkRoll from "@/components/motion/LinkRoll";
import StackedProjects from "@/components/motion/StackedProjects";
import { WORK_SHOTS } from "@/data/work-shots";

export default function Work({
  t,
  locale,
  ground = "var(--bg)",
  showViewAll = true,
}: {
  t: Dictionary;
  locale: Locale;
  /** Section background, so the page can alternate grounds for its morphs. */
  ground?: string;
  /**
   * Off on the portfolio page itself, where the link would point at the page
   * you are already reading.
   */
  showViewAll?: boolean;
}) {
  return (
    <section className="section-y relative z-10" style={{ background: ground }}>
      <div className="shell">
        {/* Label and heading share one baseline band, with the heading given
            the wider column — the hierarchy is carried by size and position,
            not by a rule between them. */}
        <div className="grid-12 hairline items-baseline gap-y-4 pt-6">
          <p
            data-sticky-meta
            data-reveal="div"
            className="t-meta text-muted col-span-12 md:col-span-4"
          >
            {t.work.label}
          </p>
          <h2 data-reveal="text" className="t-h2 col-span-12 md:col-span-8">
            {t.work.title}
          </h2>
        </div>
      </div>

      {/* Outside `.shell`: the stack sizes its own stage and needs the full
          column to centre against. */}
      <StackedProjects
        items={t.work.items.map((item) => ({
          name: item.name,
          year: item.year,
          category: item.category,
          description: item.description,
          // The dictionary names a shot; the map holds the imported file. An
          // empty or unknown key falls back to the hatch panel.
          image: WORK_SHOTS[item.image],
          imageAlt: item.imageAlt || undefined,
        }))}
        locale={locale}
      />

      {showViewAll ? (
        <div className="shell flex justify-center">
          <Magnetic strength={0.3}>
            <Link
              href={`/${locale}/portofolio`}
              data-link-trigger
              className="t-meta inline-block rounded-full border border-[var(--hairline)] px-8 py-4 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <LinkRoll>{t.work.viewAll}</LinkRoll>
            </Link>
          </Magnetic>
        </div>
      ) : null}
    </section>
  );
}
