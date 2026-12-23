// JSON-LD Structured Data Components for SEO

import { stripInlineMarkdown } from "@/components/inline-markdown";
import { getDomainConfig } from "@/lib/domain-config";
import { localizedPath } from "@/lib/locale-slugs";
import { shareImageUrl } from "@/lib/share-image/url";

interface FAQItem {
  question: string;
  answer: string;
}

interface CalculatorSchemaProps {
  name: string;
  description: string;
  url: string;
  category?: string;
  siteName?: string;
  currency?: string;
}

interface FAQSchemaProps {
  items: FAQItem[];
}

interface WebSiteSchemaProps {
  name: string;
  url: string;
  description: string;
}

interface BreadcrumbItem {
  name: string;
  /** Omitted for crumbs that are not a navigable page (e.g. a category that only exists on another domain, or the current page). */
  url?: string;
}

interface BreadcrumbSchemaProps {
  items: BreadcrumbItem[];
}

export function CalculatorSchema({
  name,
  description,
  url,
  category = "Calculator",
  siteName,
  currency,
}: CalculatorSchemaProps) {
  const pageUrl = new URL(url);
  const domainConfig = getDomainConfig(pageUrl.hostname);
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    // Callers pass the internal slug; the schema names the URL this domain serves.
    url: `${pageUrl.origin}${localizedPath(pageUrl.pathname, domainConfig.locale)}${pageUrl.search}`,
    applicationCategory: category,
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript",
    inLanguage: domainConfig.hreflangCode,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: currency || domainConfig.currency,
    },
    provider: {
      "@type": "Organization",
      name: siteName || domainConfig.siteName,
      url: domainConfig.baseUrl,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function FAQSchema({ items }: FAQSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: stripInlineMarkdown(item.question),
      acceptedAnswer: {
        "@type": "Answer",
        text: stripInlineMarkdown(item.answer),
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function WebSiteSchema({ name, url, description }: WebSiteSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url,
    description,
    publisher: {
      "@type": "Organization",
      name,
      logo: {
        "@type": "ImageObject",
        url: `${url}/icon.svg`,
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function BreadcrumbSchema({ items }: BreadcrumbSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface ArticleSchemaProps {
  title: string;
  description: string;
  url: string;
  /** ISO, fx "2026-02-17". */
  datePublished: string;
  /** ISO eller `null` — sender ikke `dateModified` hvis indlægget ikke viser en opdatering. */
  dateModified?: string | null;
  category?: string;
}

export function ArticleSchema({
  title,
  description,
  url,
  datePublished,
  dateModified,
  category = "Guide",
}: ArticleSchemaProps) {
  const pageUrl = new URL(url);
  const domainConfig = getDomainConfig(pageUrl.hostname);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#artikel`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: title,
    description,
    url,
    inLanguage: domainConfig.hreflangCode,
    datePublished,
    ...(dateModified ? { dateModified } : {}),
    articleSection: category,
    image: `${domainConfig.baseUrl}${shareImageUrl(title, pageUrl.pathname)}`,
    author: {
      "@type": "Organization",
      name: domainConfig.siteName,
      url: domainConfig.baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: domainConfig.siteName,
      url: domainConfig.baseUrl,
      logo: {
        "@type": "ImageObject",
        url: `${domainConfig.baseUrl}/icon.svg`,
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface AboutPageSchemaProps {
  /** Canonical URL of the about page. */
  url: string;
  name: string;
  description: string;
  organization: {
    legalName: string;
    founder: string;
    taxID: string;
    email: string;
  };
}

/**
 * AboutPage plus the Organization behind the site (legal name, CVR, the person
 * responsible, contact). Domain, language and logo come from the page URL, as
 * in `CalculatorSchema`.
 */
export function AboutPageSchema({ url, name, description, organization }: AboutPageSchemaProps) {
  const domainConfig = getDomainConfig(new URL(url).hostname);
  const base = domainConfig.baseUrl;
  const orgId = `${base}/#organisation`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${url}#side`,
        url,
        name,
        description,
        inLanguage: domainConfig.hreflangCode,
        isPartOf: { "@type": "WebSite", name: domainConfig.siteName, url: base },
        about: { "@id": orgId },
        publisher: { "@id": orgId },
      },
      {
        "@type": "Organization",
        "@id": orgId,
        name: domainConfig.siteName,
        legalName: organization.legalName,
        url: base,
        logo: `${base}/icon.svg`,
        taxID: organization.taxID,
        email: organization.email,
        founder: { "@type": "Person", name: organization.founder },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: organization.email,
          availableLanguage: domainConfig.hreflangCode,
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function OrganizationSchema({
  name = "MinBeregner.dk",
  url = "https://minberegner.dk",
  description = "Gratis online beregnere til økonomi, sundhed og hverdag.",
}: {
  name?: string;
  url?: string;
  description?: string;
} = {}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    // Same @id as AboutPageSchema, so search engines merge the two into one entity.
    "@id": `${url}/#organisation`,
    name,
    url,
    logo: `${url}/icon.svg`,
    description,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
