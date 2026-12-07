import { isLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import PageHeader from "@/components/layout/PageHeader";
import SectionMorph from "@/components/motion/SectionMorph";
import { AboutStory, AboutPrinciples, AboutProcess, AboutSectors } from "@/components/sections/About";
import Stats from "@/components/sections/Stats";
import Clients from "@/components/sections/Clients";
import CTA from "@/components/sections/CTA";

const BG = "var(--bg)";
const SURFACE = "var(--surface)";
const BLUE = "var(--color-brand-blue)";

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
      <PageHeader label={t.nav.about} title={t.about.title} intro={t.about.intro} />
      <SectionMorph topColor={BG} bottomColor={SURFACE} />

      <AboutStory t={t} />
      <SectionMorph topColor={SURFACE} bottomColor={BG} reverse />

      <AboutPrinciples t={t} />
      <SectionMorph topColor={BG} bottomColor={BLUE} curveDepth={110} height={180} />

      <AboutProcess t={t} />
      <SectionMorph topColor={BLUE} bottomColor={SURFACE} curveDepth={110} height={180} reverse />

      <AboutSectors t={t} />
      <SectionMorph topColor={SURFACE} bottomColor={BLUE} curveDepth={110} height={180} />

      <Stats t={t} />
      <SectionMorph topColor={BLUE} bottomColor={SURFACE} curveDepth={110} height={180} reverse />

      <Clients t={t} />
      <SectionMorph topColor={SURFACE} bottomColor={BG} />

      <CTA t={t} locale={locale} />
    </>
  );
}
