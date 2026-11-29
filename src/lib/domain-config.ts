import type { Locale } from "./i18n";

export interface DomainConfig {
  locale: Locale;
  baseUrl: string;
  siteName: string;
  ogLocale: string;
  analyticsDataDomain: string;
  /** Umami website id; undefined = no Umami tracking for this domain. */
  umamiWebsiteId?: string;
  countryFlag: string;
  countryName: string;
  currency: string;
  hreflangCode: string;
}

const domainConfigs: Record<string, DomainConfig> = {
  // Production domains
  "minberegner.dk": {
    locale: "da",
    baseUrl: "https://minberegner.dk",
    siteName: "MinBeregner.dk",
    ogLocale: "da_DK",
    analyticsDataDomain: "minberegner.dk",
    umamiWebsiteId: "961644ef-839c-432c-bfd9-c4ad125c2ecc",
    countryFlag: "🇩🇰",
    countryName: "danskere",
    currency: "DKK",
    hreflangCode: "da",
  },
  "beregner.no": {
    locale: "no",
    baseUrl: "https://beregner.no",
    siteName: "Beregner.no",
    ogLocale: "nb_NO",
    analyticsDataDomain: "beregner.no",
    countryFlag: "🇳🇴",
    countryName: "nordmenn",
    currency: "NOK",
    hreflangCode: "nb",
  },
  "beraknare.se": {
    locale: "se",
    baseUrl: "https://beraknare.se",
    siteName: "Beräknare.se",
    ogLocale: "sv_SE",
    analyticsDataDomain: "beraknare.se",
    umamiWebsiteId: "d10e4474-6a54-4206-a5d0-5211a3249693",
    countryFlag: "🇸🇪",
    countryName: "svenskar",
    currency: "SEK",
    hreflangCode: "sv",
  },
  // Localhost fallback
  localhost: {
    locale: "da",
    baseUrl: "http://localhost:3000",
    siteName: "MinBeregner.dk",
    ogLocale: "da_DK",
    analyticsDataDomain: "minberegner.dk",
    countryFlag: "🇩🇰",
    countryName: "danskere",
    currency: "DKK",
    hreflangCode: "da",
  },
};

export function normalizeHostname(hostname: string): string {
  return hostname
    .toLowerCase()
    .split(":")[0]
    .replace(/^www\./, "")
    .replace(/\.+$/, "");
}

export function getDomainConfigForHost(hostname: string): DomainConfig | null {
  const normalizedHostname = normalizeHostname(hostname);
  return Object.prototype.hasOwnProperty.call(domainConfigs, normalizedHostname)
    ? domainConfigs[normalizedHostname]
    : null;
}

/**
 * Get domain config from hostname.
 * Falls back to Danish (minberegner.dk) if domain is unknown.
 */
export function getDomainConfig(hostname: string): DomainConfig {
  return getDomainConfigForHost(hostname) || domainConfigs["localhost"];
}

/**
 * The internal `[domain]` route segment the proxy rewrites every page request
 * into (`minberegner.dk/bmi` is rendered as `/minberegner.dk/bmi`). Pages read
 * it as a root param instead of request headers, which is what lets Next
 * prerender them. A host without its own config maps to `localhost`, the same
 * fallback `getDomainConfig` uses, so the segment can only take these values.
 */
export type DomainSegment = keyof typeof domainConfigs & string;

export function getDomainSegmentForHost(hostname: string): DomainSegment {
  const normalizedHostname = normalizeHostname(hostname);
  return Object.hasOwn(domainConfigs, normalizedHostname)
    ? normalizedHostname
    : "localhost";
}

/**
 * Every segment value, prerendered at build time. The layout sets
 * `dynamicParams = false`, so any other first path part (`/x.php`,
 * `/favicon.ico`, which bypass the proxy) is a 404 without a render and
 * without a cache entry per URL. That is why the hidden domains (`localhost`
 * for unknown hosts, `beregner.no`) are built too.
 */
export function getPrerenderedDomainSegments(): DomainSegment[] {
  return Object.keys(domainConfigs);
}

/**
 * True for the values the proxy writes into the segment. A request that
 * reaches the router without the proxy's prefix (`/favicon.ico` is outside
 * the proxy matcher, a missing `public/` file is passed through) would
 * otherwise render the front page with its first path part as the domain.
 */
export function isDomainSegment(value: string): value is DomainSegment {
  return Object.hasOwn(domainConfigs, value);
}

/** Config for a `[domain]` segment value; unknown values get the fallback. */
export function getDomainConfigForSegment(segment: string): DomainConfig {
  return getDomainConfig(segment);
}

/**
 * Get all LIVE domain configs (for hreflang and footer cross-links).
 * Excludes localhost and domains not yet launched.
 */
const hiddenDomains = new Set(["localhost", "beregner.no"]);

export function getAllDomainConfigs(): DomainConfig[] {
  return Object.entries(domainConfigs)
    .filter(([key]) => !hiddenDomains.has(key))
    .map(([, config]) => config);
}

/**
 * Get the domain config for a specific locale.
 */
export function getDomainConfigByLocale(locale: Locale): DomainConfig {
  const entry = Object.values(domainConfigs).find(
    (c) => c.locale === locale
  );
  return entry || domainConfigs["localhost"];
}
