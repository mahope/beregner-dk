import type { Locale } from "./i18n";

const localeMap: Record<Locale, string> = {
  da: "da-DK",
  no: "nb-NO",
  se: "sv-SE",
};

const currencyMap: Record<Locale, string> = {
  da: "DKK",
  no: "NOK",
  se: "SEK",
};

/** Creating a formatter costs far more than using it, and some pages write over a thousand numbers per update. */
const danishFormatters = new Map<string, Intl.NumberFormat>();

/** Danish only: the other languages keep a new formatter per call, so their pages are unchanged. */
function formatter(locale: Locale, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  if (locale !== "da") return new Intl.NumberFormat(localeMap[locale], options);
  const key = `${options.style} ${options.minimumFractionDigits} ${options.maximumFractionDigits}`;
  let found = danishFormatters.get(key);
  if (!found) {
    found = new Intl.NumberFormat(localeMap.da, options);
    danishFormatters.set(key, found);
  }
  return found;
}

/**
 * Format a number as currency (e.g. "1.000,00 kr." for DA, "1 000,00 kr" for SE).
 */
export function formatCurrency(
  amount: number,
  locale: Locale,
  options?: { minimumFractionDigits?: number; maximumFractionDigits?: number }
): string {
  return formatter(locale, {
    style: "currency",
    currency: currencyMap[locale],
    minimumFractionDigits: options?.minimumFractionDigits ?? 2,
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
  }).format(amount);
}

/**
 * Format a number with locale-aware thousand separators (no currency symbol).
 */
export function formatNumber(
  amount: number,
  locale: Locale,
  options?: { minimumFractionDigits?: number; maximumFractionDigits?: number }
): string {
  return formatter(locale, {
    minimumFractionDigits: options?.minimumFractionDigits,
    maximumFractionDigits: options?.maximumFractionDigits,
  }).format(amount);
}

/**
 * Format a number as Swedish running text: thousands separated by a plain
 * space ("643 000"), decimals by a comma ("32,38").
 *
 * `formatNumber(tal, "se")` groups identically, but `Intl` writes the separator
 * as U+00A0. That renders the same and is the right character in a table cell,
 * but the Swedish prose quotes these figures inside sentences, where the copy
 * already uses a plain space — and an invisible character in source is a trap
 * for the next reader and for every string assertion.
 */
export function formatSvenskText(amount: number, decimals = 0): string {
  return formatNumber(amount, "se", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).replace(/\u00a0/g, " ");
}

/**
 * Format an amount for running prose in any of the three languages: the locale's
 * own thousands separator, written as a plain space where `Intl` would use
 * U+00A0.
 *
 * `formatSvenskText` does this for Swedish alone. It was a `page-data.ts` helper
 * named `rabatTal` and typed `"da" | "se"` because `/procent` was the only page
 * quoting amounts in more than one language; `/renteberegner` needs all three
 * for the same loan example, so it lives here beside its sibling.
 *
 * Danish writes "1.887", Swedish and Norwegian "1 887" — so a page that quotes
 * the same figure in both languages gets the right separator in both without
 * anyone typing a separator by hand.
 */
export function formatBelob(
  amount: number,
  locale: Locale,
  decimals = 0,
): string {
  return formatNumber(amount, locale, {
    maximumFractionDigits: decimals,
  }).replace(/\u00a0/g, " ");
}

/**
 * Get the Intl locale string (e.g. "da-DK", "sv-SE").
 */
export function getIntlLocale(locale: Locale): string {
  return localeMap[locale];
}

/**
 * Get the currency code (e.g. "DKK", "SEK").
 */
export function getCurrencyCode(locale: Locale): string {
  return currencyMap[locale];
}

/**
 * Get the currency suffix for input fields (e.g. "kr.", "kr").
 */
export function getCurrencySuffix(locale: Locale): string {
  return locale === "da" ? "kr." : "kr";
}
