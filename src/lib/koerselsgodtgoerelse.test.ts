import { describe, expect, test } from "vitest";
import { AKTIVT_AAR } from "./aktivt-aar";
import { beregnKoerselsgodtgoerelse, bilGodtgoerelse, eksempelTabel, standardAar } from "./koerselsgodtgoerelse";
import { KOERSELSGODTGOERELSE, koerselSats } from "./satser-koerselsgodtgoerelse";

describe("satser (skat.dk, læst 2026-11-28)", () => {
  test("2026 og 2027 som Skatterådet har fastsat dem", () => {
    expect(koerselSats(2026)).toEqual({ bilHoej: 3.94, bilLav: 2.28, cykel: 0.64 });
    expect(koerselSats(2027)).toEqual({ bilHoej: 4.13, bilLav: 2.44, cykel: 0.65 });
    expect(KOERSELSGODTGOERELSE.kmGraense).toBe(20000);
    expect(KOERSELSGODTGOERELSE.source).toMatch(/^https:\/\/skat\.dk\//);
    expect(KOERSELSGODTGOERELSE.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("standardåret er sitets aktive satsår", () => {
    expect(standardAar()).toBe(AKTIVT_AAR);
  });
});

describe("bilGodtgoerelse", () => {
  test("under grænsen: alt til høj sats", () => {
    const r = bilGodtgoerelse(15000, 2026);
    expect(r).toEqual({ kmHoej: 15000, kmLav: 0, beloebHoej: 59100, beloebLav: 0 });
  });

  test("over grænsen: de første 20.000 km høj sats, resten lav", () => {
    const r = bilGodtgoerelse(25000, 2027);
    expect(r.kmHoej).toBe(20000);
    expect(r.kmLav).toBe(5000);
    expect(r.beloebHoej + r.beloebLav).toBeCloseTo(82600 + 12200, 6);
  });

  test("km der allerede er kørt i år flytter grænsen", () => {
    const r = bilGodtgoerelse(1000, 2026, 19500);
    expect(r.kmHoej).toBe(500);
    expect(r.kmLav).toBe(500);
    expect(r.beloebHoej + r.beloebLav).toBeCloseTo(500 * 3.94 + 500 * 2.28, 6);
  });
});

describe("beregnKoerselsgodtgoerelse", () => {
  test("pr. tur, pr. måned og pr. år for bil under grænsen", () => {
    const r = beregnKoerselsgodtgoerelse({ aar: 2026, koeretoej: "bil", kmPrTur: 50, turePrMaaned: 10, maaneder: 12 })!;
    expect(r.kmPrAar).toBe(6000);
    expect(r.prAar).toBeCloseTo(23640, 6);
    expect(r.prMaaned).toBeCloseTo(1970, 6);
    expect(r.prTur).toBeCloseTo(197, 6);
    expect(r.prTurHoejSats).toBeCloseTo(197, 6);
    expect(r.graenseMaaned).toBeNull();
  });

  test("over grænsen falder gennemsnittet pr. tur, og grænsemåneden findes", () => {
    // 2.500 km om måneden: efter 8 måneder er der kørt præcis 20.000 km, så måned 9 er den første med lav sats.
    const r = beregnKoerselsgodtgoerelse({ aar: 2027, koeretoej: "bil", kmPrTur: 250, turePrMaaned: 10, maaneder: 12 })!;
    expect(r.kmPrAar).toBe(30000);
    expect(r.kmHoej).toBe(20000);
    expect(r.kmLav).toBe(10000);
    expect(r.prAar).toBeCloseTo(20000 * 4.13 + 10000 * 2.44, 6);
    expect(r.prTur).toBeLessThan(r.prTurHoejSats);
    expect(r.graenseMaaned).toBe(9);
  });

  test("allerede over grænsen før start giver grænsemåned 0, ikke måned 1", () => {
    const r = beregnKoerselsgodtgoerelse({ aar: 2026, koeretoej: "bil", kmPrTur: 50, turePrMaaned: 8, maaneder: 12, alleredeKoert: 25000 })!;
    expect(r.kmHoej).toBe(0);
    expect(r.kmLav).toBe(4800);
    expect(r.graenseMaaned).toBe(0);
  });

  test("lige under grænsen før start passeres den i måned 1", () => {
    const r = beregnKoerselsgodtgoerelse({ aar: 2026, koeretoej: "bil", kmPrTur: 50, turePrMaaned: 8, maaneder: 12, alleredeKoert: 19900 })!;
    expect(r.kmHoej).toBe(100);
    expect(r.graenseMaaned).toBe(1);
  });

  test("cykel har én sats uden km-grænse", () => {
    const r = beregnKoerselsgodtgoerelse({ aar: 2027, koeretoej: "cykel", kmPrTur: 10, turePrMaaned: 20, maaneder: 11 })!;
    expect(r.kmPrAar).toBe(2200);
    expect(r.prAar).toBeCloseTo(1430, 6);
    expect(r.prMaaned).toBeCloseTo(130, 6);
    expect(r.sats.lav).toBeNull();
  });

  test("tomme eller ugyldige felter giver intet resultat", () => {
    const base = { aar: 2026 as const, koeretoej: "bil" as const, kmPrTur: 50, turePrMaaned: 10, maaneder: 12 };
    expect(beregnKoerselsgodtgoerelse({ ...base, kmPrTur: 0 })).toBeNull();
    expect(beregnKoerselsgodtgoerelse({ ...base, turePrMaaned: -1 })).toBeNull();
    expect(beregnKoerselsgodtgoerelse({ ...base, maaneder: 13 })).toBeNull();
    expect(beregnKoerselsgodtgoerelse({ ...base, kmPrTur: Number.NaN })).toBeNull();
  });
});

test("eksempeltabellen bruger begge satser over 20.000 km", () => {
  const rows = eksempelTabel(2026, [10000, 30000]);
  expect(rows[0].iAlt).toBeCloseTo(39400, 6);
  expect(rows[1].iAlt).toBeCloseTo(78800 + 22800, 6);
});
