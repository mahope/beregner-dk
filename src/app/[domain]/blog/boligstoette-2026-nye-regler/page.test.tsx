import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import BoligstoettePage, { generateMetadata } from "./page";

vi.mock("@/lib/get-locale", () => ({
  getCurrentDomainConfig: async () => ({
    baseUrl: "https://minberegner.dk",
    siteName: "MinBeregner.dk",
    ogLocale: "da_DK",
  }),
}));

describe("boligstøtte 2027 article", () => {
  test("viser officielle kilder, maksima og den officielle næste handling", () => {
    const html = renderToStaticMarkup(<BoligstoettePage />);

    expect(html).toContain("Boligstøtte 2027: standardmaksima, formue og beregning");
    expect(html).toContain("Åbn officiel beregning");
    expect(html).toContain("basisoplysninger");
    expect(html).toContain("1.216");
    expect(html).toContain("913.500");
    expect(html).toContain("Over 913.500 kr. til 1.827.100 kr.");
    expect(html).toContain("1.827.100 kr. og derover");
    expect(html).toContain("Over 1.091.100 kr. til 2.182.300 kr.");
    expect(html).toContain("standardinterval");
     expect(html).toContain("Folkepensionister og førtidspensionister før 2003");
     expect(html).toContain("Pensionsrækkerne er en ordningsafklaring");
     expect(html).toContain('scope="row"');
     expect(html).toContain('tabindex="-1"');
     expect(html).toContain("bredbånd");
     expect(html).toContain("indskud og afdrag på indskud");
     expect(html).toContain("fællesantenne");
     expect(html).toContain("leje betalt forud");
     expect(html).toContain("møbler i en møbleret bolig");
     expect(html).toContain("vaskeri");
     expect(html).toContain("forbedringer som et nyt køkken eller bad");
    expect(html).toContain("0–913.500");
    expect(html).toContain("0–1.091.100");
     expect(html).toContain("Areal og husstandens øvrige sammensætning");
     expect(html).toContain("Vil du se, hvad du har råd til i husleje?");
     expect(html).toContain("Se, hvad der er tilbage af løn og andre indkomster efter skat");
     expect(html).not.toContain("Undersøg, om boligydelse kan være den relevante ordning");
     expect(html).not.toContain("Se din disponible indkomst før skat");
     expect(html).not.toContain("113.000");
     expect(html).not.toContain("73.000");
     expect(html).not.toContain("800.000");
     expect(html).not.toContain("850.000");
     expect(html).not.toContain("1.600.000");
     expect(html).not.toContain("1.700.000");
     expect(html).not.toContain("304 kr");
  });

  test("bruger én gang site-navnet i metadata", async () => {
    const metadata = await generateMetadata();
    // `absolute` holder domænenavnet ude af `<title>` — layoutets template
    // ville ellers hænge " | MinBeregner.dk" på og løbe over Googles
    // afkortning. `title-suffix.test.ts` låser den regel for alle 27 indlæg.
    expect((metadata.title as { absolute: string }).absolute).toBe(
      "Boligstøtte 2027: Maksima, formue og beregning"
    );
    expect(metadata.openGraph?.siteName).toBe("MinBeregner.dk");
  });
});
