import type { Metadata } from "next";
import { getAllDomainConfigs, type DomainConfig } from "./domain-config";
import { getCurrentDomainConfig } from "./get-locale";
import type { Locale } from "./i18n";
import { localizedSlug } from "./locale-slugs";
import { getPageData } from "./page-data";
import { shareImage } from "./share-image/url";

const alternateSlugs: Record<string, Partial<Record<Locale, string>>> = {
  "loen-efter-skat": { se: "lon-efter-skatt" },
  "lon-efter-skatt": { da: "loen-efter-skat" },
};

function getAlternateSlug(slug: string, locale: Locale): string {
  return alternateSlugs[slug]?.[locale] || slug;
}

/**
 * The site's own share image, for pages that have no `openGraph` of their own.
 * Every other page names its own with `shareImage(title, path)`. It is named
 * here because `src/app/opengraph-image.tsx` alone never reached the rendered
 * `<head>`: all 206 pages once served zero `og:image` tags.
 */
export const OG_IMAGE_URL = "/opengraph-image";

export const OG_IMAGE = [
  {
    url: OG_IMAGE_URL,
    width: 1200,
    height: 630,
    alt: "MinBeregner.dk / Beräknare.se",
  },
];

export function buildPageMetadata(
  slug: string,
  domainConfig: DomainConfig
): Metadata {
  const pageData = getPageData(slug, domainConfig.locale);
  if (!pageData) {
    return { robots: { index: false, follow: false } };
  }

  // `slug` is the internal (Danish) one; the canonical is what this domain serves.
  const canonicalUrl = `${domainConfig.baseUrl}/${localizedSlug(slug, domainConfig.locale)}`;
  const languages: Record<string, string> = {};

  for (const config of getAllDomainConfigs()) {
    const alternateSlug = getAlternateSlug(slug, config.locale);
    if (getPageData(alternateSlug, config.locale)) {
      languages[config.hreflangCode] =
        `${config.baseUrl}/${localizedSlug(alternateSlug, config.locale)}`;
    }
  }

  if (languages.da) languages["x-default"] = languages.da;

  const images = shareImage(pageData.ogTitle, `/${slug}`);

  return {
    title: { absolute: pageData.metaTitle },
    description: pageData.metaDescription,
    keywords: pageData.keywords,
    openGraph: {
      title: pageData.ogTitle,
      description: pageData.ogDescription,
      url: canonicalUrl,
      type: "website",
      siteName: domainConfig.siteName,
      locale: domainConfig.ogLocale,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: pageData.ogTitle,
      description: pageData.ogDescription,
      images,
    },
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
  };
}

export async function generatePageMetadata(slug: string): Promise<Metadata> {
  return buildPageMetadata(slug, await getCurrentDomainConfig());
}
