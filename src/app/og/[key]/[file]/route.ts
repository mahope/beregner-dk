import { getTranslations } from "@/lib/i18n";
import { getRequestDomainConfig } from "@/lib/request-domain";
import { renderShareImage } from "@/lib/share-image/render";
import { readShareImageUrl } from "@/lib/share-image/url";

/** One share image. The URL holds the title and the drawing (`shareImageUrl`). */
export async function GET(_request: Request, { params }: { params: Promise<{ key: string; file: string }> }) {
  const { key, file } = await params;
  const image = readShareImageUrl(key, file);
  if (!image) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
  }

  const domainConfig = await getRequestDomainConfig();
  return renderShareImage({
    ...image,
    siteName: domainConfig.siteName,
    tagline: getTranslations(domainConfig.locale).site.ogTagline,
    // The URL changes with the content, so the image never goes stale.
    headers: { "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
