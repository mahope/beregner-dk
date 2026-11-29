import { describe, expect, test } from "vitest";
import {
  atLeastOneFaceProbability,
  cryptoSource,
  decodeNamesFragment,
  diceSumTable,
  drawNumbers,
  drawWinners,
  encodeNamesFragment,
  flipCoin,
  parseNames,
  randomInt,
  type RandomSource,
  rejectionLimit,
  rollDice,
  rotationForWinner,
  sameSideStreakProbability,
  seededSource,
  segmentAtPointer,
  shuffle,
  TILFAELDIG_FAKTA,
} from "./tilfaeldig";

/**
 * Pearson's chi-square statistic for observed counts against a uniform
 * expectation.
 */
function chiSquare(counts: number[]): number {
  const total = counts.reduce((a, b) => a + b, 0);
  const expected = total / counts.length;
  return counts.reduce((sum, c) => sum + (c - expected) ** 2 / expected, 0);
}

/**
 * Critical values at p = 0,001 (df = categories - 1). With a fixed seed the
 * test is deterministic; a biased generator lands far above these.
 */
const CHI_CRITICAL_0_001: Record<number, number> = { 1: 10.83, 2: 13.82, 5: 20.52, 6: 22.46, 9: 27.88 };

/** A source that plays back fixed values, then fails loudly. */
function scripted(values: number[]): RandomSource & { calls: () => number } {
  let i = 0;
  const source = (() => {
    if (i >= values.length) throw new Error("scripted source ran out");
    return values[i++];
  }) as RandomSource & { calls: () => number };
  source.calls = () => i;
  return source;
}

describe("randomInt: uden skævhed", () => {
  test("rejectionLimit er altid et helt multiplum af intervallet", () => {
    for (const range of [2, 3, 6, 7, 10, 37, 1000, 999_999, 2 ** 31 + 1]) {
      const limit = rejectionLimit(range);
      expect(limit % range).toBe(0);
      expect(2 ** 32 - limit).toBeLessThan(range);
    }
  });

  test("værdier over grænsen kasseres og trækkes om (små intervaller)", () => {
    // For 3 outcomes 2^32 % 3 = 1, so exactly one source value (2^32 - 1) is
    // thrown away. Plain modulo would turn it into 0 and favour 0.
    const limit = rejectionLimit(3);
    expect(limit).toBe(2 ** 32 - 1);
    const source = scripted([2 ** 32 - 1, 5]);
    expect(randomInt(0, 2, source)).toBe(5 % 3);
    expect(source.calls()).toBe(2);
  });

  test("et interval der går op i 2^32 kasserer intet", () => {
    const source = scripted([2 ** 32 - 1]);
    expect(randomInt(1, 4, source)).toBe(4);
    expect(source.calls()).toBe(1);
  });

  test("et naivt modulo ville være skævt: optælling over et lille ordrum", () => {
    // The same mapping on an 8-bit space makes the bias visible: 256 values
    // onto 3 outcomes gives 86/85/85 with modulo, 85/85/85 with rejection.
    const space = 256;
    const naive = [0, 0, 0];
    const fair = [0, 0, 0];
    const limit = rejectionLimit(3, space);
    for (let x = 0; x < space; x++) {
      naive[x % 3]++;
      if (x < limit) fair[x % 3]++;
    }
    expect(naive).toEqual([86, 85, 85]);
    expect(fair).toEqual([85, 85, 85]);
  });

  test("ensfordelt for en terning (chi-i-anden, fast seed)", () => {
    const source = seededSource(20261129);
    const counts = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 60_000; i++) counts[randomInt(1, 6, source) - 1]++;
    expect(chiSquare(counts)).toBeLessThan(CHI_CRITICAL_0_001[5]);
  });

  test("ensfordelt for 3 og 7 udfald", () => {
    for (const [n, seed] of [[3, 1], [7, 2]] as const) {
      const source = seededSource(seed);
      const counts = new Array(n).fill(0);
      for (let i = 0; i < 30_000; i++) counts[randomInt(0, n - 1, source)]++;
      expect(chiSquare(counts)).toBeLessThan(CHI_CRITICAL_0_001[n - 1]);
    }
  });

  test("testen fanger en skæv generator", () => {
    // A broken source with only 10 values: 0-2 get two each, 3-6 one each.
    // The uniformity check must reject it, or it proves nothing.
    const base = seededSource(3);
    const tiny: RandomSource = () => base() % 10;
    const skew = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 30_000; i++) skew[randomInt(0, 6, tiny)]++;
    expect(chiSquare(skew)).toBeGreaterThan(CHI_CRITICAL_0_001[6]);
  });

  test("store intervaller over 2^32 bruger to træk og holder sig i intervallet", () => {
    const source = seededSource(9);
    const min = -(2 ** 40);
    const max = 2 ** 45;
    let above = 0;
    for (let i = 0; i < 2000; i++) {
      const v = randomInt(min, max, source);
      expect(v).toBeGreaterThanOrEqual(min);
      expect(v).toBeLessThanOrEqual(max);
      expect(Number.isInteger(v)).toBe(true);
      if (v > (min + max) / 2) above++;
    }
    // Roughly half above the midpoint (binomial, 2000 draws: well inside 45-55 %).
    expect(above / 2000).toBeGreaterThan(0.45);
    expect(above / 2000).toBeLessThan(0.55);
  });

  test("afviser ugyldige intervaller", () => {
    const source = seededSource(1);
    expect(() => randomInt(5, 1, source)).toThrow(RangeError);
    expect(() => randomInt(1.5, 3, source)).toThrow(RangeError);
    expect(() => randomInt(Number.NaN, 3, source)).toThrow(RangeError);
    expect(() => randomInt(-(2 ** 53), 2 ** 53, source)).toThrow(RangeError);
    expect(randomInt(4, 4, source)).toBe(4);
  });

  test("cryptoSource giver 32-bit heltal fra getRandomValues", () => {
    const source = cryptoSource();
    for (let i = 0; i < 200; i++) {
      const x = source();
      expect(Number.isInteger(x)).toBe(true);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(2 ** 32);
    }
  });
});

