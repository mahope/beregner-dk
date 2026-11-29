/**
 * /folkepension and /aeldrecheck: metadata limits, registration in the site
 * lists, and that every amount on the page comes from the rate file for the
 * shown year (the CI date matrix runs this for 2026 and 2027).
 */
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { getCalculatorsByLocale, getRelatedCalculators, isCalculatorAvailable } from "@/lib/calculator-list";
import { beregnere } from "@/lib/categories";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { buildPageMetadata } from "@/lib/page-helpers";
import { satserFor } from "@/lib/satser";
import AeldrecheckPage from "../aeldrecheck/page";
import FolkepensionPage from "./page";

vi.mock("@/components/StructuredData", () => ({ CalculatorSchema: () => null, FAQSchema: () => null }));
vi.mock("@/components/FolkepensionBeregner", () => ({ default: () => <div>beregner</div> }));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null, RelatedCalculators: () => null }));
vi.mock("@/components/shell/PopularRail", () => ({ PopularRail: () => null }));
vi.mock("@/lib/get-locale", () => ({ getLocale: vi.fn(), getCurrentDomainConfig: vi.fn() }));

const kr = (v: number) => Math.round(v).toLocaleString("da-DK");
const S = satserFor(AKTIVT_AAR);

async function html(side: () => Promise<React.ReactElement>) {
  return renderToStaticMarkup(await side()).replaceAll("<!-- -->", "");
}

beforeEach(() => {
  vi.mocked(getLocale).mockResolvedValue("da");
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale("da"));
});

describe.each(["folkepension", "aeldrecheck"])("/%s", (slug) => {
  const data = getPageData(slug, "da")!;

  test("har title under 60 og description under 155 tegn", () => {
    expect(data.metaTitle.length).toBeLessThan(60);
    expect(data.metaDescription.length).toBeLessThan(155);
    expect(data.metaTitle).toContain(String(AKTIVT_AAR));
  });

  test("har kanonisk URL og ingen svensk udgave", () => {
    const meta = buildPageMetadata(slug, getDomainConfigByLocale("da"));
    expect(meta.alternates?.canonical).toBe(`https://minberegner.dk/${slug}`);
    expect(isCalculatorAvailable(`/${slug}`, "da")).toBe(true);
    expect(isCalculatorAvailable(`/${slug}`, "se")).toBe(false);
    expect(getPageData(slug, "se")).toBeUndefined();
  });

  test("står i beregnerlisten, kategorierne og har relaterede sider", () => {
    expect(getCalculatorsByLocale("da").some((c) => c.href === `/${slug}`)).toBe(true);
    expect(beregnere.some((b) => b.href === `/${slug}`)).toBe(true);
    expect(getRelatedCalculators(`/${slug}`, "da").length).toBeGreaterThanOrEqual(3);
  });

  test("har FAQ uden tankestreger", () => {
    expect(data.faqItems.length).toBeGreaterThanOrEqual(5);
    for (const f of data.faqItems) expect(`${f.question} ${f.answer}`).not.toContain("—");
  });
});

describe("links begge veje", () => {
  test("/pension og /pensionsalder peger på de nye sider, og de peger tilbage", () => {
    const fra = (href: string) => getRelatedCalculators(href, "da").map((c) => c.href);
    expect(fra("/pension")).toEqual(expect.arrayContaining(["/folkepension", "/aeldrecheck"]));
    expect(fra("/pensionsalder")).toContain("/folkepension");
    expect(fra("/folkepension")).toEqual(expect.arrayContaining(["/aeldrecheck", "/pensionsalder", "/pension"]));
    expect(fra("/aeldrecheck")).toContain("/folkepension");
  });
});

describe("side /folkepension", () => {
  test("viser årets satser fra sats-filen", async () => {
    const side = await html(FolkepensionPage);
    const fp = S.folkepension;
    expect(side).toContain(`Hvad får jeg i folkepension ${AKTIVT_AAR}?`);
    for (const v of [fp.grundbeloeb, fp.tillaeg.enlig, fp.tillaeg.samlevende, fp.iAlt.enlig, fp.iAlt.samlevende]) {
      expect(side).toContain(`${kr(v)} kr.`);
    }
    expect(side).toContain(kr(fp.indkomstgraenser.enlig.bortfaldOver));
    expect(side).toContain(`${kr(S.pensionstillaeg.aeldrecheck.maksBeloeb)} kr.`);
    expect(side).toContain(fp.source);
    expect(side).not.toContain("—");
  });

  test("regneeksemplet passer med pensionstillæggets formel", async () => {
    const side = await html(FolkepensionPage);
    const g = S.folkepension.indkomstgraenser.enlig;
    const nedsat = ((150000 - g.nedsaetningOver) * g.pct) / 12;
    expect(side).toContain(`${kr(S.folkepension.tillaeg.enlig - nedsat)} kr., og folkepensionen i alt`);
  });
});

describe("side /aeldrecheck", () => {
  test("viser beløb, formuegrænse og tillægsprocent fra sats-filen", async () => {
    const side = await html(AeldrecheckPage);
    const pt = S.pensionstillaeg;
    expect(side).toContain(`${kr(pt.aeldrecheck.maksBeloeb)} kr. før skat`);
    expect(side).toContain(`${kr(pt.aeldrecheck.formuegraense)} kr.`);
    expect(side).toContain(kr(pt.tillaegsprocent.enlig.fradrag));
    expect(side).toContain(kr(pt.tillaegsprocent.enlig.fradrag + 100 * pt.tillaegsprocent.enlig.kronerPrProcentpoint));
    expect(side).toContain(pt.sourceTillaegsprocent);
    expect(side).not.toContain("—");
  });
});
