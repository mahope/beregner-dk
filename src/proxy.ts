import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  getDomainConfigForHost,
  getDomainSegmentForHost,
} from "@/lib/domain-config";
import {
  isOutsideDomainSegment,
  toDomainSegmentPath,
} from "@/lib/domain-segment";
import {
  getIndexNowKeyFromPathname,
  getIndexNowKeyPathname,
} from "@/lib/indexnow";
import { getRouteDecision } from "@/lib/routing";

export function proxy(request: NextRequest) {
  const hostname = request.headers.get("host") || "localhost";
  const domainConfig = getDomainConfigForHost(hostname);
  const locale = domainConfig?.locale || "da";
  // Pages are rendered under `/[domain]/…` and read the domain from that
  // segment, not from headers, so Next can prerender them per domain. The
  // headers stay for the route handlers on the app root (sitemap, robots,
  // manifest, og-image) and the API.
  const segment = getDomainSegmentForHost(hostname);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", locale);
  requestHeaders.set("x-hostname", hostname);

  // The IndexNow payload advertises `{host}/{key}.txt` as its `keyLocation`, and
  // the protocol has the search engine fetch that exact URL before it accepts
  // the submission. The key itself is an env value, so it cannot be a file in
  // `public/`; this rewrite makes the advertised URL real on every domain, and
  // it runs before the locale decision because the key file belongs to the host,
  // not to one language. The route answers 404 for a key that is not configured.
  const indexnowKey = getIndexNowKeyFromPathname(request.nextUrl.pathname);
  if (indexnowKey) {
    return NextResponse.rewrite(
      new URL(getIndexNowKeyPathname(indexnowKey), request.url),
      { request: { headers: requestHeaders } },
    );
  }

  const decision = getRouteDecision(domainConfig, request.nextUrl.pathname);

  if (decision.type === "redirect") {
    const requestUrl = new URL(request.nextUrl.toString());
    const redirectBase =
      domainConfig && !domainConfig.baseUrl.includes("localhost")
        ? domainConfig.baseUrl
        : request.nextUrl.origin;
    const redirectUrl = new URL(decision.destination, redirectBase);
    redirectUrl.search = requestUrl.search;
    redirectUrl.hash = requestUrl.hash;
    return NextResponse.redirect(redirectUrl, decision.status);
  }

  if (decision.type === "not-found") {
    const notFoundUrl = new URL(
      toDomainSegmentPath(segment, "/locale-unavailable"),
      request.url
    );
    notFoundUrl.search = request.nextUrl.search;
    return NextResponse.rewrite(notFoundUrl, {
      status: 404,
      request: { headers: requestHeaders },
    });
  }

  // "rewrite": a language's public slug served from the internal folder.
  // "allow": the path is the folder. Either way the page lives in the domain
  // segment, unless the path belongs to a root route, the API or `public/`.
  const pathname =
    decision.type === "rewrite"
      ? decision.destination
      : request.nextUrl.pathname;

  if (decision.type === "allow" && isOutsideDomainSegment(pathname)) {
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set("x-locale", locale);
    response.headers.set("x-hostname", hostname);
    return response;
  }

  const rewriteUrl = new URL(toDomainSegmentPath(segment, pathname), request.url);
  rewriteUrl.search = request.nextUrl.search;
  const rewritten = NextResponse.rewrite(rewriteUrl, {
    request: { headers: requestHeaders },
  });
  rewritten.headers.set("x-locale", locale);
  rewritten.headers.set("x-hostname", hostname);
  return rewritten;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/).*)",
    "/api/:path*",
  ],
};
