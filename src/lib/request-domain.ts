import { headers } from "next/headers";
import { getDomainConfig, type DomainConfig } from "./domain-config";

/**
 * Domain config from the request's `x-hostname` header (set by the proxy).
 *
 * Only for route handlers on the app root (sitemap, robots, manifest and the
 * og-image). They sit outside the `[domain]` segment, so they have no root
 * param, and they are small enough to render per request. Pages use
 * `getCurrentDomainConfig` from `get-locale.ts`, which keeps them static.
 */
export async function getRequestDomainConfig(): Promise<DomainConfig> {
  const headersList = await headers();
  return getDomainConfig(headersList.get("x-hostname") || "localhost");
}
