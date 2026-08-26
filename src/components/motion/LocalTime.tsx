"use client";

import { useEffect, useState } from "react";

/** Live Jakarta clock. Renders empty on the server to avoid a hydration mismatch. */
export default function LocalTime({ locale = "id" }: { locale?: string }) {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    });

    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [locale]);

  return (
    <span suppressHydrationWarning className="tabular-nums">
      {time || "--:--:--"} WIB
    </span>
  );
}
