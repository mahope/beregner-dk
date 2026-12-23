import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Drawing } from "./drawings";
import type { Motif } from "./motif";
import { SHARE_IMAGE_SIZE } from "./url";

/*
 * Share images are shown about 500 px wide in a feed and 300 px in a chat, so
 * the title is the only text that has to survive: it takes the largest size
 * its length allows.
 */
function titleSize(title: string): number {
  const longestWord = Math.max(...title.split(/\s+/).map((word) => word.length));
  // 600 px of column; Inter Bold averages 0.58 em per character.
  const widest = Math.floor(600 / (longestWord * 0.6));
  const byLength = title.length <= 22 ? 92 : title.length <= 40 ? 80 : title.length <= 64 ? 68 : title.length <= 90 ? 56 : 46;
  return Math.min(byLength, widest);
}

let fonts: Promise<{ name: string; data: Buffer; weight: 500 | 700; style: "normal" }[]> | null = null;

// `public/` sits next to the server in the standalone build, which changes to
// its own directory before it starts.
function loadFonts() {
  fonts ??= Promise.all(
    ([["inter-medium.ttf", 500], ["inter-bold.ttf", 700]] as const).map(async ([file, weight]) => ({
      name: "Inter",
      data: await readFile(join(/* turbopackIgnore: true */ process.cwd(), "public", "og", file)),
      weight,
      style: "normal" as const,
    })),
  ).catch((error) => {
    fonts = null;
    throw error;
  });
  return fonts;
}

export async function renderShareImage({
  title,
  motif,
  siteName,
  tagline,
  headers,
}: {
  title: string;
  motif: Motif;
  siteName: string;
  tagline: string;
  headers?: Record<string, string>;
}) {
  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", background: "#f5f7f7", fontFamily: "Inter" }}>
        <div style={{ width: 720, height: 630, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 48px 52px 64px" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <svg width="56" height="56" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="7" fill="#13666a" />
              <rect x="7" y="9.5" width="14" height="3" rx="1.5" fill="#ffffff" />
              <rect x="7" y="15.5" width="14" height="3" rx="1.5" fill="#ffffff" />
            </svg>
            <span style={{ marginLeft: 18, fontSize: 36, fontWeight: 700, color: "#172020" }}>{siteName}</span>
          </div>
          <div
            style={{
              display: "block",
              lineClamp: 5,
              textWrap: "balance",
              fontSize: titleSize(title),
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.025em",
              color: "#172020",
            }}
          >
            {title}
          </div>
          <span style={{ fontSize: 28, fontWeight: 500, color: "#4d5b59" }}>{tagline}</span>
        </div>
        <Drawing motif={motif} />
      </div>
    ),
    { ...SHARE_IMAGE_SIZE, fonts: await loadFonts(), headers },
  );
}
