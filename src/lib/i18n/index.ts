import { en } from "./en";
import { it, type Dictionary } from "./it";

export const LOCALES = ["it", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "it";
export const LOCALE_COOKIE = "cb_locale";

const dictionaries: Record<Locale, Dictionary> = { it, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function toLocale(value: string | undefined): Locale {
  return LOCALES.includes(value as Locale) ? (value as Locale) : DEFAULT_LOCALE;
}

/** BCP 47 tag for Intl formatting. */
export const intlLocale = (locale: Locale) => (locale === "it" ? "it-IT" : "en-GB");

export type { Dictionary };
