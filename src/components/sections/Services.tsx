import type { Dictionary } from "@/i18n/get-dictionary";
import SegmentedRail from "@/components/motion/SegmentedRail";

/**
 * The services list, dealt out by a segmented scroll rail.
 *
 * The section opens as nothing but the rail — a single reference line down the
 * left. Each service owns the slice of rail beside it, and as that slice fills
 * the service materialises. Reading the list and reading the rail are the same
 * act.
 *
 * Note the deliberate absence of any `data-reveal` on the rows:
 * RevealEngine would otherwise animate the same nodes on its own schedule and
 * fight the rail for them. One row, one owner.
 *
 * All six items are always rendered — the list is the section's content, not a
 * teaser, so nothing is hidden behind a control.
 */
export default function Services({
  t,
  ground = "var(--bg)",
}: {
  t: Dictionary;
  /** Section background, so the page can alternate grounds for its morphs. */
  ground?: string;
}) {
  return (
    <section className="section-y relative z-10" style={{ background: ground }}>
      <SegmentedRail />

      <div className="shell">
        <div className="grid-12 hairline items-baseline gap-y-4 pt-6">
          <p
            data-sticky-meta
            data-reveal="div"
            className="t-meta text-muted col-span-12 md:col-span-4"
          >
            {t.services.label}
          </p>
          <h2 data-reveal="text" className="t-h2 col-span-12 md:col-span-8">
            {t.services.title}
          </h2>
        </div>

        {/* Padded to clear the rail. The rail pieces are positioned against
            each row rather than given a grid column: a column would force the
            list into a nested 12-track grid inside 11 of the outer tracks, and
            every row would fall out of step with the heading above it. */}
        <ul className="mt-[clamp(2rem,5svh,4rem)] pl-[clamp(1.25rem,3vw,3rem)]">
          {t.services.items.map((item) => (
            <li
              key={item.no}
              data-rail-item
              className="service-row grid-12 items-baseline gap-y-3 py-[clamp(1.5rem,4.5svh,3.25rem)]"
            >
              {/* This row's slice of the rail. Stacked rows make the slices
                  contiguous, so they read as one continuous line. */}
              <span className="service-row__rail" aria-hidden>
                <span data-rail-fill className="service-row__fill" />
              </span>

              {/* One wrapper so the rail animates a single element per row
                  rather than three that could fall out of step. */}
              <span data-rail-content className="service-row__content grid-12 items-baseline gap-y-3">
                <span className="t-meta service-row__no col-span-2 md:col-span-1">
                  {item.no}
                </span>
                <h3 className="t-h3 col-span-10 md:col-span-4">{item.title}</h3>
                <p className="t-body text-muted-strong col-span-12 md:col-span-6 md:col-start-7">
                  {item.body}
                </p>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
