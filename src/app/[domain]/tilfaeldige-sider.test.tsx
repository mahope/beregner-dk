/**
 * The server HTML of /lommeregner and the random tools: the shell order
 * (H1, tool, "Næste beregning", folded content, sources), every FAQ answer in
 * the HTML, and no em dashes in the copy.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { TILFAELDIG_FAKTA } from "@/lib/tilfaeldig";
import LodtraekningPage from "./lodtraekning/page";
import LommeregnerPage from "./lommeregner/page";
import LykkehjulPage from "./lykkehjul/page";
import PlatEllerKronePage from "./plat-eller-krone/page";
import TerningPage from "./terning/page";
import TilfaeldigPage from "./tilfaeldig/page";

vi.mock("@/components/StructuredData", () => ({ CalculatorSchema: () => null, FAQSchema: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/lib/get-locale", () => ({ getLocale: vi.fn(), getCurrentDomainConfig: vi.fn() }));

const PAGES = [
  ["lommeregner", LommeregnerPage],
  ["tilfaeldig", TilfaeldigPage],
  ["lykkehjul", LykkehjulPage],
  ["plat-eller-krone", PlatEllerKronePage],
  ["terning", TerningPage],
  ["lodtraekning", LodtraekningPage],
] as const;

/** React escapes quotes and apostrophes in text; compare against the same. */
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

beforeEach(() => {
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale("da"));
});

describe.each(PAGES)("/%s", (slug, Page) => {
  test("har H1, værktøj, næste beregning, FAQ og kilder i HTML'en", async () => {
    const html = renderToStaticMarkup(await Page());
    const data = getPageData(slug, "da")!;
    expect(html).toMatch(new RegExp(`<h1[^>]*>${data.title}</h1>`));
    expect(html).toContain("Næste beregning");
    expect(html).toContain("Kilder og senest kontrolleret");
    expect(html).toContain('<details id="faq"');
    for (const item of data.faqItems) expect(html).toContain(escape(item.answer).slice(0, 60));
    expect(html.indexOf("<h1")).toBeLessThan(html.indexOf("Næste beregning"));
    expect(html.indexOf("Næste beregning")).toBeLessThan(html.indexOf('id="faq"'));
    expect(html).not.toContain("—");
  });
});

describe("sidernes eget indhold", () => {
  test("lommeregneren forklarer 0,1 + 0,2 med tallet fra koden", async () => {
    const html = renderToStaticMarkup(await LommeregnerPage());
    expect(html).toContain("0,1 + 0,2 = 0,3");
    expect(html).toContain("12 betydende cifre");
    expect(html).toContain("Lommeregnerens display");
  });

  test("terningsiden viser hele tabellen for to terninger", async () => {
    const html = renderToStaticMarkup(await TerningPage());
    expect(html).toContain("6 af 36");
    expect(html).toContain("16,7 %");
    expect(html).toContain("51,8 %");
  });

  test("møntsiden citerer forsøget med kilde", async () => {
    const html = renderToStaticMarkup(await PlatEllerKronePage());
    expect(html).toContain(TILFAELDIG_FAKTA.moentStudie.url);
    expect(html).toContain("350.757");
  });

  test("hubben linker til alle værktøjer", async () => {
    const html = renderToStaticMarkup(await TilfaeldigPage());
    for (const href of ["/lykkehjul", "/plat-eller-krone", "/terning", "/lodtraekning", "/lodtraekning#tal"]) {
      expect(html).toContain(`href="${href}"`);
    }
  });

  test("rejection sampling-forklaringen regner med det rigtige antal kasserede værdier", async () => {
    // 2^32 mod 6 = 4: four source values are redrawn for a die.
    const html = renderToStaticMarkup(await TerningPage());
    expect(html).toContain("de sidste 4 værdier");
    // 2 goes into 2^32, so the coin throws nothing away.
    expect(renderToStaticMarkup(await PlatEllerKronePage())).toContain("ingen værdier kasseres");
  });
});
