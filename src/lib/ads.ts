import type { Locale } from "./i18n";

/*
 * AdSense on MinBeregner.dk (docs/annoncer.md).
 *
 * Consent is handled by Google's own CMP (AdSense, Privacy & messaging): the
 * AdSense script shows the published GDPR message itself and decides between
 * personalised, non-personalised and limited ads. This module only decides
 * where the ad slots may render.
 */

/** Pages that never show ads, even if they render the calculator shell. */
export const AD_FREE_PATHS: ReadonlySet<string> = new Set([
  "/privatlivspolitik",
  "/cookiepolitik",
  "/om",
  "/design-system",
  "/locale-unavailable",
  // Pregnancy, parental leave and illness: no ads next to these questions.
  "/aegloesning",
  "/barselsdagpenge",
  "/barselsplanlaegger",
  "/graviditetsuge",
  "/termin",
  "/fleksjob",
  "/foertidspension",
  "/sygedagpenge",
]);

/** Path prefixes that never show ads. Embeds run inside other people's sites. */
export const AD_FREE_PREFIXES: readonly string[] = ["/embed"];

/** Calculator pages: one slot, after the result (CalculatorShell.test.tsx, pladser.test.tsx). */
export const MAX_ADS_PER_CALCULATOR_PAGE = 1;

export type AdPosition = "result" | "bottom";

export function isAdSenseEnabled() {
  const enabled = process.env.NEXT_PUBLIC_ADSENSE_ENABLED;
  return enabled === "1" || enabled === "true";
}

function numericSlot(slot: string | undefined) {
  return slot && /^\d+$/.test(slot) ? slot : undefined;
}

/** The ad unit under the result. Without it, AdSense is off everywhere. */
export function getAdSenseResultSlot() {
  return isAdSenseEnabled() ? numericSlot(process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULT) : undefined;
}

/** The bottom unit falls back to the result unit, so one ad unit is enough. */
export function getAdSenseSlot(position: AdPosition) {
  const result = getAdSenseResultSlot();
  if (!result || position === "result") return result;
  return numericSlot(process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM) ?? result;
}

function normalise(pathname: string) {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

function hasPrefix(path: string, prefix: string) {
  return path === prefix || path.startsWith(`${prefix}/`);
}

/** Embeds and other ad-free prefixes: no slots and no ad settings link. */
export function hasAdFreePrefix(pathname: string) {
  const path = normalise(pathname);
  return AD_FREE_PREFIXES.some((prefix) => hasPrefix(path, prefix));
}

export function isAdFreePath(pathname: string) {
  return AD_FREE_PATHS.has(normalise(pathname)) || hasAdFreePrefix(pathname);
}

/** Ads only on the Danish domain, only when built with the flag and a slot. */
export function showsAds(locale: Locale | undefined, pathname: string | null | undefined) {
  return locale === "da" && Boolean(pathname) && !isAdFreePath(pathname as string) && Boolean(getAdSenseResultSlot());
}

/** The footer link that reopens Google's consent message. */
export function showsAdSettings(locale: Locale) {
  return locale === "da" && Boolean(getAdSenseResultSlot());
}

/**
 * Our own cookie banner. The Danish site never shows it: Google's CMP asks for
 * ad consent, and analytics is cookieless. The frozen Nordic locale keeps it.
 */
export function showsCookieConsent(locale: Locale) {
  return locale !== "da";
}
