import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import LocalTime from "@/components/motion/LocalTime";
import LinkRoll from "@/components/motion/LinkRoll";
import Image from "next/image";
import swiLogo from "@/assets/brand/swi-logo.png";
import SectionMorph from "@/components/motion/SectionMorph";
import FooterMark from "@/components/motion/FooterMark";
import { SOCIAL_LINKS } from "@/data/contact";
import VisitorCount from "@/components/layout/VisitorCount";

export default function Footer({ locale, t }: { locale: Locale; t: Dictionary }) {
  const year = new Date().getFullYear();

  const pages = [
    { href: `/${locale}`, label: t.nav.home },
    { href: `/${locale}/tentang`, label: t.nav.about },
    { href: `/${locale}/layanan`, label: t.nav.services },
    { href: `/${locale}/portofolio`, label: t.nav.work },
    { href: `/${locale}/kontak`, label: t.nav.contact },
  ];

  return (
    <>
      {/* The join into the footer. Lives here rather than at the end of each
          page so every route gets it without repeating the markup. */}
      <SectionMorph
        topColor="var(--bg)"
        bottomColor="var(--color-brand-blue)"
        curveDepth={110}
        height={180}
      />

      <footer className="bg-[var(--color-brand-blue)] text-[var(--color-brand-cream)]">
      <div className="shell py-[clamp(3rem,7vw,7rem)]">
        <div className="grid-12">
          <div data-reveal="div" className="col-span-12 md:col-span-5">
            {/* On a cream card: the wordmark is navy and would sink into the
                blue footer. */}
            <div className="mb-8 inline-block rounded-2xl bg-[var(--color-brand-cream)] p-4">
              <Image
                src={swiLogo}
                alt="Logo PT Solution Web Infotech"
                className="h-24 w-auto"
                sizes="96px"
              />
            </div>
            <p className="t-meta opacity-50">{t.footer.localTime}</p>
            <p className="t-h3 mt-2">
              <LocalTime locale={locale} />
            </p>
            <p className="t-body mt-8 max-w-sm opacity-70">{t.footer.address}</p>
          </div>

          <nav data-reveal="div" data-delay="0.3" className="col-span-6 mt-10 md:col-span-3 md:mt-0">
            <p className="t-meta opacity-50">{t.footer.sitemap}</p>
            <ul className="mt-4 space-y-2">
              {pages.map((p) => (
                <li key={p.href} data-link-trigger>
                  <Link
                    href={p.href}
                    className="t-body transition-colors hover:text-[var(--color-brand-orange)]"
                  >
                    <LinkRoll>{p.label}</LinkRoll>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div data-reveal="div" data-delay="0.4" className="col-span-6 mt-10 md:col-span-4 md:mt-0">
            <p className="t-meta opacity-50">{t.footer.social}</p>
            <ul className="mt-4 space-y-2">
              {SOCIAL_LINKS.map((s) => (
                <li key={s.label} data-link-trigger>
                  <a
                    href={s.href}
                    {...(s.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="t-body transition-colors hover:text-[var(--color-brand-orange)]"
                  >
                    <LinkRoll>{s.label}</LinkRoll>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <FooterMark />

      <div className="shell flex flex-wrap items-center justify-between gap-3 border-t border-[color-mix(in_srgb,var(--color-brand-cream)_20%,transparent)] py-5">
        <p className="t-meta opacity-50">
          © {year} PT Solution Web Infotech. {t.footer.rights}
        </p>
        <VisitorCount
          locale={locale}
          labels={{ total: t.footer.visitors, today: t.footer.visitorsToday }}
        />
        {/* The company's field, from the About facts ("Software berbasis web"). */}
        <p className="t-meta opacity-50">{t.about.facts[0].value}</p>
      </div>
    </footer>
    </>
  );
}