describe("mønt, terning og blanding", () => {
  test("plat og krone er lige sandsynlige", () => {
    const source = seededSource(42);
    const counts = [0, 0];
    for (let i = 0; i < 20_000; i++) counts[flipCoin(source) === "plat" ? 0 : 1]++;
    expect(chiSquare(counts)).toBeLessThan(CHI_CRITICAL_0_001[1]);
  });

  test("terninger: antal og værdier", () => {
    const source = seededSource(7);
    const roll = rollDice(6, source);
    expect(roll).toHaveLength(6);
    for (const v of roll) expect(v >= 1 && v <= 6).toBe(true);
    expect(() => rollDice(0, source)).toThrow(RangeError);
    expect(() => rollDice(TILFAELDIG_FAKTA.maksTerninger + 1, source)).toThrow(RangeError);
  });

  test("Fisher-Yates giver alle 6 rækkefølger af 3 lige ofte", () => {
    const source = seededSource(11);
    const counts = new Map<string, number>();
    for (let i = 0; i < 60_000; i++) {
      const key = shuffle(["a", "b", "c"], source).join("");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(counts.size).toBe(6);
    expect(chiSquare([...counts.values()])).toBeLessThan(CHI_CRITICAL_0_001[5]);
  });

  test("vindere: alle får lige stor chance for at vinde først", () => {
    const source = seededSource(5);
    const names = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
    const first = new Map<string, number>();
    for (let i = 0; i < 50_000; i++) {
      const [winner] = drawWinners(names, 3, source);
      first.set(winner, (first.get(winner) ?? 0) + 1);
    }
    expect(chiSquare(names.map((n) => first.get(n) ?? 0))).toBeLessThan(CHI_CRITICAL_0_001[9]);
  });

  test("vindere er forskellige og fejl ved for få deltagere", () => {
    const source = seededSource(6);
    const winners = drawWinners(["A", "B", "C", "D"], 4, source);
    expect(new Set(winners).size).toBe(4);
    expect(() => drawWinners(["A"], 2, source)).toThrow(RangeError);
    expect(() => drawWinners(["A"], 0, source)).toThrow(RangeError);
  });

  test("tal uden gentagelser er forskellige, i intervallet og ensfordelte", () => {
    const source = seededSource(8);
    const counts = new Array(10).fill(0);
    for (let i = 0; i < 20_000; i++) {
      const draw = drawNumbers(1, 10, 3, true, source);
      expect(new Set(draw).size).toBe(3);
      for (const v of draw) counts[v - 1]++;
    }
    expect(chiSquare(counts)).toBeLessThan(CHI_CRITICAL_0_001[9]);
    expect(drawNumbers(1, 5, 5, true, source).sort()).toEqual([1, 2, 3, 4, 5]);
    expect(() => drawNumbers(1, 3, 4, true, source)).toThrow(RangeError);
  });

  test("tal med gentagelser kan gentage sig", () => {
    const source = seededSource(10);
    const draw = drawNumbers(1, 2, 50, false, source);
    expect(draw).toHaveLength(50);
    expect(new Set(draw).size).toBe(2);
  });
});

describe("sandsynligheder til teksten", () => {
  test("to terninger: 7 er hyppigst med 6 ud af 36", () => {
    const table = diceSumTable(2);
    expect(table.map((r) => r.ways)).toEqual([1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]);
    expect(table.find((r) => r.sum === 7)?.probability).toBeCloseTo(6 / 36, 15);
    expect(table.reduce((s, r) => s + r.probability, 0)).toBeCloseTo(1, 12);
  });

  test("tre terninger: 10 og 11 er hyppigst med 27 ud af 216", () => {
    const table = diceSumTable(3);
    expect(table[0].sum).toBe(3);
    expect(table.find((r) => r.sum === 10)?.ways).toBe(27);
    expect(table.find((r) => r.sum === 11)?.ways).toBe(27);
    expect(table.reduce((s, r) => s + r.ways, 0)).toBe(216);
  });

  test("streaks og mindst én sekser", () => {
    expect(sameSideStreakProbability(5)).toBe(1 / 32);
    expect(atLeastOneFaceProbability(1)).toBeCloseTo(1 / 6, 15);
    expect(atLeastOneFaceProbability(4)).toBeCloseTo(1 - (5 / 6) ** 4, 15);
  });
});

describe("navne og deling", () => {
  test("én pr. linje, eller kommaer på én linje", () => {
    expect(parseNames("Anna\n\n  Bo  \nCarl\n")).toEqual(["Anna", "Bo", "Carl"]);
    expect(parseNames("Anna, Bo; Carl")).toEqual(["Anna", "Bo", "Carl"]);
    expect(parseNames("Smith, John\nDoe, Jane")).toEqual(["Smith, John", "Doe, Jane"]);
    expect(parseNames("   \n ")).toEqual([]);
  });

  test("lange navne afkortes og listen har et loft", () => {
    expect(parseNames("x".repeat(200))[0]).toHaveLength(TILFAELDIG_FAKTA.maksNavneLaengde);
    const many = Array.from({ length: 500 }, (_, i) => `N${i}`).join("\n");
    expect(parseNames(many)).toHaveLength(TILFAELDIG_FAKTA.maksNavne);
  });

  test("delingslinket bruger fragmentet og kan læses igen", () => {
    const names = ["Åse", "Bo & Co", "50%", "Ærø #1"];
    const fragment = encodeNamesFragment(names);
    expect(fragment.startsWith("#n=")).toBe(true);
    expect(fragment).not.toContain("?");
    expect(decodeNamesFragment(fragment)).toEqual(names);
  });

  test("ugyldige eller tomme fragmenter giver null", () => {
    expect(decodeNamesFragment("")).toBeNull();
    expect(decodeNamesFragment("#")).toBeNull();
    expect(decodeNamesFragment("#x=1")).toBeNull();
    expect(decodeNamesFragment("#n=")).toBeNull();
    expect(decodeNamesFragment("#n=%0A%0A")).toBeNull();
  });
});

describe("lykkehjulets geometri", () => {
  test("viseren peger på det felt, der blev trukket", () => {
    const source = seededSource(12);
    let rotation = 0;
    for (let i = 0; i < 500; i++) {
      const count = randomInt(2, 30, source);
      const winner = randomInt(0, count - 1, source);
      const offset = randomInt(0, 1000, source) / 1000;
      const next = rotationForWinner(rotation, winner, count, 5, offset);
      expect(next).toBeGreaterThanOrEqual(rotation + 5 * 360);
      expect(next).toBeLessThan(rotation + 6 * 360);
      expect(segmentAtPointer(next, count)).toBe(winner);
      rotation = next;
    }
  });

  test("uden rotation peger viseren på første felt", () => {
    expect(segmentAtPointer(0, 4)).toBe(0);
    // Turning 90° clockwise brings the last quarter under the pointer.
    expect(segmentAtPointer(90, 4)).toBe(3);
  });
});
