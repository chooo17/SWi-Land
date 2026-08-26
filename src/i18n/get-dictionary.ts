import type { Locale } from "./config";
import id from "./dictionaries/id.json";
import en from "./dictionaries/en.json";

export type Dictionary = typeof id;

const dictionaries: Record<Locale, Dictionary> = {
  id,
  en: en as Dictionary,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
