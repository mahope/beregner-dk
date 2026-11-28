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

  test("clamps and survives an empty range", () => {
    expect(fill(99, 0, 10)).toBe(100);
    expect(fill(-5, 0, 10)).toBe(0);
    expect(fill(3, 5, 5)).toBe(0);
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
  for (const file of tsxFiles("src")) {
    const src = readFileSync(file, "utf8");
    // `[^>]` would stop at the `=>` of an onChange arrow, so take the whole tag.
    for (const m of src.matchAll(/<input\b[\s\S]*?\/>/g)) {
      if (!m[0].includes('className="mb-range"')) continue;
      if (!/style=\{/.test(m[0])) missing.push(`${file}: ${m[0].slice(0, 60)}`);
    }
  }
  expect(missing).toEqual([]);
});
