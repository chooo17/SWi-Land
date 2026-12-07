"use client";

import { useEffect, useState } from "react";
import Magnetic from "./Magnetic";
import { storageGet, storageSet } from "@/lib/storage";

type Mode = "light" | "dark";

export default function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("light");

  useEffect(() => {
    const stored = (storageGet("local", "swi-theme") as Mode) || "light";
    setMode(stored);
    document.documentElement.setAttribute("data-theme", stored);
  }, []);

  const toggle = () => {
    const next: Mode = mode === "light" ? "dark" : "light";
    setMode(next);
    document.documentElement.setAttribute("data-theme", next);
    storageSet("local", "swi-theme", next);
    if ("vibrate" in navigator) navigator.vibrate?.(8);
  };

  return (
    <Magnetic strength={0.4}>
      <button
        onClick={toggle}
        aria-label={mode === "light" ? "Aktifkan mode gelap" : "Aktifkan mode terang"}
        className="t-meta flex h-9 items-center gap-2 rounded-full border border-[var(--hairline)] px-4 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        <span
          className="block h-2 w-2 rounded-full transition-colors"
          style={{ background: mode === "light" ? "var(--fg)" : "var(--accent)" }}
        />
        {mode === "light" ? "Light" : "Dark"}
      </button>
    </Magnetic>
  );
}
