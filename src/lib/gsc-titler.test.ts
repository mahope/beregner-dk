import { describe, expect, test } from "vitest";
import { getPageData, getAvailableSlugs } from "./page-data";
import { AKTIVT_AAR } from "./aktivt-aar";

/**
 * GSC 22/10-19/11-2026: sider med høj placering og lav CTR. Hver linje er
 * søgeintentionen, titlen skal svare på.
 */
describe("titler målrettet GSC-søgninger (da)", () => {
  test("/tidszone: titlen svarer på 'hvilken tidszone er Danmark'", () => {
    const d = getPageData("tidszone", "da")!;
    expect(d.metaTitle).toBe("Tidszoner: Danmark er CET (UTC+1), sommertid CEST (UTC+2)");
    expect(d.metaTitle.length).toBeLessThanOrEqual(60);
    expect(d.ogTitle).toBe(d.metaTitle);
    expect(d.metaDescription).toContain("Hvilken tidszone er Danmark i?");
    expect(d.metaDescription.length).toBeLessThanOrEqual(160);
  });

  test("/dato: titlen dækker 'dage mellem datoer' og 'dage til jul', H1 'antal dage mellem to datoer'", () => {
    const d = getPageData("dato", "da")!;
    expect(d.metaTitle.toLowerCase()).toContain("dage mellem datoer");
    expect(d.metaTitle.toLowerCase()).toContain("dage til jul");
    expect(d.ogTitle).toBe(d.metaTitle);
    expect(d.metaTitle).not.toMatch(/1\. december/);
    expect(d.title.toLowerCase()).toContain("antal dage mellem to datoer");
  });

  test("/ugenummer: titlen svarer på 'hvilken uge er vi i'", () => {
    const d = getPageData("ugenummer", "da")!;
    expect(d.metaTitle.toLowerCase()).toContain("hvilken uge er vi i");
    expect(d.metaTitle.toLowerCase()).toContain("ugenummer");
    expect(d.metaTitle.length).toBeLessThanOrEqual(60);
  });

  test("/boligstoette: titlen matcher 'beregn boligstøtte uden login'", () => {
    const d = getPageData("boligstoette", "da")!;
    expect(d.metaTitle.toLowerCase()).toContain(`beregn boligstøtte ${AKTIVT_AAR}`);
    expect(d.metaTitle).toContain("uden login");
    expect(d.metaTitle.length).toBeLessThanOrEqual(60);
    expect(d.ogTitle).toBe(d.metaTitle);
  });

  test("/promille: titlen indeholder søgningen 'promille beregner'", () => {
    const d = getPageData("promille", "da")!;
    expect(d.metaTitle.toLowerCase()).toContain("promille beregner");
    expect(d.metaTitle.length).toBeLessThanOrEqual(60);
  });
});

describe("sider uden ændring bevarer deres titel", () => {
  // /brok fik ny titel 13/12-26 (CTR 0,2 % mod 1,2 % forventet): se page-data.test.ts.
  test.each([
    ["braendstof", "Brændstofberegner: 500 km benzin koster 450 kr."],
  ])("%s", (slug, titel) => {
    expect(getPageData(slug, "da")!.metaTitle).toBe(titel);
  });

  test("beraknare.se (se) er urørt", () => {
    expect(getPageData("tidszone", "se")!.metaTitle).toMatch(/^Tidszoner/);
    expect(getPageData("dato", "se")!.metaTitle).toContain("15 mar–25 sep = 194 dagar");
  });

  test("alle da-titler er unikke", () => {
    const set = new Map<string, string>();
    for (const slug of getAvailableSlugs("da")) {
      const t = getPageData(slug, "da")!.metaTitle;
      expect(set.has(t), `${slug} og ${set.get(t)} har samme titel "${t}"`).toBe(false);
      set.set(t, slug);
    }
  });
});
