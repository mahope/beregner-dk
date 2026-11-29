/**
 * Danish-only analytics calls (docs/analytics.md). Each forwards to the lazily
 * loaded analytics-tracker chunk, the same chunk instrumentation-client loads,
 * so it is fetched once. A no-op on every other locale.
 */
import type { AnalyticsEvent, EventData } from "./analytics-taxonomy";

type Tracker = typeof import("./analytics-tracker");
let tracker: Promise<Tracker> | undefined;

/** Run `fn` with the lazily loaded tracker module (Danish site only). */
export function withDeep(fn: (m: Tracker) => void): void {
  if (typeof document === "undefined" || document.documentElement.lang !== "da") return;
  tracker ??= import("./analytics-tracker");
  tracker.then(fn).catch(() => {
    // Analytics failures must never affect the page
  });
}

/** An event that only exists on the Danish site. */
export function trackDa(event: AnalyticsEvent, props?: EventData): void {
  withDeep((m) => m.send(event, props));
}

/** A ResultCard shows a value. */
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

/** The site search: a calculator slug if one was named, else only the length. */
export function trackSearch(match: string | null, queryLength: number, results: number): void {
  withDeep((m) => m.trackSearch(match, queryLength, results));
}
