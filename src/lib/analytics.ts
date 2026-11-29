/**
 * Analytics event tracking.
 *
 * Danish site (`<html lang="da">`): Umami only (stats.mahoje.dk), cookieless.
 * The calls below forward to analytics-deep.ts (inside the lazily loaded
 * analytics-tracker chunk), which cleans every event against the taxonomy (no
 * raw numbers, no free text) and sends it from an idle callback. See
 * docs/analytics.md.
 *
 * Other locales are frozen: Plausible and Umami side by side, exactly as
 * before.
 */
import type { AnalyticsEvent, EventData } from "./analytics-taxonomy";

// Event names as defined in backlog
export const ANALYTICS_EVENTS = {
  CALCULATION_DONE: 'beregning_udført',
  RESULT_COPIED: 'resultat_kopieret',
  AD_CLICKED: 'ad_clicked',
  SHARE_CLICKED: 'del_klikket',
  BBR_LOOKUP: 'bbr_opslag',
} as const;

type PlausibleArgs = {
  props?: Record<string, string | number | boolean>;
  callback?: () => void;
};

declare global {
  interface Window {
    plausible?: (event: string, args?: PlausibleArgs) => void;
    umami?: { track: (event: string, data?: Record<string, unknown>) => void };
  }
}

const UMAMI_RETRY_INTERVAL_MS = 500;
const UMAMI_MAX_WAIT_MS = 15000;

/**
 * Send an event to Umami. Umami has no queue before its script has loaded,
 * so retry for up to 15 s instead of dropping the event. Never throws.
 */
export function umamiTrack(
  event: string,
  data?: Record<string, unknown>,
  waited = 0
): void {
  if (typeof window === 'undefined') return;
  if (window.umami) {
    try {
      window.umami.track(event, data);
    } catch {
      // Analytics failures must never affect the page
    }
  } else if (waited < UMAMI_MAX_WAIT_MS) {
    setTimeout(
      () => umamiTrack(event, data, waited + UMAMI_RETRY_INTERVAL_MS),
      UMAMI_RETRY_INTERVAL_MS
    );
  }
}

/** The Danish site tracks in depth with Umami only; other locales are frozen. */
export function isDeepTracking(): boolean {
  return typeof document !== 'undefined' && document.documentElement.lang === 'da';
}

// The same chunk instrumentation-client loads, so the module is fetched once.
type Deep = typeof import('./analytics-tracker');
let deep: Promise<Deep> | undefined;

/** Run `fn` with the lazily loaded Danish analytics module (Danish site only). */
export function withDeep(fn: (m: Deep) => void): void {
  if (typeof window === 'undefined' || !isDeepTracking()) return;
  deep ??= import('./analytics-tracker');
  deep.then(fn).catch(() => {
    // Analytics failures must never affect the page
  });
}

/**
 * Track a custom event
 * @param event - Event name
 * @param props - Optional event properties
 */
export function trackEvent(
  event: string,
  props?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  if (isDeepTracking()) {
    withDeep((m) => m.send(event, props));
    return;
  }
  if (window.plausible) {
    try {
      window.plausible(event, { props });
    } catch {
      // A Plausible failure must not block Umami
    }
  }
  umamiTrack(event, props);
}

/** An event that only exists on the Danish site; a no-op elsewhere. */
export function trackDa(event: AnalyticsEvent, props?: EventData): void {
  withDeep((m) => m.send(event, props));
}

/** A ResultCard shows a value (Danish site). */
export function noteResult(): void {
  withDeep((m) => m.noteResult());
}

/**
 * Bucketed context for the calculation event, e.g. `{ loen_spand:
 * bucketAmount(aarsloen, 100000) }` (analytics-buckets.ts). Only values that
 * pass the taxonomy are sent. Call it whenever the inputs change.
 */
export function setCalculationContext(data: EventData): void {
  withDeep((m) => m.setCalculationContext(data));
}

/**
 * Track a calculation completion. On the Danish site it counts once the
 * visitor has typed in the calculator (analytics-deep.ts).
 * @param calculator - Name of the calculator (e.g., "bmi", "loen-efter-skat")
 */
export function trackCalculation(calculator: string): void {
  if (isDeepTracking()) withDeep((m) => m.trackCalculation(calculator));
  else trackEvent(ANALYTICS_EVENTS.CALCULATION_DONE, { calculator });
}

/**
 * Track when a user copies a result
 * @param calculator - Name of the calculator
 */
export function trackResultCopied(calculator: string): void {
  trackEvent(ANALYTICS_EVENTS.RESULT_COPIED, { calculator });
}

/**
 * Track share button clicks
 * @param calculator - Name of the calculator
 * @param platform - Share platform (e.g., "facebook", "linkedin", "link")
 */
export function trackShare(calculator: string, platform: string): void {
  trackEvent(ANALYTICS_EVENTS.SHARE_CLICKED, { calculator, platform });
}

/**
 * Track affiliate link clicks. Only the partner's host name is sent, never
 * the full link with its sub-id.
 * @param calculator - Name of the calculator (or the box title)
 * @param destination - Affiliate destination URL
 */
export function trackAffiliateClick(
  calculator: string,
  destination: string,
  context?: { partner: string; placering: string }
): void {
  let host = destination;
  try {
    host = new URL(destination).hostname;
  } catch {
    // Not a URL: send as is (already a name)
  }
  trackEvent(ANALYTICS_EVENTS.AD_CLICKED, { calculator, destination: host, ...context });
}

/**
 * Track a BBR address lookup (no address data, only the outcome)
 * @param calculator - Name of the calculator
 * @param result - "fundet", "ikke_fundet", "uden_areal" or "utilgaengelig"
 */
export function trackBbrLookup(calculator: string, result: string): void {
  trackEvent(ANALYTICS_EVENTS.BBR_LOOKUP, { calculator, result });
}

/** The site search (Danish site): a calculator slug if one was named, else only the length. */
export function trackSearch(match: string | null, queryLength: number, results: number): void {
  withDeep((m) => m.trackSearch(match, queryLength, results));
}

/**
 * Initialize scroll-depth tracking for a page.
 * Tracks when user scrolls past 25%, 50%, 75%, and 100%.
 * Call once per page mount. On the Danish site the central tracker measures
 * scroll depth on every page, so this is a no-op there.
 */
export function initScrollDepthTracking(pageName: string): () => void {
  if (typeof window === 'undefined' || isDeepTracking()) return () => {};

  const thresholds = [25, 50, 75, 100];
  const tracked = new Set<number>();

  const handler = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;
    const pct = Math.round((scrollTop / docHeight) * 100);

    for (const t of thresholds) {
      if (pct >= t && !tracked.has(t)) {
        tracked.add(t);
        trackEvent('scroll_depth', { page: pageName, depth: t });
      }
    }
  };

  window.addEventListener('scroll', handler, { passive: true });
  return () => window.removeEventListener('scroll', handler);
}
