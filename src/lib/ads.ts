import type { Locale } from "./i18n";

export const ADSENSE_PAGES: ReadonlySet<string> = new Set([
  "/dato",
  "/afstand-mellem-adresser",
  "/tidsberegner",
  "/kvadratmeter",
]);

export function isAdSenseEnabled() {
  const enabled = process.env.NEXT_PUBLIC_ADSENSE_ENABLED;
  return enabled === "1" || enabled === "true";
}

export function showsCookieConsent(locale: Locale) {
  return locale !== "da" || isAdSenseEnabled();
}

export function reloadAfterAdConsentWithdrawal() {
  window.location.reload();
}
