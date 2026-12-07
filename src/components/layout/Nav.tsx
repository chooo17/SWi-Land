"use client";

import Link from "next/link";
import Image from "next/image";
import swiMark from "@/assets/brand/swi-mark.png";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import Magnetic from "@/components/motion/Magnetic";
import ThemeToggle from "@/components/motion/ThemeToggle";
import LangSwitch from "./LangSwitch";
import { useLenis } from "@/components/motion/SmoothScroll";

export default function Nav({ locale, t }: { locale: Locale; t: Dictionary }) {
  const [open, setOpen] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const lenis = useLenis();

  const links = [
    { href: `/${locale}`, label: t.nav.home },
    { href: `/${locale}/tentang`, label: t.nav.about },
    { href: `/${locale}/layanan`, label: t.nav.services },
    { href: `/${locale}/portofolio`, label: t.nav.work },
    { href: `/${locale}/kontak`, label: t.nav.contact },
  ];

  // Close on navigation.
  useEffect(() => setOpen(false), [pathname]);

  // Scroll-aware header: gets out of the way going down, comes back with a
  // backdrop going up. Without this the fixed bar sits on top of every
  // section heading, which is the one thing the reference site gets away with
  // only because its header is a single small pill.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    let last = window.scrollY;
    let hidden = false;

    const onScroll = () => {
      const y = window.scrollY;
      const goingDown = y > last && y > 160;

      if (goingDown !== hidden) {
        hidden = goingDown;
        if (prefersReducedMotion()) {
          gsap.set(el, { yPercent: goingDown ? -110 : 0 });
        } else {
          gsap.to(el, { yPercent: goingDown ? -110 : 0, duration: 0.5, ease: "swi" });
        }
      }

      el.dataset.pinned = y > 40 ? "true" : "false";
      last = y;
    };

    // Scroll events fire far faster than the screen refreshes; coalescing
    // them into one read per frame is free and was the largest single piece of
    // application JavaScript in the scroll profile.
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        onScroll();
      });
    };

    window.addEventListener("scroll", schedule, { passive: true });
    onScroll();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  // Lock scrolling while the overlay is up.
  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else lenis.start();
  }, [open, lenis]);

  useEffect(() => {
    const el = overlay.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      gsap.set(el, { autoAlpha: open ? 1 : 0 });
      return;
    }

    const items = el.querySelectorAll(".nav-item");

    if (open) {
      gsap.set(el, { display: "flex" });
      gsap
        .timeline()
        .fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.8, ease: "swi" })
        .fromTo(
          items,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: "swi" },
          "-=0.45"
        );
    } else {
      gsap.to(el, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.55,
        ease: "swi-in",
        onComplete: () => gsap.set(el, { display: "none" }),
      });
    }
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="t-meta sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10001] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-[var(--color-brand-cream)]"
      >
        {locale === "id" ? "Lompat ke konten" : "Skip to content"}
      </a>

      {/* No mix-blend-difference here. The reference site can use it because it
          sits on pure white; over a cream ground it inverts to muddy colours.
          Theme variables give the same "always legible" result predictably. */}
      <header
        ref={headerRef}
        data-pinned="false"
        className="fixed inset-x-0 top-0 z-[8000] text-[var(--fg)] transition-[background-color,backdrop-filter] duration-500 data-[pinned=true]:bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] data-[pinned=true]:backdrop-blur-md"
      >
        <div className="shell flex items-center justify-between py-5">
          <Link href={`/${locale}`} className="t-meta" aria-label="Solution Web Infotech">
            <span className="flex items-center gap-3">
              {/* The mark keeps a cream disc behind it: invisible on the cream
                  theme, and what keeps its blue stroke readable on the dark one. */}
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--color-brand-cream)]">
                <Image src={swiMark} alt="" priority className="h-7 w-auto" sizes="40px" />
              </span>
              <span aria-hidden>Solution Web Infotech</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <LangSwitch locale={locale} />
            <Magnetic strength={0.4}>
              <button
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="nav-overlay"
                className="t-meta rounded-full bg-[var(--fg)] px-5 py-2 text-[var(--bg)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--color-brand-cream)]"
              >
                {open ? t.nav.close : t.nav.menu}
              </button>
            </Magnetic>
          </div>
        </div>
      </header>

      <div
        id="nav-overlay"
        ref={overlay}
        className="fixed inset-0 z-[7999] hidden flex-col justify-between bg-[var(--color-brand-blue)] p-[clamp(1.25rem,4vw,4rem)] pt-28 text-[var(--color-brand-cream)]"
      >
        <nav className="flex flex-col">
          {links.map((link) => (
            <span key={link.href} className="overflow-hidden py-1">
              <Link
                href={link.href}
                className="nav-item t-display block w-fit transition-colors hover:text-[var(--color-brand-orange)]"
              >
                {link.label}
              </Link>
            </span>
          ))}
        </nav>

        <div className="hairline flex flex-wrap items-center justify-between gap-4 pt-5">
          <span className="nav-item t-meta opacity-60">{t.footer.address}</span>
          <span className="nav-item">
            <ThemeToggle />
          </span>
        </div>
      </div>
    </>
  );
}
