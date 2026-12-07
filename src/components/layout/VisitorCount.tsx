"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";

type Counts = { total: number; today: number };

/** Footer visitor counter: registers this visit once a day and shows totals. */
export default function VisitorCount({
  locale,
  labels,
}: {
  locale: Locale;
  labels: { total: string; today: string };
}) {
  const [counts, setCounts] = useState<Counts | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/visits", { method: "POST", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Counts | null) => {
        if (alive && data) setCounts(data);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const fmt = new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US");

  return (
    <p className="t-meta flex items-center gap-2 opacity-70" aria-live="polite">
      <span aria-hidden className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-brand-orange)] opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-brand-orange)]" />
      </span>
      <span>
        {counts ? fmt.format(counts.total) : "—"} {labels.total}
        <span className="mx-2 opacity-50">·</span>
        {counts ? fmt.format(counts.today) : "—"} {labels.today}
      </span>
    </p>
  );
}
