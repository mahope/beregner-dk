import { describe, expect, test } from "vitest";
import { beregnFoertidspension, foertidspensionBortfald } from "./foertidspension";
import { satserFor } from "./satser";

const S26 = satserFor(2026).foertidspension;
const S27 = satserFor(2027).foertidspension;

describe("satser (VEJ 9336 for 2026 og VEJ 10334 for 2027, tabel 5 og 6)", () => {
  test("fuld førtidspension pr. måned: 22.053/18.745 kr. (2026) og 22.527/19.148 kr. (2027)", () => {
    expect([S26.fuldEnlig / 12, S26.fuldSamlevende / 12]).toEqual([22_053, 18_745]);
    expect([S27.fuldEnlig / 12, S27.fuldSamlevende / 12]).toEqual([22_527, 19_148]);
  });

  test("partnerens indkomst tæller mellem 306.084 og 620.084 kr. i 2027 (borger.dk)", () => {
    expect(S27.fradragPartnerIkkePensionist + S27.maksPartnerIkkePensionist).toBe(620_084);
    expect(S26.fradragPartnerIkkePensionist + S26.maksPartnerIkkePensionist).toBe(604_332);
  });
});

describe("borger.dk's grænser for, hvornår førtidspensionen bortfalder (2026)", () => {
  test("enlig: 976.300 kr.", () => {
    expect(foertidspensionBortfald(S26, "enlig")).toBe(976_300);
    expect(beregnFoertidspension({ civilstand: "enlig", egenIndkomst: 976_300, satser: S26 })?.pensionAar).toBe(0);
    // 100 kr. under grænsen er der stadig 6 kr. om året tilbage.
    expect(beregnFoertidspension({ civilstand: "enlig", egenIndkomst: 976_200, satser: S26 })?.pensionAar).toBe(6);
  });

  test("gift med en pensionist: 1.649.000 kr. (15 % nedsættelse)", () => {
    expect(foertidspensionBortfald(S26, "partnerPensionist")).toBe(1_649_000);
  });

  test("gift med en, der ikke er pensionist: 899.200 kr.", () => {
    expect(foertidspensionBortfald(S26, "partnerIkkePensionist")).toBe(899_200);
  });

  test("2027 efter lovens formel", () => {
    // borger.dk skrev 29/11-2026 997.200 / 1.684.500 / 918.600 kr.; lovens
    // formel med VEJ 10334's beløb giver tallene nedenfor.
    expect(foertidspensionBortfald(S27, "enlig")).toBe(997_600);
    expect(foertidspensionBortfald(S27, "partnerPensionist")).toBe(1_685_200);
    expect(foertidspensionBortfald(S27, "partnerIkkePensionist")).toBe(919_300);
  });
});

describe("modregning (lov om social pension §§ 32 a og 32 c)", () => {
  test("enlig: 30 % af indkomsten over fradraget", () => {
    const r = beregnFoertidspension({ civilstand: "enlig", egenIndkomst: 150_000, satser: S27 })!;
    expect(r.indtaegtsgrundlag).toBe(53_500);
    expect(r.nedsaettelse).toBe(16_050);
    expect(r.pensionAar).toBe(254_274);
    expect(r.pensionMaaned).toBe(21_190);
  });

  test("indkomsten rundes ned til hele 100 kr.", () => {
    const r = beregnFoertidspension({ civilstand: "enlig", egenIndkomst: 150_099, satser: S27 })!;
    expect(r.samletIndkomst).toBe(150_000);
  });

  test("indkomst under fradraget giver fuld pension", () => {
    const r = beregnFoertidspension({ civilstand: "enlig", egenIndkomst: 90_000, satser: S27 })!;
    expect(r.pensionAar).toBe(S27.fuldEnlig);
  });

  test("partner, der ikke er pensionist: fradrag på partnerens indkomst og loft", () => {
    const lav = beregnFoertidspension({
      civilstand: "samlevende", egenIndkomst: 0, partnerIndkomst: 300_000, satser: S27,
    })!;
    expect(lav.partnerMedregnet).toBe(0);
    expect(lav.pensionAar).toBe(S27.fuldSamlevende);

    const hoej = beregnFoertidspension({
      civilstand: "samlevende", egenIndkomst: 100_000, partnerIndkomst: 800_000, satser: S27,
    })!;
    expect(hoej.partnerMedregnet).toBe(314_000);
    // (100.000 + 314.000 - 153.300) × 30 % = 78.210
    expect(hoej.nedsaettelse).toBeCloseTo(78_210, 6);
    expect(hoej.pensionAar).toBe(229_776 - 78_210);
  });

  test("partner, der er pensionist: 15 % og loft på 474.800 kr.", () => {
    const r = beregnFoertidspension({
      civilstand: "samlevende", partnerPensionist: true, egenIndkomst: 100_000, partnerIndkomst: 600_000, satser: S27,
    })!;
    expect(r.partnerMedregnet).toBe(474_800);
    expect(r.nedsaettelsePct).toBe(0.15);
    // (574.800 - 153.300) × 15 % = 63.225
    expect(r.pensionAar).toBe(229_776 - 63_225);
  });

  test("bortfaldsgrænsen for egen indkomst trækker partnerens bidrag fra", () => {
    const r = beregnFoertidspension({
      civilstand: "samlevende", egenIndkomst: 0, partnerIndkomst: 400_000, satser: S26,
    })!;
    expect(r.partnerMedregnet).toBe(101_668);
    expect(r.bortfaldVedEgenIndkomst).toBe(899_200 - 101_668);
  });

  test("negativ indkomst afvises", () => {
    expect(beregnFoertidspension({ civilstand: "enlig", egenIndkomst: -5, satser: S27 })).toBeNull();
  });
});
