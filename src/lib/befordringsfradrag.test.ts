import { describe, test, expect } from "vitest";
import { beregnBefordringsfradrag } from "./befordringsfradrag";
import { SATSER_2026 } from "./satser-2026";

const base = () => ({
  kmPerDag: 60,
  arbejdsdagePerAar: 225,
  yderkommune: false,
  broStorebaeltTureAar: 0,
  broOeresundTureAar: 0,
  broOffentlig: false,
  indkomstFørAms: 300000,
});

describe("beregnBefordringsfradrag", () => {
  test("returns null for negative km", () => {
    expect(beregnBefordringsfradrag({ ...base(), kmPerDag: -1 })).toBeNull();
  });

  test("returns null for negative arbejdsdage", () => {
    expect(beregnBefordringsfradrag({ ...base(), arbejdsdagePerAar: -1 })).toBeNull();
  });

  test("returns null for arbejdsdage over 365", () => {
    expect(beregnBefordringsfradrag({ ...base(), arbejdsdagePerAar: 366 })).toBeNull();
  });

  test("returns null for negative income", () => {
    expect(beregnBefordringsfradrag({ ...base(), indkomstFørAms: -1 })).toBeNull();
  });

  test("zero fradrag when under 24 km", () => {
    const r = beregnBefordringsfradrag({ ...base(), kmPerDag: 12 })!;
    expect(r.fradraegPerAar).toBe(0);
    expect(r.note).toBeTruthy();
  });

  test("24 km gives no fradrag (bundgrænse)", () => {
    const r = beregnBefordringsfradrag({ ...base(), kmPerDag: 24 })!;
    expect(r.fradraegPerAar).toBe(0);
  });

  test("60 km standard: 36 km × 3,17 kr × 225 dage", () => {
    const r = beregnBefordringsfradrag(base())!;
    const expected = 36 * 3.17 * 225;
    expect(r.almFradragPerAar).toBeCloseTo(expected, 0);
    expect(r.ekstraFradragPerAar).toBeGreaterThan(0);
  });

  test("150 km: 96 km × 3,17 + 30 km × 1,59 × 225", () => {
    const r = beregnBefordringsfradrag({ ...base(), kmPerDag: 150 })!;
    const expected = (96 * 3.17 + 30 * 1.59) * 225;
    expect(r.almFradragPerAar).toBeCloseTo(expected, 0);
  });

  test("yderkommune uses 3,51 kr/km for all", () => {
    const r = beregnBefordringsfradrag({ ...base(), yderkommune: true })!;
    const expected = 36 * 3.51 * 225;
    expect(r.almFradragPerAar).toBeCloseTo(expected, 0);
    expect(r.note).toBeTruthy();
  });

  test("yderkommune over 120 km uses 3,51 for all km", () => {
    const r = beregnBefordringsfradrag({ ...base(), kmPerDag: 150, yderkommune: true })!;
    const expected = 126 * 3.51 * 225;
    expect(r.almFradragPerAar).toBeCloseTo(expected, 0);
  });

  test("Storebæltsbro tilføjes pr. tur", () => {
    const r = beregnBefordringsfradrag({ ...base(), broStorebaeltTureAar: 100 })!;
    expect(r.almFradragPerAar).toBeCloseTo(36 * 3.17 * 225 + 100 * 110, 0);
  });

  test("bro offentlig transport uses lower sats", () => {
    const r = beregnBefordringsfradrag({ ...base(), broStorebaeltTureAar: 100, broOffentlig: true })!;
    expect(r.almFradragPerAar).toBeCloseTo(36 * 3.17 * 225 + 100 * 15, 0);
  });

  test("Øresundsbro tilføjes", () => {
    const r = beregnBefordringsfradrag({ ...base(), broOeresundTureAar: 100 })!;
    expect(r.almFradragPerAar).toBeCloseTo(36 * 3.17 * 225 + 100 * 50, 0);
  });

  test("begge broer kan kombineres", () => {
    const r = beregnBefordringsfradrag({ ...base(), broStorebaeltTureAar: 50, broOeresundTureAar: 50 })!;
    expect(r.almFradragPerAar).toBeCloseTo(36 * 3.17 * 225 + 50 * 110 + 50 * 50, 0);
  });

  test("ekstra fradrag er 64 % af kørselsfradraget ved lav indkomst", () => {
    const r = beregnBefordringsfradrag({ ...base(), indkomstFørAms: 200000 })!;
    expect(r.ekstraFradragPerAar).toBeCloseTo(36 * 3.17 * 225 * 0.64, 1);
  });

  test("ekstra fradrag loftes ved 30.800 kr", () => {
    const r = beregnBefordringsfradrag({ ...base(), kmPerDag: 120, indkomstFørAms: 200000 })!;
    // 96 km × 3,17 × 225 × 64 % = 43.822 kr > loft
    expect(r.ekstraFradragPerAar).toBe(30800);
  });

  test("ekstra fradrag ignorerer brofradrag", () => {
    const r = beregnBefordringsfradrag({ ...base(), broStorebaeltTureAar: 100 })!;
    expect(r.ekstraFradragPerAar).toBeCloseTo(36 * 3.17 * 225 * 0.64, 1);
  });

  test("ekstra fradrag aftrappes over 341.500 kr", () => {
    const r = beregnBefordringsfradrag({ ...base(), indkomstFørAms: 370000 })!;
    // 28 fulde tusinder over grænsen: 64 - 28 × 1,28 = 28,16 %
    expect(r.ekstraFradragPerAar).toBeCloseTo(36 * 3.17 * 225 * 0.2816, 1);
  });

  test("ekstra fradrag er fuldt ved præcis 341.500 kr", () => {
    const r = beregnBefordringsfradrag({ ...base(), indkomstFørAms: 341500 })!;
    expect(r.ekstraFradragPerAar).toBeCloseTo(36 * 3.17 * 225 * 0.64, 1);
  });

  test("no ekstra fradrag at or above income threshold", () => {
    const r = beregnBefordringsfradrag({ ...base(), indkomstFørAms: 391500 })!;
    expect(r.ekstraFradragPerAar).toBe(0);
  });

  test("skattevaerdi is computed as fradrag × kommuneskat", () => {
    const r = beregnBefordringsfradrag(base())!;
    const expected = r.fradraegPerAar * SATSER_2026.kommuneskatSnit;
    expect(r.skattevaerdi).toBeCloseTo(expected, 0);
  });

  test("0 arbejdsdage giver 0 fradrag", () => {
    const r = beregnBefordringsfradrag({ ...base(), arbejdsdagePerAar: 0 })!;
    expect(r.almFradragPerAar).toBe(0);
  });
});

