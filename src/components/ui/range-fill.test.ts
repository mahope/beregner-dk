import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { rangeFill } from "./controls";

const fill = (v: number, lo: number, hi: number) =>
  (rangeFill(v, lo, hi) as Record<string, number>)["--mb-range-pct"];

describe("rangeFill", () => {
  test("follows the value, not a fixed half", () => {
    expect(fill(1, 1, 52)).toBe(0);
    expect(fill(52, 1, 52)).toBe(100);
    expect(fill(35, 1, 52)).toBe((34 / 51) * 100);
    // A slider centred on zero, as the barsel transfer.
    expect(fill(-7, -13, 13)).toBe((6 / 26) * 100);
  });

  test("clamps and survives an empty range or a non-number", () => {
    expect(fill(99, 0, 10)).toBe(100);
    expect(fill(-5, 0, 10)).toBe(0);
    expect(fill(3, 5, 5)).toBe(0);
    expect((rangeFill("abc", 1, 52) as Record<string, number>)["--mb-range-pct"]).toBe(0);
  });
});

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === "node_modules" ? [] : tsxFiles(p);
    return p.endsWith(".tsx") && !p.endsWith(".test.tsx") ? [p] : [];
  });
}

test("every .mb-range input sets its fill", () => {
  const missing: string[] = [];
  let found = 0;
  for (const file of tsxFiles("src")) {
    const src = readFileSync(file, "utf8");
    // `[^>]` would stop at the `=>` of an onChange arrow, so take the whole tag.
    for (const m of src.matchAll(/<input\b[\s\S]*?\/>/g)) {
      // Any className form that carries the mb-range token.
      if (!/className=[^\n]*\bmb-range\b/.test(m[0])) continue;
      found += 1;
      if (!m[0].includes("rangeFill(")) missing.push(`${file}: ${m[0].slice(0, 60)}`);
    }
  }
  expect(missing).toEqual([]);
  // Three barsel sliders plus Slider: if this drops, the scan went blind.
  expect(found).toBeGreaterThanOrEqual(4);
});
