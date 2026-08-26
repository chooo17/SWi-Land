import { isLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import PageHeader from "@/components/layout/PageHeader";
import OrbitTiles from "@/components/motion/OrbitTiles";
import SectionMorph from "@/components/motion/SectionMorph";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : defaultLocale;
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader
        label={t.nav.about}
        title={locale === "id" ? "Tentang kami" : "About us"}
        intro={t.placeholder.notice}
      />

      <SectionMorph topColor="var(--bg)" bottomColor="var(--surface)" />

      <section className="relative z-10 bg-[var(--surface)] pb-[clamp(3rem,9svh,7rem)]">
        <div className="shell">
          <p data-sticky-meta data-reveal="div" className="t-meta text-muted">
            {t.services.label}
          </p>
        </div>
        <OrbitTiles
          className="mt-10"
          items={t.services.items.map((item) => ({ title: item.title, meta: item.no }))}
        />
      </section>

      <SectionMorph topColor="var(--surface)" bottomColor="var(--bg)" reverse />
    </>
  );
}
