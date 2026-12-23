/**
 * The body text must follow `AKTIVT_AAR` like the title does. The page is
 * rendered for both years, so a year pinned in `page.tsx` or in the
 * calculator fails whichever year it is.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { boernebidragEksempel, formaterGrae } from "@/lib/boernebidrag";
import { satserFor } from "@/lib/satser";

vi.mock("@/lib/get-locale", () => ({
  getLocale: async () => "da" as const,
  getCurrentDomainConfig: async () => getDomainConfigByLocale("da"),
}));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/RelateredeArtikler", () => ({ default: () => null }));
vi.mock("@/components/Sidebar", () => ({ default: () => null }));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/components/FAQ", () => ({ default: () => null }));
vi.mock("@/components/StructuredData", () => ({
  CalculatorSchema: () => null,
  FAQSchema: () => null,
}));

const kr = (n: number) => n.toLocaleString("da-DK");

async function renderSide(aar: number) {
  vi.doMock("@/lib/aktivt-aar", () => ({ AKTIVT_AAR: aar }));
  const { default: Side } = await import("./page");
  const { LocaleProvider } = await import("@/components/LocaleProvider");
  const html = renderToStaticMarkup(
    <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>{await Side()}</LocaleProvider>,
  );
  const start = html.indexOf("<h2>Sådan regnes børnebidraget ud</h2>");
  expect(start).toBeGreaterThan(0);
  return { beregner: html.slice(0, start), broedtekst: html.slice(start) };
}

beforeEach(() => {
  vi.resetModules();
});

describe.each([2026, 2027] as const)("/boernebidrag i %i", (aar) => {
  const b = satserFor(aar).boernebidrag;
  const eksempel = boernebidragEksempel(aar);

  test("brødteksten viser årets normalbidrag og regneeksempel", async () => {
    const { broedtekst } = await renderSide(aar);
    const tekst = broedtekst.replace(/<[^>]+>/g, "");
    expect(tekst).toContain(`I ${aar} består det af`);
    expect(tekst).toContain(
      `${kr(b.grundbeloebMaaned)} kr. + ${kr(b.tillaegMaaned)} kr. = ${kr(b.grundbeloebMaaned + b.tillaegMaaned)} kr. pr. måned pr. barn`,
    );
    expect(tekst).toContain(`${kr(eksempel.aarligIndomst)} kr. i årlig indkomst og ét barn`);
    expect(tekst).toContain(`${kr(eksempel.bidragPrBarnMaaned)} kr. pr. måned`);
  });

  test("tabellen viser årets 15 indkomstgrænser", async () => {
    const { broedtekst } = await renderSide(aar);
    const celler = [...broedtekst.matchAll(/<td>(ca\. [^<]+)<\/td>/g)].map((m) => m[1]);
    const niveauer = b.indkomstniveauer;
    expect(celler).toEqual([...niveauer[100], ...niveauer[200], ...niveauer[300]].map(formaterGrae));
  });

  test("beregneren starter på samme indkomst som regneeksemplet", async () => {
    const { beregner } = await renderSide(aar);
    const input = beregner.match(/<input[^>]*id="boernebidrag-indkomst"[^>]*>/)?.[0];
    expect(input).toContain(`value="${eksempel.aarligIndomst}"`);
  });
});
