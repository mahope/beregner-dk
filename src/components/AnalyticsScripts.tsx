import Script from "next/script";
import type { DomainConfig } from "@/lib/domain-config";
import { UMAMI_BEFORE_SEND } from "@/lib/umami-before-send-name";

const UMAMI_SRC = "https://stats.mahoje.dk/s.js";

/** The release (git SHA) as Umami tag, so reports can compare deploys. */
export function umamiTag(release = process.env.NEXT_PUBLIC_FEJLSPOR_RELEASE): string | undefined {
  const sha = release?.trim().slice(0, 7);
  return sha && /^[0-9a-f]{7}$/i.test(sha) ? sha : undefined;
}

/**
 * Analytics scripts for <head>.
 *
 * Danish site: Umami only (self-hosted on stats.mahoje.dk, Umami 3.5),
 * cookieless, Web Vitals on, every payload through the before-send filter in
 * src/lib/umami-before-send.ts. Loaded afterInteractive.
 *
 * Every other locale is frozen: Plausible plus Umami, byte for byte as before
 * (analytics-scripts.test.tsx locks it).
 */
export function AnalyticsScripts({ domainConfig }: { domainConfig: DomainConfig }) {
  if (domainConfig.locale === "da") {
    if (!domainConfig.umamiWebsiteId) return null;
    const host = new URL(domainConfig.baseUrl).hostname;
    return (
      <Script
        src={UMAMI_SRC}
        data-website-id={domainConfig.umamiWebsiteId}
        data-domains={`${host},www.${host}`}
        data-exclude-search="true"
        data-exclude-hash="true"
        data-before-send={UMAMI_BEFORE_SEND}
        data-performance="true"
        data-tag={umamiTag()}
        strategy="afterInteractive"
      />
    );
  }

  return (
    <>
      {/* Plausible Analytics - Self-hosted */}
      <script
        defer
        data-domain={domainConfig.analyticsDataDomain}
        src="https://analytics.holstjensen.eu/js/script.js"
      />

      {/* Umami Analytics - Self-hosted, runs alongside Plausible */}
      {domainConfig.umamiWebsiteId && (
        <Script
          src={UMAMI_SRC}
          data-website-id={domainConfig.umamiWebsiteId}
          data-exclude-search="true"
          data-exclude-hash="true"
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
