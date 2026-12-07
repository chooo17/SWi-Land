import { isLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

import Hero from "@/components/sections/Hero";
import Statement from "@/components/sections/Statement";
import Services from "@/components/sections/Services";
import Integrations from "@/components/sections/Integrations";
import WorksIntro from "@/components/sections/WorksIntro";
import Work from "@/components/sections/Work";
import Stats from "@/components/sections/Stats";
import Clients from "@/components/sections/Clients";
import CTA from "@/components/sections/CTA";
import SectionMorph from "@/components/motion/SectionMorph";

/**
 * Section grounds alternate — bg / surface / bg / surface / bg / blue /
 * surface / bg — so every join has two colours for the morph to work with. A
 * divider between two identical grounds is an invisible band that still costs
 * DOM and paint.
 */
const BG = "var(--bg)";
const SURFACE = "var(--surface)";
const BLUE = "var(--color-brand-blue)";

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : defaultLocale;
  const t = getDictionary(locale);

  return (
    <>
      <Hero t={t} />
      <SectionMorph topColor={BG} bottomColor={SURFACE} />

      <Statement t={t} />
      <SectionMorph topColor={SURFACE} bottomColor={BG} reverse />

      <Services t={t} />
      <SectionMorph topColor={BG} bottomColor={SURFACE} />

      <Integrations t={t} ground={SURFACE} />

      {/* Integrations and WorksIntro share the surface ground; a hairline
          marks the join instead of a morph into a colour that isn't there. */}
      <div className="relative z-10 bg-[var(--surface)]">
        <div className="shell">
          <div className="hairline" />
        </div>
      </div>

      <WorksIntro t={t} />
      <SectionMorph topColor={SURFACE} bottomColor={BG} reverse />

      <Work t={t} locale={locale} />
      {/* The deepest colour change on the page gets the deepest curve. */}
      <SectionMorph topColor={BG} bottomColor={BLUE} curveDepth={110} height={180} />

      <Stats t={t} />
      <SectionMorph
        topColor={BLUE}
        bottomColor={SURFACE}
        curveDepth={110}
        height={180}
        reverse
      />

      <Clients t={t} />
      <SectionMorph topColor={SURFACE} bottomColor={BG} />

      <CTA t={t} locale={locale} />
    </>
  );
}
