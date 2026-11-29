/**
 * Analytics event tracking.
 *
 * Danish site (`<html lang="da">`): Umami only (stats.mahoje.dk), cookieless.
 * Every event passes the taxonomy in analytics-taxonomy.ts, which drops raw
 * numbers and free text, and is sent from an idle callback so it never
 * competes with input. See docs/analytics.md.
 *
 * Other locales are frozen: Plausible and Umami side by side, exactly as
 * before.
 */
import { bucketSeconds, cleanEventData, type AnalyticsEvent, type EventData } from "./analytics-taxonomy";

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

function whenIdle(fn: () => void): void {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(fn, { timeout: 2000 });
  else setTimeout(fn, 1);
}

/** Clean against the taxonomy and send to Umami; `now` skips the idle wait (page hide). */
function sendDeep(event: string, props?: EventData, now = false): void {
  const run = () => {
    const data = cleanEventData(event, { side: location.pathname, ...props });
    if (data) umamiTrack(event, data);
  };
  if (now) run();
  else whenIdle(run);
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
    sendDeep(event, props);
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
export function trackDa(event: AnalyticsEvent, props?: EventData, now = false): void {
  if (typeof window !== 'undefined' && isDeepTracking()) sendDeep(event, props, now);
}

/*
 * Per-page calculation state (Danish site). "beregning_udført" fires once per
 * page, after the visitor's first burst of input on a calculator, with the
 * fields used and the time from page start. Each later burst counts as a
 * recalculation; the count is sent when the visitor leaves the page.
 */
const BURST_MS = 1000;

interface PageState {
  path: string;
  start: number;
  calculator: string;
  result: boolean;
  interacted: boolean;
  sent: boolean;
  fields: Set<string>;
  extra: EventData;
  recalcs: number;
  timer?: ReturnType<typeof setTimeout>;
}

let page: PageState | null = null;

function newPage(path: string, start: number): PageState {
  return { path, start, calculator: '', result: false, interacted: false, sent: false, fields: new Set(), extra: {}, recalcs: 0 };
}

function currentPage(): PageState {
  const path = location.pathname;
  if (!page || page.path !== path) {
    if (page) leavePage();
    // The first page counts from navigation start (performance.now() === 0).
    page = newPage(path, page ? performance.now() : 0);
  }
  return page;
}

function endBurst(p: PageState, now = false): void {
  p.timer = undefined;
  if (p.sent) {
    p.recalcs++;
    return;
  }
  if (!p.calculator && !p.result) return;
  p.sent = true;
  trackDa('beregning_udført', {
    side: p.path,
    calculator: p.calculator || p.path,
    felter: p.fields.size,
    felt_liste: [...p.fields].slice(0, 10).join(','),
    tid_s: bucketSeconds(performance.now() - p.start),
    ...p.extra,
  }, now);
}

/** Send the open burst and the recalculation count for the page being left. */
export function leavePage(now = false): void {
  const p = page;
  if (!p) return;
  if (p.timer) {
    clearTimeout(p.timer);
    endBurst(p, now);
  }
  if (p.sent && p.recalcs >= 0) {
    trackDa('beregning_opsummering', { side: p.path, genberegninger: p.recalcs }, now);
    p.recalcs = -1; // sent; never twice for the same page
  }
}

/**
 * A client-side route change starts (Next's onRouterTransitionStart, which
 * runs before the URL changes): close the old page, time the new one from now.
 */
export function startPage(path: string): void {
  if (!isDeepTracking() || page?.path === path) return;
  leavePage();
  page = newPage(path, performance.now());
}

/** The visitor typed or picked something in a calculator field. */
export function noteFieldInput(field: string): void {
  if (!isDeepTracking()) return;
  const p = currentPage();
  if (!p.interacted) {
    p.interacted = true;
    trackDa('foerste_interaktion', { felt: field, tid_s: bucketSeconds(performance.now() - p.start) });
  }
  p.fields.add(field);
  if (p.timer) clearTimeout(p.timer);
  p.timer = setTimeout(() => endBurst(p), BURST_MS);
}

/** A ResultCard shows a value (calculators in CalculatorShell). */
export function noteResult(): void {
  if (isDeepTracking()) currentPage().result = true;
}

/**
 * Bucketed context for the calculation event, e.g. `{ loen_spand:
 * bucketAmount(aarsloen, 100000) }`. Only values that pass the taxonomy are
 * sent. Call it whenever the inputs change; the latest value wins.
 */
export function setCalculationContext(data: EventData): void {
  if (isDeepTracking()) Object.assign(currentPage().extra, data);
}

/**
 * Track a calculation completion
 * @param calculator - Name of the calculator (e.g., "bmi", "loen-efter-skat")
 */
export function trackCalculation(calculator: string): void {
  if (typeof window === 'undefined') return;
  if (!isDeepTracking()) {
    trackEvent(ANALYTICS_EVENTS.CALCULATION_DONE, { calculator });
    return;
  }
  const p = currentPage();
  p.calculator ||= calculator;
  // Calculators call this on mount; it counts once the visitor has typed.
  if (p.interacted && !p.sent && !p.timer) endBurst(p);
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
  context?: { partner?: string; placering?: string }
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

/** Number of calculators matched by the site search, and which one was meant. */
export function trackSearch(match: string | null, queryLength: number, results: number): void {
  trackDa('soegning', match
    ? { soeg: match, match: 'ja', resultater: results }
    : { soeg: 'ingen_match', match: 'nej', resultater: results, laengde: queryLength });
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
