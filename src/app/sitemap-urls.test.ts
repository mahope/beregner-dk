import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import fixture from "./__fixtures__/sitemap-urls.json";
import { buildSitemap } from "./sitemap";
import { getDomainConfig } from "@/lib/domain-config";
import { isOutsideDomainSegment } from "@/lib/domain-segment";
import { getRouteDecision } from "@/lib/routing";

/**
 * Guard for the move of every page into `src/app/[domain]/`.
 *
 * `__fixtures__/sitemap-urls.json` was generated from master *before* the
 * move (cdd1d86). The public URLs must not change with the internal segment:
 * this compares the sitemap of each domain with that list, and then checks
 * that the proxy sends every URL into the segment and that a page file there
 * answers it. Regenerate the fixture only when a page is deliberately added
 * or removed.
 */
const HOSTS = Object.keys(fixture) as (keyof typeof fixture)[];
const NOW = new Date("2026-11-28T12:00:00Z");
const SEGMENT_DIR = join(__dirname, "[domain]");

function urlsFor(host: string): string[] {
  return buildSitemap(getDomainConfig(host), NOW).map((entry) => entry.url);
}

/** The page file that answers `pathname` inside the segment, or null. */
function pageFor(pathname: string): string | null {
  let dir = SEGMENT_DIR;
  for (const part of pathname.split("/").filter(Boolean)) {
    const exact = join(dir, decodeURIComponent(part));
    if (existsSync(exact) && statSync(exact).isDirectory()) {
      dir = exact;
      continue;
    }
    // One dynamic segment (`[slug]`), never the `[...rest]` 404 catch-all.
    const dynamic = readdirSync(dir).find(
      (name) => /^\[[^.]/.test(name) && statSync(join(dir, name)).isDirectory()
    );
    if (!dynamic) return null;
    dir = join(dir, dynamic);
  }
  const page = join(dir, "page.tsx");
  return existsSync(page) ? page : null;
}

describe("sitemap URLs after the domain segment", () => {
  test.each(HOSTS)("%s lists exactly the URLs it listed before", (host) => {
    expect(urlsFor(host)).toEqual(fixture[host]);
  });

  test("the fixture is not empty for the live domains", () => {
    expect(fixture["minberegner.dk"].length).toBeGreaterThan(200);
    expect(fixture["beraknare.se"].length).toBeGreaterThan(100);
  });

  test.each(HOSTS)("every %s URL is a page in the domain segment", (host) => {
    const config = getDomainConfig(host);
    const missing: string[] = [];
    for (const url of urlsFor(host)) {
      const { pathname } = new URL(url);
      const decision = getRouteDecision(config, pathname);
      const internal =
        decision.type === "rewrite"
          ? decision.destination
          : decision.type === "allow"
            ? pathname
            : null;
      if (!internal || isOutsideDomainSegment(internal) || !pageFor(internal)) {
        missing.push(`${pathname} (${decision.type})`);
      }
    }
    expect(missing).toEqual([]);
  });
});
