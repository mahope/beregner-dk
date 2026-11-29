import { describe, it, expect } from "vitest";
import { KOMMUNER, KOMMUNER_ANTAL, KOMMUNER_KILDE, KOMMUNER_SNIT, kommunerFor, kommunerSnitFor } from "./kommuner";
import { GRUNDSKYLD_KOMMUNER } from "./ejendomsvaerdiskat";

const find = (navn: string) => KOMMUNER.find((k) => k.navn === navn);

describe("KOMMUNER (svmn.dk's 2026-regneark)", () => {
  it("har alle 98 kommuner én gang", () => {
    expect(KOMMUNER_ANTAL).toBe(98);
    expect(new Set(KOMMUNER.map((k) => k.navn)).size).toBe(98);
  });

  // Fem kendte kommuner, aflæst i kommuneskattesatser_2026.xlsx 28/11-2026.
  // De gamle tal i koden (fx København 23,80, Gentofte 22,80) fejler her.
  it.each([
    ["København", 23.39, 0.8],
    ["Gentofte", 24.14, 0.38],
    ["Frederiksberg", 24.5, 0.5],
    ["Aarhus", 24.52, 0.74],
    ["Læsø", 26.3, 1.3],
  ])("%s har kommuneskat %d og kirkeskat %d", (navn, kommuneskat, kirkeskat) => {
    const k = find(navn);
    expect(k).toBeDefined();
    expect(k!.kommuneskat).toBeCloseTo(kommuneskat, 2);
    expect(k!.kirkeskat).toBeCloseTo(kirkeskat, 2);
  });

  it("holder sig inden for 2026-spændet", () => {
    const k = KOMMUNER.map((x) => x.kommuneskat);
    expect(Math.min(...k)).toBeCloseTo(23.39, 2);
    expect(Math.max(...k)).toBeCloseTo(26.3, 2);
  });

  it("har kilde og verifikationsdato", () => {
    expect(KOMMUNER_KILDE.file).toMatch(/^https:\/\/svmn\.dk\//);
    expect(KOMMUNER_KILDE.verifiedAt).toBe("2026-11-28");
  });
});

describe("GRUNDSKYLD_KOMMUNER", () => {
  it("staver Ballerup rigtigt", () => {
    expect(GRUNDSKYLD_KOMMUNER.ballerup.navn).toBe("Ballerup");
  });
});

describe("kommunerSnitFor", () => {
  it("er 2026-tabellens middeltal i 2026", () => {
    expect(kommunerSnitFor(2026)).toBe(KOMMUNER_SNIT);
  });

  it("følger 2027-ændringerne, så snittet passer til tabellen det år", () => {
    // Frederikssund, Gentofte and others lower their tax in 2027.
    // Fixed value for the 2027 table (98 rows after the 2027 change list), so a
    // change to the list or the stacking shows up here.
    expect(kommunerFor(2027)).toHaveLength(98);
    expect(kommunerSnitFor(2027)).toBeCloseTo(25.457551, 6);
    expect(kommunerSnitFor(2027)).not.toBeCloseTo(KOMMUNER_SNIT, 4);
  });
});
