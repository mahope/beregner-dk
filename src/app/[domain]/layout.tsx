import type { Metadata, Viewport } from "next";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";
import "../globals.css";
import { OrganizationSchema, WebSiteSchema } from "@/components/StructuredData";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LocaleProvider } from "@/components/LocaleProvider";
import { RenderTidProvider } from "@/components/RenderTidProvider";
import { iDagPaSiden } from "@/lib/lokal-dato";
import { SkipLink } from "@/components/SkipLink";
import { ScrollRegions } from "@/components/ScrollRegions";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { calculationStatePrivacyScript } from "@/lib/calculation-state-privacy";
import { lykkehjulFragmentPrivacyScript } from "@/lib/lykkehjul-fragment-privacy";
import { themeInitScript } from "@/lib/theme-script";
import { adPreferenceInitScript } from "@/lib/ad-preference";
import { showsAdSettings } from "@/lib/ads";
import { getSiteTranslations } from "@/lib/site-translations";
import { OG_IMAGE } from "@/lib/page-helpers";
import { notFound } from "next/navigation";
import {
  getPrerenderedDomainSegments,
  isDomainSegment,
} from "@/lib/domain-config";

/**
 * Every page renders once per domain segment at build time (`src/proxy.ts`
 * rewrites `host + path` to `/[domain]/path`), so the HTML is a file Next and
 * Cloudflare can cache instead of a render per request.
 *
 * An hour is the longest any page may hold a value that depends on the clock
 * without saying so (the footer year, a default tax year). Pages whose answer
 * changes during the day set a shorter `revalidate` themselves; the clock
 * pages that show the time right now stay dynamic. See README, "Rendering and
 * caching".
 */
export const revalidate = 3600;

// Only the values from generateStaticParams are domains (see
// `getPrerenderedDomainSegments`).
export const dynamicParams = false;

export function generateStaticParams() {
  return getPrerenderedDomainSegments().map((domain) => ({ domain }));
}

export async function generateMetadata(): Promise<Metadata> {
  const domainConfig = await getCurrentDomainConfig();
  const t = getSiteTranslations(domainConfig.locale);
  const baseUrl = domainConfig.baseUrl;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${domainConfig.siteName} - ${t.site.tagline}`,
      template: `%s | ${domainConfig.siteName}`,
    },
    description: t.site.description,
    authors: [{ name: domainConfig.siteName }],
    creator: domainConfig.siteName,
    publisher: domainConfig.siteName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    openGraph: {
      type: "website",
      locale: domainConfig.ogLocale,
      url: baseUrl,
      siteName: domainConfig.siteName,
      title: `${domainConfig.siteName} - ${t.site.tagline}`,
      description: t.site.description,
      // Only for pages without their own `openGraph` (the 404 page). The file
      // convention never reached the rendered <head>: see OG_IMAGE_URL.
      images: OG_IMAGE,
    },
    // Only the card type. Next fills in title, description and image from the
    // page's `openGraph`; naming them here gave every page without its own
    // `twitter` the site's title and image.
    twitter: { card: "summary_large_image" },
    // No `index`/`follow` and no canonical here: this metadata is inherited by
    // the 404 page, where Next adds its own `noindex`. Indexable is the default
    // for every real page, and each of those declares its own canonical
    // (see not-found-metadata.test.ts).
    robots: {
      googleBot: {
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1414" },
  ],
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ domain: string }>;
}) {
  // Only the proxy's prefixes are domains; anything else is a path that
  // bypassed the proxy and gets Next's plain 404 (see `isDomainSegment`).
  if (!isDomainSegment((await params).domain)) notFound();
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const htmlLang = domainConfig.hreflangCode;
  // The render moment, shared with client components so their first render
  // matches this HTML even when it is served from the cache later.
  const nu = new Date();
  const renderTid = { nu: nu.toISOString(), iDag: iDagPaSiden(nu, locale) };
  return (
    // (with globals.css' `html { scroll-behavior:
    // smooth }`) makes Next restore instant scroll-to-top during SPA navigation.
    // Next 16 stopped overriding scroll-behavior on its own, so without this
    // attribute every route change would animate slowly down the new page.
    // suppressHydrationWarning: themeInitScript sets the theme class on the html element
    // before React hydrates, so the attribute differs from the server render.
    <html lang={htmlLang} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Must run before first paint: sets the dark class so there is no theme flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: calculationStatePrivacyScript }} />
        {/* Before analytics: moves a shared wheel's names out of the address. /lykkehjul is Danish only. */}
        {locale === "da" && <script dangerouslySetInnerHTML={{ __html: lykkehjulFragmentPrivacyScript }} />}
        {/* "Skjul annoncer": hides the slots before first paint (Danish site with ads only). */}
        {showsAdSettings(locale) && <script dangerouslySetInnerHTML={{ __html: adPreferenceInitScript }} />}

        <AnalyticsScripts domainConfig={domainConfig} />

        <OrganizationSchema
          name={domainConfig.siteName}
          url={domainConfig.baseUrl}
          description={getSiteTranslations(locale).site.description}
        />
        <WebSiteSchema
          name={domainConfig.siteName}
          url={domainConfig.baseUrl}
          description={getSiteTranslations(locale).site.description}
        />
      </head>
      <body
        className="font-sans min-h-screen bg-canvas text-ink flex flex-col antialiased"
      >
        <ThemeProvider>
          <LocaleProvider locale={locale} domainConfig={domainConfig}>
            <RenderTidProvider value={renderTid}>
              <SkipLink />
              <Header />

              <main
                id="main-content"
                tabIndex={-1}
                className="flex-1 max-w-6xl mx-auto px-4 pt-4 pb-10 sm:pt-6 w-full min-w-0 outline-none"
              >
                {children}
              </main>

              <ScrollRegions />
              <CookieConsent />
              <ServiceWorkerRegistration />
            </RenderTidProvider>
          </LocaleProvider>
        </ThemeProvider>

        <Footer />
      </body>
    </html>
  );
}
