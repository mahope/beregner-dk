import { isMotif, type Motif, motifForPath } from "./motif";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

const MAX_TITLE_LENGTH = 140;

/**
 * A short checksum of the path's content (cyrb53). The image route draws the
 * title it finds in the URL, so without a check anyone could make the site
 * render any sentence under its own logo, and fill the cache doing it. This
 * stops that; it guards no data, so a plain hash is enough. Server only: the
 * browser's `Buffer` has no base64url.
 */
function seal(value: string): string {
  const input = `minberegner-share-v1|${value}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** Search titles end in the brand; the image shows the brand as a logo. */
export function shareTitle(title: string): string {
  const own = title
    .replace(/\s*[|–—-]\s*(MinBeregner(\.dk)?|Beräknare(\.se)?|Beregner(\.no)?)\s*$/i, "")
    .trim()
    .slice(0, MAX_TITLE_LENGTH);
  return own.includes(":") ? own : own.replace(/\s+[-–—]\s+/, ": ");
}

/**
 * The URL of a page's share image. The title is part of the URL, so a page
 * that changes its title gets a new URL, and every image can be cached for a
 * year. The file ends in `.png`: that keeps the proxy from prefixing it with a
 * domain segment (`isOutsideDomainSegment`) and makes Cloudflare cache it.
 */
export function shareImageUrl(title: string, path: string): string {
  const motif = motifForPath(path);
  const text = shareTitle(title);
  const file = Buffer.from(text, "utf8").toString("base64url");
  return `/og/${motif}-${seal(`${motif}|${text}`)}/${file}.png`;
}

/** The value for `openGraph.images` and `twitter.images`. */
export function shareImage(title: string, path: string) {
  return [{ url: shareImageUrl(title, path), ...SHARE_IMAGE_SIZE, alt: shareTitle(title) }];
}

/** Reads a URL made by `shareImageUrl`; null when it was not. */
export function readShareImageUrl(key: string, file: string): { title: string; motif: Motif } | null {
  const [motif, checksum] = key.split("-", 2);
  if (!checksum || !isMotif(motif) || !file.endsWith(".png")) return null;
  const title = Buffer.from(file.slice(0, -4), "base64url").toString("utf8");
  if (!title || seal(`${motif}|${title}`) !== checksum) return null;
  return { title, motif };
}
