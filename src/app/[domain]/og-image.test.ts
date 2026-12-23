import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test, vi } from "vitest";
import { buildDageTilMetadata } from "@/components/DageTilPage";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { buildPageMetadata, OG_IMAGE } from "@/lib/page-helpers";
import { shareImage } from "@/lib/share-image/url";

// `Inter()` is a build-time font loader that has no jsdom implementation; the
// layout imports it at module scope, so it has to be stubbed before the import.
vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "--font-inter", className: "font-inter" }),
}));

vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(async () => "da"),
  getCurrentDomainConfig: vi.fn(async () => getDomainConfigByLocale("da")),
}));

const { generateMetadata } = await import("./layout");

/**
 * Every page that declares its own `openGraph` replaces the root layout's
 * object wholesale, so the share image has to be named in both places.
 * Measured on production before that rule: 0 of 206 pages emitted `og:image`.
 */
describe("social preview image", () => {
  test("the root layout names the site image and leaves twitter to the page", async () => {
    const metadata = await generateMetadata();
    expect(metadata.openGraph?.images).toEqual(OG_IMAGE);
    // Next copies title, description and image from `openGraph` when twitter
    // lacks them. Set here, they would win over every page's own.
    expect(metadata.twitter).toEqual({ card: "summary_large_image" });
  });

  test("two pages have two different images, each with its own title", () => {
    for (const locale of ["da", "se"] as const) {
      const config = getDomainConfigByLocale(locale);
      const procent = buildPageMetadata("procent", config);
      const dato = buildPageMetadata("dato", config);
      expect(procent.openGraph?.images).toEqual(shareImage(String(procent.openGraph?.title), "/procent"));
      expect(procent.openGraph?.images).not.toEqual(dato.openGraph?.images);
      expect(procent.twitter?.images).toEqual(procent.openGraph?.images);
    }
  });

  test("every page that declares its own openGraph names its own image", () => {
    const appDir = join(__dirname);
    const offenders: string[] = [];
    let inspected = 0;

    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) {
          walk(path);
        } else if (entry === "page.tsx") {
          const source = readFileSync(path, "utf8");
          if (!source.includes("openGraph: {")) continue;
          inspected++;
          if (!source.includes("images: shareImage(")) {
            offenders.push(path.replace(appDir, "src/app"));
          }
        }
      }
    };
    walk(appDir);

    expect(inspected).toBeGreaterThan(30);
    expect(offenders).toEqual([]);
  });

  test("the dage-til metadata builder names the image", async () => {
    // These 28 pages have no `page.tsx` openGraph literal at all, so the scan
    // above cannot see them: the metadata is assembled in a shared component.
    const metadata = await buildDageTilMetadata(
      "/dage-til/",
      "juledagen",
      new Date("2026-09-29T12:00:00Z")
    );

    expect(metadata.openGraph?.images).toEqual(shareImage(String(metadata.openGraph?.title), "/dage-til"));
    expect((metadata.twitter as { card?: string } | undefined)?.card).toBe("summary_large_image");
    expect(metadata.twitter?.images).toEqual(metadata.openGraph?.images);
  });
});
