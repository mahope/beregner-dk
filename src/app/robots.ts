import type { MetadataRoute } from "next";
import type { DomainConfig } from "@/lib/domain-config";
import { getRequestDomainConfig } from "@/lib/request-domain";

export function buildRobots(domainConfig: DomainConfig): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", ...(domainConfig.locale === "da" ? [] : ["/_next/"]), "/embed/", "/design-system"],
      },
    ],
    sitemap: `${domainConfig.baseUrl}/sitemap.xml`,
  };
}

export default async function robots(): Promise<MetadataRoute.Robots> {
  return buildRobots(await getRequestDomainConfig());
}
