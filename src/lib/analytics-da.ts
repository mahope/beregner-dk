/**
 * Danish-only analytics calls (docs/analytics.md). Each forwards to the lazily
 * loaded analytics-tracker chunk, the same chunk instrumentation-client loads,
 * so it is fetched once. A no-op on every other locale.
 *
 * Calculators call these on their first render, so the chunk must not be
 * fetched then: calls wait in a queue, and the chunk is imported from an idle
 * callback, after hydration.
 */
import type { AnalyticsEvent, EventData } from "./analytics-taxonomy";

type Tracker = typeof import("./analytics-tracker");
type Call = (m: Tracker) => void;
let tracker: Tracker | undefined;
let queue: Call[] | undefined;

function run(fn: Call, m: Tracker): void {
  try {
    fn(m);
  } catch {
    // Analytics failures must never affect the page
  }
}

function load(): void {
  import("./analytics-tracker").then(
    (m) => {
      tracker = m;
      const calls = queue ?? [];
      queue = undefined;
      for (const fn of calls) run(fn, m);
    },
    () => {
      queue = undefined; // dropped; a later call tries again
    },
  );
}

/** Run `fn` with the lazily loaded tracker module (Danish site only). */
export function withDeep(fn: Call): void {
  if (typeof document === "undefined" || document.documentElement.lang !== "da") return;
  if (tracker) {
    run(fn, tracker);
    return;
  }
  if (queue) {
    queue.push(fn);
    return;
  }
  queue = [fn];
  if (typeof requestIdleCallback === "function") requestIdleCallback(load, { timeout: 2000 });
  else setTimeout(load, 1);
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
