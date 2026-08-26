import { isLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import PageHeader from "@/components/layout/PageHeader";
import Work from "@/components/sections/Work";
import SectionMorph from "@/components/motion/SectionMorph";

/**
 * The portfolio page presents projects exactly as the homepage does — one
 * stacked scroller, one interaction to learn. The draggable infinite canvas
 * that used to sit above it showed the same four projects a second way, which
 * made the page read as two unrelated galleries stacked on each other.
 */
export default async function WorkPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : defaultLocale;
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader label={t.work.label} title={t.work.title} intro={t.placeholder.notice} />

      <SectionMorph topColor="var(--bg)" bottomColor="var(--surface)" />

      {/* `showViewAll` off: that link points at this page. */}
      <Work t={t} locale={locale} ground="var(--surface)" showViewAll={false} />

      <SectionMorph topColor="var(--surface)" bottomColor="var(--bg)" reverse />
    </>
  );
}
