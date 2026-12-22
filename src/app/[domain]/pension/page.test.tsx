import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { folkepensionMedFormel } from "@/lib/folkepension";
import { satserFor } from "@/lib/satser";
import PensionPage from "./page";

vi.mock("@/components/PensionBeregner", () => ({
  default: () => <div>Pensionsværktøj</div>,
}));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/components/FAQ", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/Sidebar", () => ({ default: () => null }));
vi.mock("@/components/StructuredData", () => ({
  CalculatorSchema: () => null,
  FAQSchema: () => null, ArticleSchema: () => null }));

vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(),
  getCurrentDomainConfig: vi.fn(),
}));

// The page shows the folkepension of the shown year, so the expected figures
// follow `AKTIVT_AAR` and the CI date matrix runs them for 2026 and 2027.
const P = satserFor(AKTIVT_AAR).folkepension;
const tal = (v: number) => new Intl.NumberFormat("da-DK").format(v);
const GRUND = tal(P.grundbeloeb);
const TILLAEG = tal(P.tillaeg.enlig);
const GRAENSE = tal(P.indkomstgraenser.enlig.nedsaetningOver);
const SATS = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 3 }).format(P.indkomstgraenser.enlig.pct);
/**
 * Hand-computed for 110.000 kr: tillæg minus (110.000 - grænse) × 30,9 % / 12.
 * 2026: 8.729 - 10.800 × 0,309 / 12 = 8.450,9, plus 7.544 = 15.994,9.
 * 2027: 8.943 - 9.200 × 0,309 / 12 = 8.706,1, plus 7.729 = 16.435,1.
 */
const EKSEMPEL_110K = ({
  2026: { tillaeg: 8450.9, iAlt: 15994.9 },
  2027: { tillaeg: 8706.1, iAlt: 16435.1 },
} as Record<number, { tillaeg: number; iAlt: number }>)[AKTIVT_AAR];

/** React skriver `<!-- -->` mellem to tekstnoder i én JSX-celle, så de fjernes før grep. */
async function html(locale: "da" | "se" | "no") {
  vi.mocked(getLocale).mockResolvedValue(locale);
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale(locale));
  return (await renderToStaticMarkup(await PensionPage())).replaceAll("<!-- -->", "");
}

describe("pension page — Excel-afsnittet", () => {
  beforeEach(() => {
    vi.mocked(getLocale).mockResolvedValue("da");
    vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale("da"));
  });

  test("da svarer på \"beregner jeg pension i Excel\" med de fire formler", async () => {
    const side = await html("da");
    expect(side).toContain("<h2 id=\"pension-i-excel\">Beregn din pension i Excel</h2>");
    // Folkepension = grundbeløb + tillæg
    expect(side).toContain(`${GRUND}+${TILLAEG}`);
    // Arbejdsmarkedspension fra løn
    expect(side).toContain("=B2*0,15");
    // Nedsættelsen bruger både MIN og MAKS, som i folkepensionMedFormel
    // Årlig indkomst mod et månedligt tillæg: procenten og /12 skal stå i formlen.
    expect(side).toContain(`-MIN(${TILLAEG};MAKS(0;(B1-${GRAENSE})*${SATS}/12))`);
    // Og grundbeløbet + den nedsatte tillægs-celle
    expect(side).toContain(`=${GRUND}+C3`);
    // De tre fælder, der giver de forkerte tal
    expect(side).toContain("MAKS(0;…)");
    expect(side).toContain("semiklon");
  });

  test("de tal i brødteksten er beregnet af modulet, ikke skrevet i hånden", async () => {
    const side = await html("da");
    const eksempel = folkepensionMedFormel("enlig", 110000, false, P);
    const kr = (v: number) => new Intl.NumberFormat("da-DK").format(Math.round(v));
    // 110.000 kr: 10.800 kr over grænsen × 30,9 % / 12 = 278 kr nedsat pr. måned
    expect(side).toContain(kr(eksempel.tillaeg));
    expect(side).toContain(kr(eksempel.iAlt));
    expect(eksempel.tillaeg).toBeCloseTo(EKSEMPEL_110K.tillaeg, 6);
    expect(eksempel.iAlt).toBeCloseTo(EKSEMPEL_110K.iAlt, 6);
    // Regnestykket i brødtekten bruger de samme mellemled
    const overGraensen = 110000 - P.indkomstgraenser.enlig.nedsaetningOver;
    const nedsatMed = P.tillaeg.enlig - eksempel.tillaeg;
    expect(side).toContain(`${kr(overGraensen)} kr over grænsen`);
    expect(side).toContain(`nedsætter ${kr(nedsatMed)} kr`);
  });

  test("formlens konstanter er det viste års egne tal", async () => {
    const side = await html("da");
    const g = P.indkomstgraenser.enlig;
    const sats = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 3 }).format(g.pct);
    expect(side).toContain(`B1-${new Intl.NumberFormat("da-DK").format(g.nedsaetningOver)})*${sats}/12`);
    expect(side).toContain(GRUND);
    expect(side).toContain(TILLAEG);
  });

  test("da linker videre til lønberegneren og folkepensionsalderen", async () => {
    const side = await html("da");
    expect(side).toContain('href="/loen-efter-skat"');
    expect(side).toContain('href="#folkepensionsalder"');
  });
});

