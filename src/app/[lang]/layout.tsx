import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";

import { locales, isLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

import SmoothScroll from "@/components/motion/SmoothScroll";
import RevealEngine from "@/components/motion/RevealEngine";
import InteractionEngine from "@/components/motion/InteractionEngine";
import Scrollbar from "@/components/motion/Scrollbar";
import DirectionalCursor from "@/components/motion/DirectionalCursor";
import FluidReveal from "@/components/motion/FluidReveal";
import Preloader from "@/components/motion/Preloader";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";

/**
 * Archivo is the free stand-in for Akzidenz Grotesk Pro used on the reference
 * site — same grotesque skeleton, tight apertures, holds up at display sizes.
 * Swap the file here once a licensed face is purchased; nothing else changes.
 *
 * Self-hosted on purpose: one variable file covering 100–900 beats four static
 * weights from a third-party CDN, and it removes a cross-origin request that
 * would otherwise sit on the critical path.
 */
const archivo = localFont({
  src: [
    { path: "../../fonts/archivo-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../../fonts/archivo-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-archivo",
  display: "swap",
  preload: true,
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : defaultLocale;
  const t = getDictionary(locale);

  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: { id: "/id", en: "/en" },
    },
    openGraph: {
      title: t.meta.title,
      description: t.meta.description,
      locale: locale === "id" ? "id_ID" : "en_US",
      type: "website",
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isLocale(lang) ? lang : defaultLocale;
  const t = getDictionary(locale);

  return (
    <html
      lang={locale}
      data-theme="light"
      className={archivo.variable}
      /* The inline script below adds `js` and may swap `data-theme` before
         React hydrates, so the client tree legitimately differs from the
         server's. Without this, React logs a mismatch it explicitly refuses
         to patch. */
      suppressHydrationWarning
    >
      <head>
        {/* Adds .js before paint so no-JS visitors never get stuck on hidden
            [data-reveal] elements, and JS visitors never see a flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js');
try{var m=localStorage.getItem('swi-theme');if(m)document.documentElement.setAttribute('data-theme',m);}catch(e){}`,
          }}
        />
      </head>
      <body>
        <Preloader label="Solution Web Infotech" />
        <DirectionalCursor />
        {/* One canvas for the whole site. Fixed to the viewport and mounted
            here rather than per section, both because the trail should carry
            across a scroll and because a canvas per section would burn through
            the browser's cap on live WebGL contexts. */}
        <FluidReveal className="fluid--page" />
        <SmoothScroll>
          <RevealEngine />
          <InteractionEngine />
          <Scrollbar />
          <Nav locale={locale} t={t} />
          <main id="main">{children}</main>
          <Footer locale={locale} t={t} />
        </SmoothScroll>
      </body>
    </html>
  );
}