// BEK nr. 1008 af 17/11-2026 og skat.dk (2027): 2,44 / 1,22 / 2,70 kr. pr. km,
// ekstra fradrag højst 15.400 kr., aftrapning fra 351.500 til 401.500 kr.
describe("beregnBefordringsfradrag 2026 mod 2027", () => {
  test("60 km i 225 dage: 2026 giver 36 × 3,17, 2027 giver 36 × 2,44", () => {
    const r26 = beregnBefordringsfradrag({ ...base(), aar: 2026 })!;
    const r27 = beregnBefordringsfradrag({ ...base(), aar: 2027 })!;
    expect(r26.almFradragPerAar).toBeCloseTo(25677, 2);
    expect(r27.almFradragPerAar).toBeCloseTo(19764, 2);
    expect(r26.ekstraFradragPerAar).toBeCloseTo(16433.28, 2);
    expect(r27.ekstraFradragPerAar).toBeCloseTo(12648.96, 2);
  });

  test("150 km: over 120 km falder satsen fra 1,59 til 1,22, og loftet halveres", () => {
    const r26 = beregnBefordringsfradrag({ ...base(), kmPerDag: 150, aar: 2026 })!;
    const r27 = beregnBefordringsfradrag({ ...base(), kmPerDag: 150, aar: 2027 })!;
    expect(r26.almFradragPerAar).toBeCloseTo(79204.5, 2);
    expect(r27.almFradragPerAar).toBeCloseTo(60939, 2);
    expect(r26.ekstraFradragPerAar).toBe(30800);
    expect(r27.ekstraFradragPerAar).toBe(15400);
  });

  test("yderkommune: 3,51 i 2026 og 2,70 i 2027 for alle km over 24", () => {
    const r26 = beregnBefordringsfradrag({ ...base(), kmPerDag: 150, yderkommune: true, aar: 2026 })!;
    const r27 = beregnBefordringsfradrag({ ...base(), kmPerDag: 150, yderkommune: true, aar: 2027 })!;
    expect(r26.almFradragPerAar).toBeCloseTo(126 * 3.51 * 225, 2);
    expect(r27.almFradragPerAar).toBeCloseTo(126 * 2.7 * 225, 2);
  });

  test("aftrapningen starter ved 341.500 kr. i 2026 og 351.500 kr. i 2027", () => {
    const r26 = beregnBefordringsfradrag({ ...base(), kmPerDag: 150, indkomstFørAms: 361500, aar: 2026 })!;
    const r27 = beregnBefordringsfradrag({ ...base(), kmPerDag: 150, indkomstFørAms: 361500, aar: 2027 })!;
    // 2026: 20 tusinder over, loft 30.800 × 0,6. 2027: 10 tusinder over, loft 15.400 × 0,8.
    expect(r26.ekstraFradragPerAar).toBeCloseTo(18480, 2);
    expect(r27.ekstraFradragPerAar).toBeCloseTo(12320, 2);
  });

  test("intet ekstra fradrag fra 401.500 kr. i 2027, men stadig under 391.500 kr. i 2026", () => {
    expect(beregnBefordringsfradrag({ ...base(), indkomstFørAms: 401500, aar: 2027 })!.ekstraFradragPerAar).toBe(0);
    expect(beregnBefordringsfradrag({ ...base(), indkomstFørAms: 395000, aar: 2027 })!.ekstraFradragPerAar).toBeGreaterThan(0);
    expect(beregnBefordringsfradrag({ ...base(), indkomstFørAms: 395000, aar: 2026 })!.ekstraFradragPerAar).toBe(0);
  });
});
