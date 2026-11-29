import { describe, expect, test } from "vitest";
import { beregnFleksjob, fleksTilskudBortfaldVed, maanedsloenFraTimer } from "./fleksjob";
import { satserFor } from "./satser";

/**
 * Vejledning om fleksløntilskud (VEJ nr. 9258 af 24/4-2024), afsnit 2.2.1:
 * eksemplerne regner med 2024-niveauet 19.952 kr. (maksimum) og 16.323 kr.
 * (lønindtægtsgrænse).
 */
const SATSER_2024 = {
  maksTilskudMaaned: 19_952,
  loenindtaegtsGraense: 16_323,
  nedsaettelseLav: 0.3,
  nedsaettelseHoej: 0.55,
  atpPct: 0.05,
  atpMaks: 500,
};

describe("vejledningens egne eksempler (2024-niveau)", () => {
  test("eksempel 2: 5.200 kr. inkl. 15 % pension giver 18.392 kr. i tilskud og 22.414 kr. i alt", () => {
    const r = beregnFleksjob({ loen: 5_200 / 1.15, pensionPct: 15, fuldtidsloen: 24_050, satser: SATSER_2024 })!;
    expect(Math.round(r.loenInklPension)).toBe(5_200);
    expect(r.fradragLav).toBe(1_560);
    expect(r.fradragHoej).toBe(0);
    expect(r.tilskud).toBe(18_392);
    expect(r.atp).toBe(500);
    expect(r.tilskudEfterAtp).toBe(17_892);
    expect(Math.round(r.samletIndkomst)).toBe(22_414);
  });

  test("eksempel 3: 17.333 kr. inkl. pension giver fradrag på 4.897 + 556 = 5.453 kr.", () => {
    const r = beregnFleksjob({ loen: 17_333 / 1.15, pensionPct: 15, fuldtidsloen: 32_067, satser: SATSER_2024 })!;
    expect(r.fradragLav).toBe(4_897);
    expect(r.fradragHoej).toBe(556);
    expect(r.tilskud).toBe(14_499);
    expect(r.loftNedsaettelse).toBe(0);
    // Vejledningen skriver 14.449 kr. videre i eksemplet (slåfejl for 14.499) og
    // når derfor 13.949 og 29.021 kr. Med 14.499 kr. bliver det 13.999 og 29.071 kr.
    expect(r.tilskudEfterAtp).toBe(13_999);
    expect(Math.round(r.samletIndkomst)).toBe(29_071);
  });
});

describe("2026- og 2027-satser", () => {
  test("2026: maksimum 21.600 kr. og grænse 17.672 kr. (VEJ 10246, tabel 9)", () => {
    const s = satserFor(2026).fleksjob;
    expect(s.maksTilskudMaaned).toBe(21_600);
    expect(s.loenindtaegtsGraense).toBe(17_672);
    const r = beregnFleksjob({ loen: 10_000, satser: s })!;
    expect(r).toMatchObject({ fradragLav: 3_000, tilskud: 18_600, atp: 500, samletIndkomst: 28_100 });
  });

  test("2027: maksimum er 98 % af den højeste dagpengesats (§ 123, stk. 1)", () => {
    const s = satserFor(2027);
    expect(s.fleksjob.maksTilskudMaaned).toBe(Math.round(s.dagpenge.fuldtid * 0.98));
    expect(Math.round(satserFor(2026).dagpenge.fuldtid * 0.98)).toBe(21_600);
  });

  test("lønnen over grænsen nedsætter med 55 %, og lønloftet tager resten", () => {
    const s = satserFor(2026).fleksjob;
    const r = beregnFleksjob({ loen: 20_000, fuldtidsloen: 30_000, satser: s })!;
    expect(r.fradragLav).toBe(5_302);
    expect(r.fradragHoej).toBe(1_280);
    expect(r.tilskudFoerLoft).toBe(15_018);
    expect(r.loftNedsaettelse).toBe(5_018);
    expect(r.tilskud).toBe(10_000);
    expect(r.tilskud + r.loenInklPension).toBe(30_000);
  });

  test("tilskuddet bliver aldrig negativt, og grænsen for 0 kr. passer", () => {
    const s = satserFor(2026).fleksjob;
    const graense = fleksTilskudBortfaldVed(s);
    expect(beregnFleksjob({ loen: Math.ceil(graense) + 10, satser: s })?.tilskud).toBe(0);
    expect(beregnFleksjob({ loen: graense - 100, satser: s })!.tilskud).toBeGreaterThan(0);
    expect(beregnFleksjob({ loen: 80_000, satser: s })).toMatchObject({ tilskud: 0, atp: 0 });
  });

  test("lavt tilskud giver 5 % ATP-bidrag under loftet", () => {
    const s = satserFor(2026).fleksjob;
    const r = beregnFleksjob({ loen: 40_000, satser: s })!;
    expect(r.tilskud).toBeLessThan(10_000);
    expect(r.atp).toBe(Math.round(r.tilskud * 0.05));
  });
});

test("månedsløn fra timeløn: 20 timer om ugen gange 52 delt med 12", () => {
  expect(maanedsloenFraTimer(200, 20)).toBe(17_333);
  expect(beregnFleksjob({ loen: -1, satser: SATSER_2024 })).toBeNull();
});