describe("pension page — FAQ", () => {
  test("de tre nye spørgsmål ligger i den tabel FAQ og FAQSchema læser", () => {
    const faq = getPageData("pension", "da")!.faqItems;
    const spoergsmaal = faq.map((f) => f.question);
    expect(spoergsmaal).toContain("Hvordan beregner jeg pension i Excel?");
    expect(spoergsmaal).toContain("Hvor meget er pensionstillægget for enlige?");
    expect(spoergsmaal).toContain("Hvornår forsvinder pensionstillægget helt?");
    // De skal være forskellige spørgsmål, ikke dubletter
    expect(new Set(spoergsmaal).size).toBe(faq.length);
  });

  test("Excel-svaret bruger de samme tal som modulet, ikke en anden sats", () => {
    const svar = getPageData("pension", "da")!.faqItems.find(
      (f) => f.question === "Hvordan beregner jeg pension i Excel?",
    )!.answer;
    const g = P.indkomstgraenser.enlig;
    expect(svar).toContain(`${GRUND}+${TILLAEG}`);
    expect(svar).toContain(GRAENSE);
    expect(svar).toContain(SATS);
    expect(svar).toContain("semiklon");
  });

  test("de to beløb hvor tillægget forsvinder er de beregnede, ikke de rundede", () => {
    const svar = getPageData("pension", "da")!.faqItems.find(
      (f) => f.question === "Hvornår forsvinder pensionstillægget helt?",
    )!.answer;
    const gEnlig = P.indkomstgraenser.enlig;
    const gUden = P.indkomstgraenser.samlevendeUdenPensionist;
    // Det årlige tillæg (× 12) delt med satsen rammer borger.dk's bortfaldsgrænse.
    const enlig = gEnlig.nedsaetningOver + (P.tillaeg.enlig * 12) / gEnlig.pct;
    expect(Math.abs(enlig - gEnlig.bortfaldOver)).toBeLessThan(100);
    expect(svar).toContain(new Intl.NumberFormat("da-DK").format(gEnlig.bortfaldOver));
    expect(svar).toContain(new Intl.NumberFormat("da-DK").format(gUden.bortfaldOver));
    // Den gamle enhedsfejl gav 127.449 kr.
    expect(svar).not.toContain("127.449");
  });
});

describe("pension page — svensk lås", () => {
  test("beraknare.se har ingen dansk Excel-blok", async () => {
    const side = await html("se");
    for (const dansk of ["Beregn din pension i Excel", "=B2*0,15", "MAKS(0;", "semiklon", "nedsættelse"]) {
      expect(side).not.toContain(dansk);
    }
  });

  test("den svenske side har stadig sit eget indhold", async () => {
    const side = await html("se");
    expect(side).toContain("Pensionsværktøj");
    expect(side).toContain("<h1");
  });
});
