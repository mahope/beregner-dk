import Script from "next/script";
import type { DomainConfig } from "@/lib/domain-config";
import { UMAMI_BEFORE_SEND } from "@/lib/umami-before-send-name";
import { UMAMI_BEFORE_SEND_SCRIPT } from "@/lib/umami-scrub";

const UMAMI_SRC = "https://stats.mahoje.dk/s.js";

/** The release (git SHA) as Umami tag, so reports can compare deploys. */
export function umamiTag(release = process.env.NEXT_PUBLIC_FEJLSPOR_RELEASE): string | undefined {
  const sha = release?.trim().slice(0, 7);
  return sha && /^[0-9a-f]{7}$/i.test(sha) ? sha : undefined;
}

/**
 * Analytics scripts for <head>. Umami only (self-hosted on stats.mahoje.dk,
 * Umami 3.5), cookieless, loaded afterInteractive. A locale without a Umami
 * website id (the hidden Norwegian domain) is not measured.
 *
 * Danish site: Web Vitals on, every payload through the before-send filter in
 * src/lib/umami-before-send.ts.
 *
 * Other locales: every payload through the small inline before-send hook in
 * src/lib/umami-scrub.ts (path plus utm_* and ref only).
 */
export function AnalyticsScripts({ domainConfig }: { domainConfig: DomainConfig }) {
  if (!domainConfig.umamiWebsiteId) return null;
  const host = new URL(domainConfig.baseUrl).hostname;
  const domains = `${host},www.${host}`;

  if (domainConfig.locale === "da") {
    return (
      <Script
        src={UMAMI_SRC}
        data-website-id={domainConfig.umamiWebsiteId}
        data-domains={domains}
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
      {/* Defines window.umamiBeforeSend before the tracker can send anything. */}
      <script dangerouslySetInnerHTML={{ __html: UMAMI_BEFORE_SEND_SCRIPT }} />
      <Script
        src={UMAMI_SRC}
        data-website-id={domainConfig.umamiWebsiteId}
        data-domains={domains}
        data-before-send={UMAMI_BEFORE_SEND}
        strategy="afterInteractive"
      />
    </>
  );
}
