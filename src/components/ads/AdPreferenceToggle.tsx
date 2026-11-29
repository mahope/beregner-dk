"use client";

import { useId, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  getAdsHiddenServerSnapshot,
  getAdsHiddenSnapshot,
  HIDE_ADS_DAYS,
  hideAds,
  showAdsAgain,
  subscribeAdPreference,
} from "@/lib/ad-preference";
import { hasAdFreePrefix } from "@/lib/ads";
import { trackDa } from "@/lib/analytics-da";
import { fromDomainSegmentPath } from "@/lib/domain-segment";

/*
 * "Skjul annoncer" / "Vis annoncer igen" (docs/annoncer.md). No AdSense code
 * here (src/lib/ads-source.test.ts): hiding only stores the choice, and
 * AdBanner reads it before it renders a slot or loads the tag.
 */

export type AdPreferenceSource = "menu" | "sidefod" | "annonceplads";

export const HIDE_ADS_LABEL = "Skjul annoncer";
export const SHOW_ADS_LABEL = "Vis annoncer igen";
export const AD_PREFERENCE_HINT = `Annoncerne betaler for de gratis beregnere, og valget huskes i ${HIDE_ADS_DAYS} dage på denne enhed.`;

/** Public path: prerendered pages see `/minberegner.dk/…` on the server. */
export function usePublicPathname() {
  const pathname = usePathname();
  return pathname ? fromDomainSegmentPath(pathname) : pathname;
}

/** True when the visitor hid ads. False on the server and during hydration. */
export function useAdsHidden() {
  return useSyncExternalStore(subscribeAdPreference, getAdsHiddenSnapshot, getAdsHiddenServerSnapshot);
}

function setHidden(hidden: boolean, source: AdPreferenceSource) {
  if (hidden) {
    hideAds();
    trackDa("annoncer_skjult", { kilde: source });
  } else {
    showAdsAgain();
    trackDa("annoncer_vist", { kilde: source });
  }
}

/** The small link next to the "Annonce" label in a slot. */
export function HideAdsButton() {
  return (
    <button
      type="button"
      className="min-h-6 px-1 underline underline-offset-2 transition-colors hover:text-ink"
      onClick={() => {
        setHidden(true, "annonceplads");
        // The slot, and this button with it, is gone. Keep focus on the page.
        document.getElementById("main-content")?.focus({ preventScroll: true });
      }}
    >
      {HIDE_ADS_LABEL}
    </button>
  );
}

/**
 * The toggle in the mobile menu and the footer. Callers render it only where
 * showsAdSettings(locale) holds; it hides itself on embeds.
 */
export function AdPreferenceToggle({ source, className = "" }: { source: Exclude<AdPreferenceSource, "annonceplads">; className?: string }) {
  const pathname = usePublicPathname();
  const hidden = useAdsHidden();
  const hintId = useId();
  if (pathname && hasAdFreePrefix(pathname)) return null;
  return (
    <div className={className}>
      <button
        type="button"
        aria-describedby={hintId}
        className="min-h-8 text-left underline underline-offset-2 transition-colors hover:text-ink"
        onClick={() => setHidden(!hidden, source)}
      >
        {hidden ? SHOW_ADS_LABEL : HIDE_ADS_LABEL}
      </button>
      <p id={hintId} className="text-sm text-ink-3">
        {AD_PREFERENCE_HINT}
      </p>
    </div>
  );
}
