import { getTranslations } from "@/lib/i18n";
import { getRequestDomainConfig } from "@/lib/request-domain";
import { renderShareImage } from "@/lib/share-image/render";
import { SHARE_IMAGE_SIZE } from "@/lib/share-image/url";

export const alt = "MinBeregner.dk / Beräknare.se";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

/** The site's own image. Pages have one each: see `src/lib/share-image/`. */
export default async function OGImage() {
  const domainConfig = await getRequestDomainConfig();
  const { site } = getTranslations(domainConfig.locale);
  return renderShareImage({
    title: site.ogTagline,
    motif: "answer",
    siteName: domainConfig.siteName,
    tagline: `${site.ogFree}. ${site.ogPrivate}.`,
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
