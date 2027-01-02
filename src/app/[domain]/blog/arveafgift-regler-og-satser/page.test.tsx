import { beregnArveafgift, eksempelBarnFor } from "@/lib/arveafgift";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import ArveafgiftGuidePage, { generateMetadata } from "./page";

/**
 * Bundfradraget er gjort til en læsbar holder, så den mutation derude kan se
 * om artiklens tal *læses* fra satsfilen eller er skrevet i brødteksten.
 * En artikel med håndskrevne beløb ville vise de gamle tal, når holderen flyttes
 * til 500.000, og porten bliver rød.
 */
const sats = vi.hoisted(() => ({ arveBundfradrag: 403_700 }));

// The article and `arveafgift.ts` read the 2027 rates through `satserFor`.
vi.mock("@/lib/satser", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/satser")>();
  return {
    ...original,
    satserFor: (aar: number) => {
      const data = original.satserFor(aar);
      if (aar !== 2027) return data;
      return {
        ...data,
        skat: {
          ...data.skat,
          get arveBundfradrag() {
            return sats.arveBundfradrag;
          },
        },
      };
    },
  };
});

vi.mock("@/components/StructuredData", () => ({ FAQSchema: () => null, ArticleSchema: () => null, BreadcrumbSchema: () => null }));
vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(),
  getCurrentDomainConfig: vi.fn(),
}));

const html = () => renderToStaticMarkup(ArveafgiftGuidePage());

describe("arveafgift-regler-og-satser artiklen", () => {
  beforeEach(() => {
    vi.mocked(getLocale).mockResolvedValue("da");
    vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale("da"));
  });

  test("titlen og H1 er svar-først med et konkret 2027-tal", async () => {
    const meta = await generateMetadata();

    expect((meta.title as { absolute: string }).absolute).toBe(
      "Arveafgift 2027: 1 mio. kr. til børn koster 89.445 kr."
    );
    expect(html()).toContain("Arveafgift 2027: 1 mio. kr. til børn koster 89.445 kr.");
  });

  test("beskrivelsen er kort og læser tallene fra satsfilen", async () => {
    const meta = await generateMetadata();

    expect(meta.description).toBe(
      "Arveafgift 2027: Et barn arver 1 mio. kr. og betaler 89.445 kr. Bundfradrag på 403.700 kr, og søskende betaler nu kun 15 %.",
    );
    expect((meta.description ?? "").length).toBeLessThanOrEqual(155);
  });

  test("søskende betaler kun boafgift i 2027, og 2026-afgiften står ved siden af", () => {
    const markup = html();
    const nu = beregnArveafgift(800_000, "soeskende", 2027);
    const foer = beregnArveafgift(800_000, "soeskende", 2026);

    expect(nu.tillaeg).toBe(0);
    expect(nu.iAlt).toBe(59_445);
    expect(Math.round(foer.iAlt)).toBe(245_866);
    expect(markup).toContain("59.445 kr i afgift");
    expect(markup).toContain("245.866 kr i afgift");
    expect(markup).toContain("Arving modtager: 740.555 kr");
  });

  test("barn-eksemplet og FAQ'en regnes med 2027-satserne", () => {
    const markup = html();
    const barn = beregnArveafgift(1_500_000, "naerme", 2027);

    expect(barn.boafgift).toBe(164_445);
    expect(eksempelBarnFor(2027).boafgift).toBe(89_445);
    expect(markup).toContain("1.096.300 kr");
    expect(markup).toContain("164.445 kr");
    expect(markup).toContain("1.335.555 kr");
    expect(markup).toContain("ca. 667.778 kr hver");
    expect(markup).toContain("afgiftsgrundlaget er 596.300 kr");
    expect(markup).toContain("modtager 910.555 kr");
  });

  test("alle procenter staves med dansk decimalkomma", () => {
    // Sats-tabellen skrev `36.25%` — et punktum i en dansk brødtekst, mens
    // metadata og resten af artiklen skrev «36,25 %». Samme tal, to sprog.
    const markup = html();

    expect(markup).not.toContain("36.25");
    expect(markup).toContain("36,25");
  });

  test("beløbene følger bundfradraget i satsfilen", async () => {
    // Mutation: står et beløb håndskrevet i brødteksten eller i metadata, er det
    // uændret, når bundfradraget flyttes, og denne port bliver rød.
    sats.arveBundfradrag = 500_000;
    vi.resetModules();
    try {
      const side = await import("./page");
      const markup = renderToStaticMarkup(side.default());
      const meta = await side.generateMetadata();

      // 1.000.000 − 500.000 = 500.000, og 15 % af det er 75.000.
      expect((meta.title as { absolute: string }).absolute).toBe(
        "Arveafgift 2027: 1 mio. kr. til børn koster 75.000 kr.",
      );
      expect(meta.description).toContain("Bundfradrag på 500.000 kr");
      expect(markup).toContain("Bundfradrag: −500.000 kr");
      expect(markup).toContain("afgiftsgrundlaget er 500.000 kr");
      // Søskende-eksemplet: 800.000 − 500.000 = 300.000 grundlag, 45.000 boafgift.
      expect(markup).toContain("Afgiftspliktigt beløb: 300.000 kr");
      expect(markup).toContain("Boafgift (15 %): 45.000 kr");
      expect(markup).not.toContain("403.700");
    } finally {
      sats.arveBundfradrag = 403_700;
      vi.resetModules();
    }
  });

  test("de tre dokumenterede fejl er væk", () => {
    const markup = html();

    // 1) eksemplet tog 25 % af afgiftsgrundlaget i stedet for resten efter boafgift
    expect(markup).not.toContain("86.636");
    expect(markup).not.toContain("147.791");
    expect(markup).not.toContain("652.209");
    // 2) tabellen sagde "15 % + 25 %" uden at gøre grundlaget for tillægsafgiften klart
    expect(markup).toContain("% af beløbet efter boafgift");
    // 3) gaver over grænsen blev deklareret som "15 % gaveafgift" uden kilde
    expect(markup).not.toContain("15% gaveafgift");
  });

  test("artiklen linker til beregneren tidligt, og siden linker tilbage", () => {
    const markup = html();
    const firstCta = markup.indexOf('href="/arveafgift"');
    const thirdSection = markup.indexOf("Sådan beregnes arveafgiften");

    expect(firstCta).toBeGreaterThan(-1);
    expect(firstCta).toBeLessThan(thirdSection);
  });
});
