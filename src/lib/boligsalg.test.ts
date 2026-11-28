import { describe, test, expect } from "vitest";
import { beregnBoligsalg, DEFAULT_VALUES, oprundTil100 } from "./boligsalg";

describe("beregnBoligsalg", () => {
  test("returns null for invalid (zero) salgspris", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 0 });
    expect(result).toBeNull();
  });

  test("returns null for invalid (negative) salgspris", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: -100 });
    expect(result).toBeNull();
  });

  test("returns null for NaN salgspris", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: NaN });
    expect(result).toBeNull();
  });

  test("calculates net proceeds correctly with default values (3M DKK, 4% mægler)", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 3000000 });
    expect(result).not.toBeNull();
    expect(result!.nettoProvenu).toBeGreaterThan(0);
    expect(result!.samledeOmkostninger).toBeGreaterThan(0);
    // Mægler: 4% of 3M = 120,000
    expect(result!.poster.find((p) => p.navn === "Ejendomsmægler")!.beloeb).toBe(120000);
  });

  test("uses fixed mægler fee when type is 'fast'", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 5000000, maeglerType: "fast", maeglerFast: 50000 });
    expect(result!.poster.find((p) => p.navn === "Ejendomsmægler")!.beloeb).toBe(50000);
  });

  test("tinglysning is not included when tinglysningInkluderet is false", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 3000000, tinglysningInkluderet: false });
    expect(result!.poster.find((p) => p.navn.startsWith("Tinglysning"))).toBeUndefined();
  });

  test("includes tinglysning when enabled with nyBoligPris", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 3000000, nyBoligPris: 3500000, tinglysningInkluderet: true });
    expect(result!.poster.find((p) => p.navn.startsWith("Tinglysning"))).toBeDefined();
    expect(result!.samledeOmkostninger).toBeGreaterThan(0);
  });

  test("uses the 2026 pant rate of 1,25 % (down from 1,45 %)", () => {
    // 3.500.000 kr: skøde 0,6 % + 1.850 = 22.850; pant 1,25 % af 80 % + 1.825 = 36.825.
    // With the old 1,45 % the pant part would have been 42.425.
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 3000000, nyBoligPris: 3500000, tinglysningInkluderet: true });
    const post = result!.poster.find((p) => p.navn.startsWith("Tinglysning"))!;
    expect(post.beloeb).toBeCloseTo(22_850 + 36_825, 6);
  });

  test("rounds the percentage part up to the nearest 100 kr.", () => {
    // 2.505.000 kr: skøde 0,6 % = 15.030 → 15.100 + 1.850 = 16.950;
    // pant 1,25 % af 2.004.000 = 25.050 → 25.100 + 1.825 = 26.925 (not 26.875).
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 3000000, nyBoligPris: 2_505_000, tinglysningInkluderet: true });
    const post = result!.poster.find((p) => p.navn.startsWith("Tinglysning"))!;
    expect(post.beloeb).toBe(16_950 + 26_925);
  });

  test("does not round an exact hundred up", () => {
    expect(oprundTil100(20_000.000000004)).toBe(20_000);
    expect(oprundTil100(25_050)).toBe(25_100);
    // 0,6 % af 1.666.667 kr. = 10.000,002 kr.: en reel brøkdel runder op.
    expect(oprundTil100(0.006 * 1_666_667)).toBe(10_100);
    expect(oprundTil100(10_000.01)).toBe(10_100);
    expect(oprundTil100(0)).toBe(0);
  });

  test("does not include tinglysning when nyBoligPris is 0", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 3000000, nyBoligPris: 0, tinglysningInkluderet: true });
    expect(result!.poster.find((p) => p.navn.startsWith("Tinglysning"))).toBeUndefined();
  });

  test("includes 'Andre udgifter' when > 0", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 3000000, andre: 5000 });
    expect(result!.poster.find((p) => p.navn === "Andre udgifter")!.beloeb).toBe(5000);
  });

  test("omits 'Andre udgifter' when 0", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 3000000, andre: 0 });
    expect(result!.poster.find((p) => p.navn === "Andre udgifter")).toBeUndefined();
  });

  test("net proceeds = sales price - total costs", () => {
    const input = { ...DEFAULT_VALUES, salgspris: 2500000, maeglerType: "fast" as const, maeglerFast: 35000, andre: 0 };
    const result = beregnBoligsalg(input);
    expect(result!.nettoProvenu).toBe(2500000 - result!.samledeOmkostninger);
  });

  test("fordelinger sorted by amount descending", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 3000000, andre: 5000 });
    expect(result!.fordelinger[0].beloeb).toBeGreaterThanOrEqual(result!.fordelinger[1].beloeb);
  });

  test("high sales price still works", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 10000000 });
    expect(result).not.toBeNull();
    expect(result!.nettoProvenu).toBeGreaterThan(0);
  });

  test("low sales price still works", () => {
    const result = beregnBoligsalg({ ...DEFAULT_VALUES, salgspris: 500000 });
    expect(result).not.toBeNull();
    expect(result!.nettoProvenu).toBeLessThan(500000);
  });
});