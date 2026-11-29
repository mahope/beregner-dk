import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import { getHomeCalculatorCount } from "@/lib/home-data";
import type { Locale } from "@/lib/i18n";
import { getOmFakta, SATS_MODULER, samlKilder } from "@/lib/om-fakta";
import OmPage, { daOmMeta, generateMetadata } from "./page";

vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(),
  getCurrentDomainConfig: vi.fn(),
}));

function setLocale(locale: Locale) {
  vi.mocked(getLocale).mockResolvedValue(locale);
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale(locale));
}

async function renderOm(locale: Locale): Promise<string> {
  setLocale(locale);
  // prerender waits for the async Breadcrumbs inside the page.
  const { prelude } = await prerender(await OmPage());
  return new Response(prelude).text();
}

function jsonLd(html: string): Array<Record<string, unknown>> {
  return [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
}

function fakta(html: string, name: string): string {
  const m = html.match(new RegExp(`data-fakta="${name}"[^>]*>(.*?)</dd>`, "s"));
  expect(m, `no fact ${name}`).toBeTruthy();
  return m![1].replace(/<[^>]+>/g, "");
}

beforeEach(() => {
  vi.mocked(getLocale).mockReset();
  vi.mocked(getCurrentDomainConfig).mockReset();
});

describe("/om on the frozen Swedish site", () => {
  // The snapshot was written from the page before the Danish redesign, so it
  // proves the Swedish markup and metadata did not change with it.
  test("renders exactly the pre-redesign markup", async () => {
    expect(await renderOm("se")).toMatchSnapshot();
  });

  test("keeps the pre-redesign metadata", async () => {
    setLocale("se");
    expect(await generateMetadata()).toMatchSnapshot();
  });
});

describe("/om on the hidden Norwegian domain", () => {
  // Written from the pre-redesign page (master 95f5f87): beregner.no keeps the old
  // markup with its localized slugs. The calculator count is masked because it
  // follows the Danish catalogue, not this page, and the rate year follows the
  // build date (AKTIVT_AAR), as it does on master's shared Danish body.
  test("renders exactly the pre-redesign markup", async () => {
    const html = (await renderOm("no"))
      .replace(/Vores (?:<!-- -->)?\d+(?:<!-- -->)?\+ beregnere/, "Vores N+ beregnere")
      .replace(/nettoløn med (?:<!-- -->)?\d{4}(?:<!-- -->)?-satser/, "nettoløn med ÅÅÅÅ-satser");
    expect(html).toMatchSnapshot();
  });

  test("keeps the pre-redesign metadata", async () => {
    setLocale("no");
    expect(await generateMetadata()).toMatchSnapshot();
  });
});

describe("Organization schema", () => {
  test("the layout and /om share one @id", async () => {
    const { OrganizationSchema } = await import("@/components/StructuredData");
    const { prelude } = await prerender(<OrganizationSchema url="https://minberegner.dk" />);
    const [layoutOrg] = jsonLd(await new Response(prelude).text());
    const graph = jsonLd(await renderOm("da")).find((s) => Array.isArray(s["@graph"]))?.["@graph"] as Array<
      Record<string, unknown>
    >;
    expect(layoutOrg["@id"]).toBe("https://minberegner.dk/#organisation");
    expect(graph[1]["@id"]).toBe(layoutOrg["@id"]);
  });
});

describe("/om on the Danish site", () => {
  test("shows the numbers the code backs up", async () => {
    const html = await renderOm("da");
    const f = getOmFakta();
    expect(fakta(html, "beregnere")).toBe(getHomeCalculatorCount("da").toLocaleString("da-DK"));
    expect(fakta(html, "kilder")).toBe(String(samlKilder(SATS_MODULER).urls.length));
    expect(fakta(html, "aar")).toBe(String(AKTIVT_AAR));
    expect(html).toContain(`<time dateTime="${f.senestKontrolleret}">`);
    expect(html).toContain(`<time dateTime="${f.foersteKontrol}">`);
    for (const d of f.domaener) expect(html).toContain(d);
  });

  test("renders every section in order with one H1", async () => {
    const html = await renderOm("da");
    expect(html.match(/<h1/g)).toHaveLength(1);
    const h2 = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => m[1]);
    expect(h2).toEqual([
      "Hvem står bag",
      "Sådan bliver tallene til",
      "Hvornår satserne skifter",
      "Det kan en beregner ikke",
      "Dit privatliv",
      "Fandt du en forkert sats?",
      "Find en beregner",
    ]);
  });

  test("names the publisher from the site's existing details", async () => {
    const html = await renderOm("da");
    expect(html).toContain("Mahope v/ Mads Holst Jensen, CVR 39413892");
    expect(html).toContain('href="mailto:kontakt@minberegner.dk"');
    expect(html).toContain("https://datacvr.virk.dk/enhed/virksomhed/39413892");
  });

  test("describes privacy with cookieless Umami and links both policies", async () => {
    const html = await renderOm("da");
    expect(html).toContain("cookiefri (Umami)");
    expect(html).not.toContain("Plausible");
    // Not every input stays in the browser: CVR, BBR and route lookups go via /api.
    expect(html).toContain("De fleste beregninger bliver regnet ud i din browser");
    for (const opslag of ["CVR-nummer", "BBR-opslaget", "ruter mellem to adresser"]) expect(html).toContain(opslag);
    expect(html).toContain('href="/privatlivspolitik"');
    expect(html).toContain('href="/cookiepolitik"');
  });

  test("links the largest categories", async () => {
    const html = await renderOm("da");
    const slugs = [...html.matchAll(/data-kategori="([^"]+)"/g)].map((m) => m[1]);
    expect(slugs).toEqual(getOmFakta().kategorier.map((k) => k.slug));
    for (const s of slugs) expect(html).toContain(`href="/kategori/${s}"`);
  });

  test("uses design tokens, not the old prose and grey classes, and no dashes", async () => {
    const html = await renderOm("da");
    const main = html.slice(html.indexOf("<article"));
    expect(main).not.toMatch(/\bprose\b|text-gray-|bg-gray-|uppercase/);
    expect(main.replace(/<[^>]+>/g, "")).not.toContain("—");
  });

  test("keeps the breadcrumb and adds AboutPage and Organization schema", async () => {
    const html = await renderOm("da");
    const schemas = jsonLd(html);
    expect(schemas.some((s) => s["@type"] === "BreadcrumbList")).toBe(true);
    const graph = schemas.find((s) => Array.isArray(s["@graph"]))?.["@graph"] as Array<Record<string, unknown>>;
    expect(graph.map((n) => n["@type"])).toEqual(["AboutPage", "Organization"]);
    expect(graph[0]).toMatchObject({ url: "https://minberegner.dk/om", inLanguage: "da" });
    expect(graph[1]).toMatchObject({
      name: "MinBeregner.dk",
      legalName: "Mahope",
      taxID: "39413892",
      email: "kontakt@minberegner.dk",
      founder: { "@type": "Person", name: "Mads Holst Jensen" },
    });
  });

  test("metadata fits the SERP and keeps the canonical", async () => {
    setLocale("da");
    const meta = await generateMetadata();
    const { title, description } = daOmMeta("MinBeregner.dk");
    expect(meta.title).toEqual({ absolute: title });
    expect(meta.description).toBe(description);
    expect(title.length).toBeLessThan(60);
    expect(description.length).toBeLessThan(155);
    expect(meta.alternates?.canonical).toBe("https://minberegner.dk/om");
  });
});
