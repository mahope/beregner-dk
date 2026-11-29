import { domain } from "next/root-params";
import type { Locale } from "./i18n";
import { getDomainConfigForSegment, type DomainConfig } from "./domain-config";

/**
 * Get the current locale from the `[domain]` root param (set by the proxy's
 * rewrite). Use this in server components and generateMetadata functions.
 *
 * It reads a route param, not request headers, so pages that call it can be
 * prerendered. Route handlers on the app root (sitemap, robots, manifest,
 * og-image) have no root params; they use `request-domain.ts`.
 */
export async function getLocale(): Promise<Locale> {
  return (await getCurrentDomainConfig()).locale;
}

/**
 * Get the full domain config for the current page.
 * Use this in server components for baseUrl, siteName, etc.
 */
export async function getCurrentDomainConfig(): Promise<DomainConfig> {
  return getDomainConfigForSegment(await domain());
}
