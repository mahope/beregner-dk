import { describe, expect, test } from "vitest";
import { getHomeCalculatorCount } from "./home-data";
import { getOmFakta, SATS_MODULER, samlKilder, stoersteKategorier } from "./om-fakta";
import { BARSEL_2026, SATSER_2026_KILDER } from "./satser-2026";

describe("samlKilder", () => {
  // Duplicates, a URL with trailing prose, an http link, a date under a key
  // that is not a verification date, a cycle: naive code counts differently.
  const fixture = {
    A: {
      source: "https://www.skat.dk/a",
      sources: { x: "https://info.skat.dk/b — Den juridiske vejledning", y: "https://www.skat.dk/a" },
      verifiedAt: "2026-09-01",
      nested: [{ url: "https://borger.dk/c", sourcesVerifiedAt: "2026-10-05" }],
    },
    B_VERIFICERET: "2026-08-15",
    B: { gyldigFra: "2027-01-01", gammel: "http://example.dk/ikke-https", tekst: "se https://su.dk inde i en sætning" },
  } as Record<string, unknown>;
  (fixture.A as Record<string, unknown>).self = fixture;

  test("counts each https source once and ignores prose and http", () => {
    expect(samlKilder(fixture).urls).toEqual(["https://borger.dk/c", "https://info.skat.dk/b", "https://www.skat.dk/a"]);
  });

  test("groups domains by registrable domain, most used first", () => {
    expect(samlKilder(fixture).domaener).toEqual(["skat.dk", "borger.dk"]);
  });

  test("takes dates only from verification keys", () => {
    expect(samlKilder(fixture).datoer).toEqual(["2026-08-15", "2026-09-01", "2026-10-05"]);
  });
});

describe("getOmFakta", () => {
  const fakta = getOmFakta();

  test("counts every Danish calculator, as the homepage and footer do", () => {
    expect(fakta.beregnere).toBe(getHomeCalculatorCount("da"));
  });

  test("includes sources and dates that sit in the central rate module", () => {
    const { urls, datoer } = samlKilder(SATS_MODULER);
    expect(urls).toContain(SATSER_2026_KILDER.personskatteloven);
    expect(urls).toContain(BARSEL_2026.source);
    expect(datoer).toContain(SATSER_2026_KILDER.verifiedAt);
    expect(fakta.kilder).toBe(urls.length);
  });

  test("reports the verification range from the data", () => {
    const { datoer } = samlKilder(SATS_MODULER);
    expect(fakta.foersteKontrol).toBe(datoer[0]);
    expect(fakta.senestKontrolleret).toBe(datoer[datoer.length - 1]);
    expect(fakta.foersteKontrol <= fakta.senestKontrolleret).toBe(true);
    expect(fakta.senestKontrolleret).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("lists only official Danish domains", () => {
    expect(fakta.domaener.length).toBeGreaterThan(3);
    for (const d of fakta.domaener) expect(d).toMatch(/\.dk$/);
  });
});

describe("stoersteKategorier", () => {
  test("returns the largest categories in descending order", () => {
    const top = stoersteKategorier(5);
    expect(top).toHaveLength(5);
    const antal = top.map((k) => k.antal);
    expect([...antal].sort((a, b) => b - a)).toEqual(antal);
    expect(stoersteKategorier(20).slice(0, 5)).toEqual(top);
  });
});
