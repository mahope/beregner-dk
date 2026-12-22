import { getDomainConfig } from "./domain-config";
import { createAppFejlspor } from "./fejlspor-config";

const client = createAppFejlspor(true);
let pagePath = typeof window === "undefined" ? undefined : window.location.pathname;

export function captureException(error: unknown) {
  if (!client.enabled || typeof window === "undefined") return;
  // Next already reports server rendering errors, including their original stack.
  if (error instanceof Error && "digest" in error && error.digest) return;

  const path = window.location.pathname.replace(/\/$/, "") || "/";
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  let publishedPath: string | undefined;
  try {
    if (canonical) publishedPath = new URL(canonical.href).pathname;
  } catch {
    // An invalid canonical URL supplies no reportable page path.
  }
  const dynamicRoute = /^\/(dage-til|dagar-till|kategori|klokken-i|klockan-i)\//.exec(path);
  const url = dynamicRoute
    ? `/${dynamicRoute[1]}/[param]`
    : publishedPath === path ? path : undefined;
  void client.captureException(error, { url, locale: getDomainConfig(window.location.hostname).locale });
}

export function initFejlspor() {
  if (!client.enabled) return;
  window.addEventListener("error", (event) => {
    captureException(event.error ?? event.message);
  });
  window.addEventListener("unhandledrejection", (event) => {
    captureException(event.reason);
  });
  window.addEventListener("pagehide", client.flush);
}

export function onRouterTransitionStart(url: string) {
  try {
    const nextPath = new URL(url, window.location.href).pathname;
    if (nextPath !== pagePath) {
      pagePath = nextPath;
      client.resetPage();
    }
  } catch {
    // Ignore malformed transition URLs.
  }
}
