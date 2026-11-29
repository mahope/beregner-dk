import { type DomainSegment, isDomainSegment } from "./domain-config";

/**
 * Routes on the app root, outside the `[domain]` segment. They are route
 * handlers that read the host from request headers (`request-domain.ts`), and
 * Next links to them by these exact paths, so the proxy must not prefix them.
 */
const ROOT_ROUTES = new Set([
  "/apple-icon",
  "/favicon.ico",
  "/icon.svg",
  "/manifest.webmanifest",
  "/opengraph-image",
  "/robots.txt",
  "/sitemap.xml",
]);

/**
 * True when the path is served from outside the `[domain]` segment: API
 * routes, Next's own assets, the root metadata routes and files in `public/`.
 *
 * Files in `public/` are recognised by a dot in the last path segment. No page
 * slug has one (`domain-segment.test.ts` checks every sitemap URL), and a page
 * that got one would answer 404 instead of being served with the wrong host,
 * which the snapshot tests catch.
 *
 * Domain values have a dot too, so a path that starts with one
 * (`/beregner.no`, `/beraknare.se/dato`) stays in the segment. Prefixed, it
 * becomes `/minberegner.dk/beregner.no` and answers 404, instead of reaching
 * the router unprefixed and rendering the other domain's page. The check runs
 * on the decoded first segment, because the router decodes the path before
 * matching: `/%62eregner.no` would otherwise slip through as a file and
 * render `/beregner.no`.
 */
export function isOutsideDomainSegment(pathname: string): boolean {
  if (pathname === "/api" || pathname.startsWith("/api/")) return true;
  if (pathname.startsWith("/_next/") || pathname.startsWith("/__nextjs")) {
    return true;
  }
  if (ROOT_ROUTES.has(pathname)) return true;
  if (startsWithDomainSegment(pathname)) return false;
  const last = pathname.slice(pathname.lastIndexOf("/") + 1);
  return last.includes(".");
}

function startsWithDomainSegment(pathname: string): boolean {
  const first = pathname.split("/", 2)[1] ?? "";
  let decoded: string;
  try {
    decoded = decodeURIComponent(first);
  } catch {
    // A malformed escape cannot be a file in public/. Keeping the path in
    // the host's segment makes it answer 404 there.
    return true;
  }
  // `%2F` decodes to a slash; only the part before it names the segment.
  return isDomainSegment(decoded.split("/", 1)[0] ?? "");
}

/** `/bmi` on minberegner.dk is rendered from `/minberegner.dk/bmi`. */
export function toDomainSegmentPath(
  segment: DomainSegment,
  pathname: string
): string {
  return pathname === "/" ? `/${segment}` : `/${segment}${pathname}`;
}
