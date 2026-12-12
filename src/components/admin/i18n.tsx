"use client";

import { createContext, use, type ReactNode } from "react";
import { intlLocale, type Dictionary, type Locale } from "@/lib/i18n";

type I18n = { locale: Locale; intl: string; t: Dictionary };

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  children: ReactNode;
}) {
  return <I18nContext value={{ locale, intl: intlLocale(locale), t: dict }}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  return use(I18nContext)!;
}
