/**
 * Central, delegated event tracking for the Danish site (docs/analytics.md).
 * One set of capture listeners on the document covers every page, so the
 * calculators need no tracking code of their own. Started from
 * instrumentation-client (lazily, on idle); no cookies, no storage, no ids.
 */
import { leavePage, noteFieldInput, send, startPage } from "./analytics-deep";
import { umamiBeforeSend, UMAMI_BEFORE_SEND } from "./umami-before-send";

// Re-exported so analytics.ts and instrumentation-client share one lazy chunk.
export { umamiBeforeSend };
export { noteResult, send, setCalculationContext, trackCalculation, trackSearch } from "./analytics-deep";

/** Our own copy as an identifier. Digits are removed, so no number ever leaks. */
export function slugify(text: string | null | undefined): string {
  return (text ?? "")
    .toLowerCase()
    .replace(/\d+/g, "")
    .replace(/[^a-z0-9æøå]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/** React's useId values ("«r3»", "_r_3_") say nothing; use the label instead. */
const GENERATED_ID = /^[«_:]?r[_:]?[0-9a-z]+[»_:]?$/i;

export function fieldId(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string {
  const id = el.id && !GENERATED_ID.test(el.id) ? el.id : "";
  return slugify(el.name || el.labels?.[0]?.textContent || el.getAttribute("aria-label") || id) || el.type || "felt";
}

/** Where on the page a link sits: the labelled nav/section/aside, else the landmark. */
export function zoneOf(el: Element): string {
  for (let n = el.parentElement; n; n = n.parentElement) {
    const tag = n.tagName;
    if (tag === "NAV" || tag === "ASIDE" || tag === "SECTION") {
      // A hand-written id ("populaere-beregnere") is a stable zone name; a
      // generated one (useId) says nothing, so use the heading it points to.
      const by = n.getAttribute("aria-labelledby")?.split(" ")[0];
      const label =
        (by && (GENERATED_ID.test(by) ? document.getElementById(by)?.textContent : by)) ||
        n.getAttribute("aria-label") ||
        n.querySelector("h2, h3")?.textContent;
      return slugify(label) || tag.toLowerCase();
    }
    if (tag === "HEADER" || tag === "FOOTER" || tag === "MAIN") return tag.toLowerCase();
  }
  return "side";
}

const FIELD = "input, select, textarea";

function onField(e: Event): void {
  const el = e.target as HTMLInputElement;
  if (!el?.matches?.(FIELD) || el.type === "search" || !el.closest("main")) return;
  noteFieldInput(fieldId(el));
}

function onClick(e: MouseEvent): void {
  const target = e.target as Element | null;
  if (!target?.closest) return;
  if (target.closest('[data-testid="sticky-result"]')) {
    send("sticky_resultat");
    return;
  }
  const summary = target.closest("summary");
  const details = summary?.parentElement;
  if (details instanceof HTMLDetailsElement && !details.open) {
    send("fold_ud", { afsnit: details.id || slugify(summary?.textContent) });
    return;
  }
  const a = target.closest("a[href]") as HTMLAnchorElement | null;
  // Share links, search results and sponsored links have their own events.
  if (!a || a.closest('[role="dialog"], [role="listbox"]') || /\bsponsored\b/.test(a.rel)) return;
  let url: URL;
  try {
    url = new URL(a.href, location.href);
  } catch {
    return;
  }
  if (!url.protocol.startsWith("http")) return;
  if (url.host !== location.host) {
    send("udgaaende_link", { domaene: url.hostname, zone: zoneOf(a) });
  } else if (a.closest("[data-next-calculation]")) {
    send("naeste_beregning", { fra: location.pathname, til: url.pathname });
  } else if (url.pathname !== location.pathname) {
    send("intern_link", { fra: location.pathname, til: url.pathname, zone: zoneOf(a) });
  }
}

const reported = new Set<string>();

function onInvalidField(el: Element): void {
  if (!el.matches(FIELD) || !el.closest("main")) return;
  const felt = fieldId(el as HTMLInputElement);
  const key = `${location.pathname} ${felt}`;
  if (reported.has(key)) return;
  reported.add(key);
  send("felt_fejl", { felt });
}

let scrolled = new Set<number>();
let scrollQueued = false;

function onScroll(): void {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => {
    scrollQueued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max <= 0) return;
    const pct = (scrollY / max) * 100;
    for (const depth of [25, 50, 75, 100]) {
      if (pct >= depth - 1 && !scrolled.has(depth)) {
        scrolled.add(depth);
        send("scroll_depth", { depth });
      }
    }
  });
}

/** Embedded calculators: which site embeds us (host only, never the page). */
function trackEmbed(): void {
  if (!location.pathname.startsWith("/embed") || window.top === window) return;
  let vaert = "ukendt";
  try {
    if (document.referrer) vaert = new URL(document.referrer).hostname;
  } catch {
    // keep "ukendt"
  }
  send("embed_visning", { vaert });
}

/** Next's onRouterTransitionStart: a new page starts. */
export function onRouteStart(url: string): void {
  let path: string;
  try {
    path = new URL(url, location.href).pathname;
  } catch {
    return;
  }
  if (path === location.pathname) return;
  startPage(path);
  scrolled = new Set();
  // The URL changes after this hook; check for an embed once it has.
  setTimeout(trackEmbed, 0);
}

let started = false;

/** Install the before-send filter and the listeners. Danish site only. */
export function startDeepTracking(): void {
  if (started || document.documentElement.lang !== "da") return;
  started = true;
  (window as unknown as Record<string, unknown>)[UMAMI_BEFORE_SEND] = umamiBeforeSend;
  const opts = { capture: true, passive: true };
  // "input" only: "change" also fires on blur and would count an edit twice.
  document.addEventListener("input", onField, opts);
  document.addEventListener("click", onClick, opts);
  document.addEventListener("invalid", (e) => onInvalidField(e.target as Element), opts);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("beforeprint", () => send("print"));
  addEventListener("pagehide", () => leavePage(true));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") leavePage(true);
  });
  new MutationObserver((records) => {
    for (const r of records) {
      const el = r.target as Element;
      if (el.getAttribute("aria-invalid") === "true") onInvalidField(el);
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["aria-invalid"] });
  trackEmbed();
}
