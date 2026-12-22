import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { satserFor } from "@/lib/satser";
import { SU_2026 } from "@/lib/satser-2026";
import SUPage from "./page";
import { LocaleProvider } from "@/components/LocaleProvider";

vi.mock("@/components/StructuredData", () => ({
  CalculatorSchema: () => null,
  FAQSchema: () => null, ArticleSchema: () => null }));
vi.mock("@/components/SUBeregner", () => ({ default: () => null, SuSatser: () => null }));
vi.mock("@/components/Sidebar", () => ({ default: () => null }));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/components/FAQ", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({
  default: () => null,
}));
vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(),
  getCurrentDomainConfig: vi.fn(),
}));

const kilde = readFileSync(join(__dirname, "page.tsx"), "utf8");

/**
 * `/su` renderer `SuIndtaegtsgraense`, som læser sproget og valutaen fra
 * `LocaleProvider` — ligesom de andre værktøjer på siden. Uden wrapperen
 * kaster den, og de fire tests her ville fejle på en kaste frem for på deres
 * egne påstande.
 */
const renderSide = async (locale: "da" | "se" | "no" = "da") => {
  const domainConfig = getDomainConfigByLocale(locale);
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(domainConfig);
  return renderToStaticMarkup(
    <LocaleProvider locale={locale} domainConfig={domainConfig}>
      {await SUPage()}
    </LocaleProvider>,
  );
};
const da = (n: number) => new Intl.NumberFormat("da-DK").format(n);
/** The page shows the SU of the shown year; `SU_2026` only pins the 2026 file. */
const SU = satserFor(AKTIVT_AAR).su;

/**
 * C21 (2026-09-26): C20 verificerede forældreindkomstgrænserne, den lavere
 * sats for forsørgertillæg ved delt bolig og udlandsstudielånet og skrev dem
 * i artiklen. `/su` lovede i sin egen intro "forældreindkomst", men nævnte
 * ingen af tallene — de var kun i artiklen. Denne test låser, at landingssiden
 * og dens FAQ nu svarer på den samme søgning.
 */
describe("SU-siden", () => {
  beforeEach(() => {
    vi.mocked(getLocale).mockResolvedValue("da");
    vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale("da"));
  });
  test("læser satserne for det viste år fra sats-filerne", () => {
    expect(kilde).toContain('from "@/lib/satser"');
    expect(kilde).toContain("satserFor(AKTIVT_AAR).su");
  });

  test("renderer forældreindkomstgrænserne fra modulet", async () => {
    const html = await renderSide();

    expect(SU_2026.parentalIncome.maxSupplementAtOrBelow).toBe(419589);
    expect(SU_2026.parentalIncome.noSupplementAtOrAbove).toBe(710077);

    expect(html).toContain(da(SU.parentalIncome.maxSupplementAtOrBelow));
    expect(html).toContain(da(SU.parentalIncome.noSupplementAtOrAbove));
    expect(html).toContain(da(SU.parentalIncome.siblingUnder18Deduction));
    expect(html).toContain(da(SU.homewardMaximumSupplement));
  });

  test("renderer forsørgertillægget ved delt bolig og udlandsstudielånet", async () => {
    const html = await renderSide();

    expect(SU_2026.singleParentSupplementSharedHome).toBe(2966);
    expect(SU_2026.loan.abroadTotal).toBe(129106);

    expect(html).toContain(da(SU.singleParentSupplementSharedHome));
    expect(html).toContain(da(SU.loan.abroadTotal));
    expect(html).toContain("fødselsstøtte");
    expect(html).toContain(String(SU.rules.birthGrantSingleParentMonths));
  });

  test("beskriver den delte bolig-situation præcist", async () => {
    const html = await renderSide();

    expect(html).toContain("kontanthjælp");
    expect(html).toContain(SU.sources.parentalIncome);
  });

  test("FAQ'en på /su svarer på de samme tre søgninger", () => {
    const faq = getPageData("su", "da")!.faqItems;
    const svar = faq.map((item) => item.answer).join(" ");

    expect(svar).toContain(da(SU.parentalIncome.maxSupplementAtOrBelow));
    expect(svar).toContain(da(SU.parentalIncome.noSupplementAtOrAbove));
    expect(svar).toContain(da(SU.singleParentSupplementSharedHome));
    expect(svar).toContain(da(SU.loan.abroadTotal));
  });

  test("SU-klip-afsnittet nævner det viste år, ikke et fast 2026", async () => {
    const html = (await renderSide()).replaceAll("<!-- -->", "");
    expect(html).toContain(`Videregående uddannelser har i ${AKTIVT_AAR} normalt`);
  });

  test("hjemmeboende-afsnittet står før fribeløbsafsnittet", async () => {
    const html = await renderSide();
    const foraeldre = html.indexOf(`Forældrenes indkomstgrundlag i ${SU.parentalIncomeYear}`);
    const fribeloeb = html.indexOf(`Fribeløb ${AKTIVT_AAR}`);

    expect(foraeldre).toBeGreaterThan(-1);
    expect(fribeloeb).toBeGreaterThan(-1);
    expect(foraeldre).toBeLessThan(fribeloeb);
  });
});

test.each([
  ["2026-12-20", "i 2026 og 2027"],
  ["2027-01-15", "i 2026 og 2027"],
  ["2027-01-16", "i 2027"],
])("/su: første afsnit i et byg fra %s siger '%s'", async (byggedato, aarstal) => {
  vi.stubEnv("SATS_DATO", byggedato);
  vi.resetModules();
  try {
    const laes = await import("@/lib/get-locale");
    const domainConfig = getDomainConfigByLocale("da");
    vi.mocked(laes.getLocale).mockResolvedValue("da");
    vi.mocked(laes.getCurrentDomainConfig).mockResolvedValue(domainConfig);
    const { default: Side } = await import("./page");
    const { LocaleProvider: Provider } = await import("@/components/LocaleProvider");
    const html = renderToStaticMarkup(
      <Provider locale="da" domainConfig={domainConfig}>
        {await Side()}
      </Provider>,
    );
    expect(html.match(/<p[^>]*>(.*?)<\/p>/)?.[1]).toContain(aarstal);
  } finally {
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
