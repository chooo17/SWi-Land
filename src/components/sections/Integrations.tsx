import type { Dictionary } from "@/i18n/get-dictionary";
import IntegrationMap from "@/components/motion/IntegrationMap";

export default function Integrations({
  t,
  ground = "var(--bg)",
}: {
  t: Dictionary;
  /** Section background, so the page can alternate grounds for its morphs. */
  ground?: string;
}) {
  const onSurface = ground === "var(--surface)";
  return (
    <section className="section-y relative z-10" style={{ background: ground }}>
      <div className="shell">
        <div className="grid-12 hairline items-baseline gap-y-4 pt-6">
          <p
            data-sticky-meta
            data-reveal="div"
            className="t-meta text-muted col-span-12 md:col-span-4"
          >
            {t.integrations.label}
          </p>
          <div className="col-span-12 md:col-span-8">
            <h2 data-reveal="text" className="t-h2">
              {t.integrations.title}
            </h2>
            <p data-reveal="text" className="t-body text-muted-strong mt-6">
              {t.integrations.intro}
            </p>
          </div>
        </div>

        {/* Cards take whichever of the two grounds the section is not on. */}
        <div
          className="mt-[clamp(2.5rem,7svh,5rem)]"
          style={
            {
              "--imap-card": onSurface ? "var(--bg)" : "var(--surface)",
              "--imap-chip": ground,
            } as React.CSSProperties
          }
        >
          <IntegrationMap center={t.integrations.center} branches={t.integrations.branches} />
        </div>
      </div>
    </section>
  );
}
