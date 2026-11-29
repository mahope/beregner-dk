/**
 * Danish-site analytics state and sending (docs/analytics.md). Loaded lazily:
 * `analytics.ts` forwards to this module through a dynamic import, so none of
 * it is on the critical path of a page.
 *
 * "beregning_udført" fires once per page, after the visitor's first burst of
 * input on a calculator, with the fields used and the time from page start.
 * Each later burst counts as a recalculation; the count is sent as
 * "beregning_opsummering" when the visitor leaves or hides the page. If a
 * hidden page comes back and the visitor recalculates, a later summary
 * carries only the new recalculations, so the sum per page stays right.
 */
import { umamiTrack } from "./analytics";
import { bucketSeconds } from "./analytics-buckets";
import { cleanEventData, type AnalyticsEvent, type EventData } from "./analytics-taxonomy";

function whenIdle(fn: () => void): void {
  if (typeof requestIdleCallback === "function") requestIdleCallback(fn, { timeout: 2000 });
  else setTimeout(fn, 1);
}

/**
 * Clean against the taxonomy and send to Umami from an idle callback, so it
 * never competes with input. `now` sends at once (page hide).
 */
export function send(event: AnalyticsEvent | string, props?: EventData, now = false): void {
  const run = () => {
    const data = cleanEventData(event, { side: location.pathname, ...props });
    if (data) umamiTrack(event, data);
  };
  if (now) run();
  else whenIdle(run);
}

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
  summarized: boolean;
  lastInput: number;
  timer?: ReturnType<typeof setTimeout>;
}

let page: PageState | null = null;

function newPage(path: string, start: number): PageState {
  return { path, start, calculator: "", result: false, interacted: false, sent: false, fields: new Set(), extra: {}, recalcs: 0, summarized: false, lastInput: start };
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
  send(
    "beregning_udført",
    {
      side: p.path,
      calculator: p.calculator || p.path,
      felter: p.fields.size,
      felt_liste: [...p.fields].slice(0, 10).join(","),
      tid_s: bucketSeconds(p.lastInput - p.start),
      ...p.extra,
    },
    now,
  );
}

/** Send the open burst and the recalculation count for the page being left. */
export function leavePage(now = false): void {
  const p = page;
  if (!p) return;
  if (p.timer) {
    clearTimeout(p.timer);
    endBurst(p, now);
  }
  // Once per page, again only for recalculations made after a hidden tab came back.
  if (p.sent && (!p.summarized || p.recalcs > 0)) {
    send("beregning_opsummering", { side: p.path, genberegninger: p.recalcs }, now);
    p.summarized = true;
    p.recalcs = 0;
  }
}

/**
 * A client-side route change starts (Next's onRouterTransitionStart, which
 * runs before the URL changes): close the old page, time the new one from now.
 */
export function startPage(path: string): void {
  if (page?.path === path) return;
  leavePage();
  page = newPage(path, performance.now());
}

/** The visitor typed or picked something in a calculator field. */
export function noteFieldInput(field: string): void {
  const p = currentPage();
  if (!p.interacted) {
    p.interacted = true;
    send("foerste_interaktion", { felt: field, tid_s: bucketSeconds(performance.now() - p.start) });
  }
  p.fields.add(field);
  p.lastInput = performance.now();
  if (p.timer) clearTimeout(p.timer);
  p.timer = setTimeout(() => endBurst(p), BURST_MS);
}

/** A ResultCard shows a value (calculators in CalculatorShell). */
export function noteResult(): void {
  currentPage().result = true;
}

/** Bucketed context for the calculation event; the latest value wins. */
export function setCalculationContext(data: EventData): void {
  Object.assign(currentPage().extra, data);
}

/** Calculators call this on mount; it counts once the visitor has typed. */
export function trackCalculation(calculator: string): void {
  const p = currentPage();
  p.calculator ||= calculator;
  if (p.interacted && !p.sent && !p.timer) endBurst(p);
}

/** The site search: which calculator was meant (a slug), else only the length. */
export function trackSearch(match: string | null, queryLength: number, results: number): void {
  send(
    "soegning",
    match ? { soeg: match, match: "ja", resultater: results } : { soeg: "ingen_match", match: "nej", resultater: results, laengde: queryLength },
  );
}
