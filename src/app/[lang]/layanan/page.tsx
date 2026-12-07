import { isLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import PageHeader from "@/components/layout/PageHeader";
import Services from "@/components/sections/Services";
import SectionMorph from "@/components/motion/SectionMorph";
import Integrations from "@/components/sections/Integrations";

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : defaultLocale;
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader label={t.services.label} title={t.services.title} />
      <SectionMorph topColor="var(--bg)" bottomColor="var(--surface)" />
      <Services t={t} ground="var(--surface)" />
      <SectionMorph topColor="var(--surface)" bottomColor="var(--bg)" reverse />
      <Integrations t={t} ground="var(--bg)" />
    </>
  );
}
