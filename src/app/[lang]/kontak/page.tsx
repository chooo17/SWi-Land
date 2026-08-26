import { isLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import PageHeader from "@/components/layout/PageHeader";
import Globe from "@/components/motion/Globe";
import SectionMorph from "@/components/motion/SectionMorph";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : defaultLocale;
  const t = getDictionary(locale);

  const rows = [
    { label: "Email", value: "hello@solutionwebinfotech.co.id" },
    { label: "WhatsApp", value: "+62 ••• •••• ••••" },
    { label: locale === "id" ? "Kantor" : "Office", value: t.footer.address },
  ];

  return (
    <>
      <PageHeader label={t.nav.contact} title={t.cta.title} intro={t.cta.body} />

      <SectionMorph topColor="var(--bg)" bottomColor="var(--surface)" />

      <section className="bg-[var(--surface)] pb-[clamp(3rem,10svh,8rem)]">
        <div className="shell grid-12 items-start pt-[clamp(2rem,6svh,4rem)]">
          <div className="col-span-12 md:col-span-5">
            <Globe className="globe--panel" />
            <p className="t-meta text-muted mt-4">Jakarta, Indonesia</p>
          </div>

          <ul className="col-span-12 mt-10 md:col-span-6 md:col-start-7 md:mt-0">
            {rows.map((row) => (
              <li key={row.label} data-reveal="div" className="hairline grid-12 py-6">
                <span className="t-meta text-muted col-span-12 md:col-span-3">
                  {row.label}
                </span>
                {/* The email is a single 31-character token. Without an
                    explicit break it cannot wrap at all and pushes the page
                    sideways on a 360px screen. */}
                <span className="t-h3 col-span-12 mt-1 break-words md:col-span-9 md:mt-0">
                  {row.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SectionMorph topColor="var(--surface)" bottomColor="var(--bg)" reverse />
    </>
  );
}
