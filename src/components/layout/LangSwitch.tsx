"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeLabel, type Locale } from "@/i18n/config";

/** Swaps only the first path segment, so you stay on the same page across languages. */
export default function LangSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const rest = pathname.split("/").slice(2).join("/");

  return (
    <div className="t-meta flex items-center gap-1" role="group" aria-label="Language">
      {locales.map((code, i) => (
        <span key={code} className="flex items-center gap-1">
          {i > 0 && <span className="opacity-30">/</span>}
          <Link
            href={`/${code}${rest ? `/${rest}` : ""}`}
            hrefLang={code}
            aria-current={code === locale ? "true" : undefined}
            className={
              code === locale
                ? "text-[var(--accent)]"
                : "opacity-50 transition-opacity hover:opacity-100"
            }
          >
            {localeLabel[code]}
          </Link>
        </span>
      ))}
    </div>
  );
}
