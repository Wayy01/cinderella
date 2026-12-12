import "server-only";
import { connection } from "next/server";
import { getDictionary, intlLocale } from "@/lib/i18n";
import { requireAdmin } from "./auth";
import { getAdminLocale } from "./locale";

/** Session check plus the active language, for every dashboard page. */
export async function getAdminContext() {
  // The dashboard is always rendered per request: nothing here may be prerendered or shared.
  await connection();
  const [session, locale] = await Promise.all([requireAdmin(), getAdminLocale()]);
  return { session, locale, intl: intlLocale(locale), t: getDictionary(locale) };
}
