import { describe, expect, test } from "vitest";
import { satserFor } from "./satser";
import { antalAarTidligPension, anciennitetsKrav, beregnTidligPension } from "./tidlig-pension";

const S27 = satserFor(2027).tidligPension;

describe("anciennitetskrav efter årgang (§ 26 h og borger.dk's skema)", () => {
  test.each([
    ["1960-06-15", 61, [42, 43, 44]],
    ["1962-12-31", 61, [42, 43, 44]],
    ["1963-01-01", 61, [41, 42, 43, 44]],
    ["1965-12-31", 61, [41, 42, 43, 44]],
    ["1966-01-01", 62, [43, 44, 45]],
    ["1968-12-31", 62, [43, 44, 45]],
    ["1969-01-01", 63, [44, 45, 46]],
  ] as const)("født %s: opgøres ved %i år, krav %j", (foedt, alder, krav) => {
    const k = anciennitetsKrav(foedt)!;
    expect(k.opgoerelsesalder).toBe(alder);
    expect(k.krav).toEqual(krav);
    expect(k.foreloebig).toBe(false);
  });

  test("1971 og senere følger pensionsalderen (70 år) og er foreløbigt", () => {
    expect(anciennitetsKrav("1975-06-15")).toEqual({ krav: [45, 46, 47], opgoerelsesalder: 64, foreloebig: true });
  });

  test("født før 1. juli 1955 er ikke omfattet", () => {
    expect(anciennitetsKrav("1955-06-30")).toBeNull();
    expect(anciennitetsKrav("1955-07-01")?.krav).toEqual([42, 43, 44]);
  });
});

describe("borger.dk's eksempler for en med folkepensionsalder 67", () => {
  const foedt = "1960-06-15";
  test.each([
    [41, 0, null],
    [42, 1, "2026-07-01"],
    [43, 2, "2025-07-01"],
    [44, 3, "2024-07-01"],
    [47, 3, "2024-07-01"],
  ] as const)("%i års anciennitet giver %i år", (anciennitet, aar, fra) => {
    const r = beregnTidligPension({ foedselsdato: foedt, anciennitet, satser: S27 })!;
    expect(r.antalAar).toBe(aar);
    expect(r.tidligPensionFra).toBe(fra);
    expect(r.folkepensionFra).toBe("2027-07-01");
  });

  test("kun hele år tæller: 42,232 år er 42 år", () => {
    expect(antalAarTidligPension(42.232, [42, 43, 44])).toBe(1);
    expect(antalAarTidligPension(41.99, [42, 43, 44])).toBe(0);
  });

  test("ansøgning fra 6 år før folkepensionsalderen, og hvor meget der mangler", () => {
    const r = beregnTidligPension({ foedselsdato: foedt, anciennitet: 42, satser: S27 })!;
    expect(r.kanSoegeFra).toBe("2021-06-15");
    expect(r.manglerTilNaeste).toBe(1);
  });

  test("født 1964 kan søge 7 år før", () => {
    const r = beregnTidligPension({ foedselsdato: "1964-02-10", anciennitet: 44, satser: S27 })!;
    expect(r.pensionsalderTekst).toBe("68 år");
    expect(r.kanSoegeFra).toBe("2025-02-10");
  });

  // borger.dk's tables for 1963-1965: first possible year, 24/12-2026.
  test.each([
    ["1963-06-15", 40, 0, null],
    ["1963-06-15", 41, 1, "2030-07-01"],
    ["1963-06-15", 42, 2, "2029-07-01"],
    ["1963-06-15", 43, 3, "2028-07-01"],
    ["1963-06-15", 44, 4, "2027-07-01"],
    ["1964-06-15", 44, 4, "2028-07-01"],
    ["1965-06-15", 44, 4, "2029-07-01"],
    ["1965-06-15", 47, 4, "2029-07-01"],
  ] as const)("født %s med %i års anciennitet: %i år", (foedt, anciennitet, aar, fra) => {
    const r = beregnTidligPension({ foedselsdato: foedt, anciennitet, satser: S27 })!;
    expect(r.antalAar).toBe(aar);
    expect(r.tidligPensionFra).toBe(fra);
    expect(r.manglerTilNaeste).toBe(aar === 4 ? null : 1);
  });
});

describe("beløb og modregning (VEJ 10334 tabel 20 og 21, §§ 32 e og 32 h)", () => {
  test("fuld sats 19.148 kr. om måneden i 2027 og 15.650 kr. i 2026", () => {
    expect(S27.maanedsbeloeb).toBe(19_148);
    expect(satserFor(2026).tidligPension.maanedsbeloeb).toBe(15_650);
  });

  test("arbejdsindkomst over 29.000 kr. om året nedsætter med 64 %", () => {
    const r = beregnTidligPension({ foedselsdato: "1966-05-01", anciennitet: 44, arbejdsindkomst: 50_000, satser: S27 })!;
    expect(r.nedsaettelseArbejde).toBe(1_120);
    expect(r.udbetalingMaaned).toBe(18_028);
    expect(r.iAlt).toBe(18_028 * 12 * 2);
  });

  test("pensionsformue: 5 % af depotet over bundfradraget trækkes fra", () => {
    const lav = beregnTidligPension({ foedselsdato: "1966-05-01", anciennitet: 45, pensionsdepot: 2_400_000, satser: S27 })!;
    expect(lav.nedsaettelsePension).toBe(0);
    const hoej = beregnTidligPension({ foedselsdato: "1966-05-01", anciennitet: 45, pensionsdepot: 3_000_000, satser: S27 })!;
    // 150.000 - 121.200 = 28.800 om året = 2.400 om måneden.
    expect(hoej.nedsaettelsePension).toBe(2_400);
    expect(hoej.udbetalingMaaned).toBe(16_748);
  });

  test("livsvarige pensioner tæller med 80 %", () => {
    const r = beregnTidligPension({ foedselsdato: "1966-05-01", anciennitet: 45, livsvarigYdelse: 200_000, satser: S27 })!;
    // 160.000 - 121.200 = 38.800 om året.
    expect(r.nedsaettelsePension).toBe(Math.round(38_800 / 12));
  });

  test("udbetalingen bliver aldrig negativ, og uden ret er den 0", () => {
    expect(
      beregnTidligPension({ foedselsdato: "1966-05-01", anciennitet: 45, arbejdsindkomst: 1_000_000, satser: S27 })
        ?.udbetalingMaaned
    ).toBe(0);
    expect(beregnTidligPension({ foedselsdato: "1966-05-01", anciennitet: 40, satser: S27 })?.udbetalingMaaned).toBe(0);
  });
});
