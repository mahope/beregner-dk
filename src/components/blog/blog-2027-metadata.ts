import type { Metadata } from "next";
import { blog2027 } from "@/lib/blog-2027-meta";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { OG_IMAGE } from "@/lib/page-helpers";

/**
 * Metadata for a 2027 rate article: the title and description from
 * `blog-2027-meta.ts` (built from the rate files), canonical on the Danish
 * domain, `og:type: article`. `/blog` is Danish-only (`danishOnlySections`).
 */
export async function blog2027Metadata(slug: string): Promise<Metadata> {
  const dc = await getCurrentDomainConfig();
  const meta = blog2027(slug);
  const url = `${dc.baseUrl}/blog/${slug}`;
  return {
    title: { absolute: meta.titel },
    description: meta.beskrivelse,
    keywords: meta.noegleord,
    openGraph: {
      images: OG_IMAGE,
      title: meta.titel,
      description: meta.beskrivelse,
      url,
      type: "article",
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: { canonical: url },
  };
}
