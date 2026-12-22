import type { HomeCalculator } from "./home-data";
import type { Locale } from "./i18n";

/**
 * The homepage's "most used" list, in measured order (Plausible and Search
 * Console, November 2026). Locales without an entry keep their `popular` flags.
 */
export const MEST_BRUGTE: Partial<Record<Locale, string[]>> = {
  da: ["/afstand-mellem-adresser", "/dato", "/bmi", "/barselsdagpenge", "/su", "/tidsberegner"],
};

export function getMestBrugte(locale: Locale, beregnere: HomeCalculator[]): HomeCalculator[] {
  const order = MEST_BRUGTE[locale];
  if (!order) return beregnere.filter((b) => b.popular).slice(0, 6);
  return order.map((href) => beregnere.find((b) => b.href === href)).filter((b): b is HomeCalculator => Boolean(b));
}
