import { initFejlspor, onRouterTransitionStart as fejlsporRouteStart } from "@/lib/fejlspor-browser";
import { UMAMI_BEFORE_SEND } from "@/lib/umami-before-send-name";

initFejlspor();

/*
 * Danish site: Umami-only analytics (docs/analytics.md). The tracker is a
 * separate chunk loaded when the browser is idle, so it never delays the
 * page. Umami's before-send hook exists from the start and waits for that
 * chunk, so even the first page view passes the filter.
 */
const danish = document.documentElement.lang === "da";
const tracker = () => import("@/lib/analytics-tracker");

if (danish) {
  (window as unknown as Record<string, unknown>)[UMAMI_BEFORE_SEND] = (type: string, payload: Record<string, unknown>) =>
    tracker().then((m) => m.umamiBeforeSend(type, payload), () => false);
  const start = () => tracker().then((m) => m.startDeepTracking(), () => {});
  if (typeof requestIdleCallback === "function") requestIdleCallback(start, { timeout: 2000 });
  else setTimeout(start, 1);
}

export function onRouterTransitionStart(url: string) {
  fejlsporRouteStart(url);
  if (danish) tracker().then((m) => m.onRouteStart(url), () => {});
}
