import { initFejlspor, onRouterTransitionStart as fejlsporRouteStart } from "@/lib/fejlspor-browser";
import { onRouteStart, startDeepTracking } from "@/lib/analytics-tracker";

initFejlspor();
// Danish site only; runs before hydration, so Umami's before-send hook exists
// before its afterInteractive script sends the first page view.
startDeepTracking();

export function onRouterTransitionStart(url: string) {
  fejlsporRouteStart(url);
  try {
    onRouteStart(url);
  } catch {
    // Analytics must never break navigation.
  }
}
