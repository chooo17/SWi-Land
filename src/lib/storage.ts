"use client";

/**
 * Web Storage that never throws.
 *
 * iOS throws a SecurityError on any touch of localStorage/sessionStorage when
 * site data is blocked (Safari "Block All Cookies", some in-app browsers such
 * as Instagram's). Uncaught inside a React effect that takes down the whole
 * page with "Application error: a client-side exception". So every read and
 * write goes through here and simply does nothing when storage is off.
 */
type Kind = "local" | "session";

function store(kind: Kind): Storage | null {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function storageGet(kind: Kind, key: string): string | null {
  try {
    return store(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function storageSet(kind: Kind, key: string, value: string): void {
  try {
    store(kind)?.setItem(key, value);
  } catch {
    // Storage off or full: the preference just isn't remembered.
  }
}
