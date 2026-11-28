import { describe, expect, it } from "vitest";
import { formatDanishNumber, machineNumberOrNull, parseDanishNumber, toNumberOrNull } from "./parse-number";

const v = (s: string, o?: Parameters<typeof parseDanishNumber>[1]) => parseDanishNumber(s, o);

describe("parseDanishNumber", () => {
  it("treats empty input as empty, never 0", () => {
    expect(v("")).toEqual({ ok: true, value: null });
    expect(v("   ")).toEqual({ ok: true, value: null });
  });

  it("reads a Danish decimal comma", () => {
    expect(v("4,5").value).toBe(4.5);
    expect(v("82,25").value).toBe(82.25);
    expect(v("0,5").value).toBe(0.5);
    expect(v(",5").value).toBe(0.5);
  });

  it("reads Danish thousands dots", () => {
    expect(v("1.500.000").value).toBe(1500000);
    expect(v("1.500").value).toBe(1500);
    expect(v("32.000").value).toBe(32000);
    expect(v("1.500,75").value).toBe(1500.75);
  });

  it("reads a decimal point from keyboards that only offer '.'", () => {
    expect(v("4.5").value).toBe(4.5);
    expect(v("12.50").value).toBe(12.5);
    expect(v("0.500").value).toBe(0.5);
    expect(v("1234.567").value).toBe(1234.567);
  });

  it("reads English-style grouping when both separators are present", () => {
    expect(v("1,500.75").value).toBe(1500.75);
    expect(v("1,500,000").value).toBe(1500000);
  });

  it("ignores spaces, including non-breaking and thin spaces", () => {
    expect(v("1 500").value).toBe(1500);
    expect(v("1 500 000").value).toBe(1500000);
  });

  it("drops leading zeros instead of keeping them as digits", () => {
    expect(v("015000").value).toBe(15000);
    expect(v("007").value).toBe(7);
  });

  it("accepts a trailing separator while the user is still typing", () => {
    expect(v("4,").value).toBe(4);
    expect(v("4.").value).toBe(4);
  });

  it("rejects malformed thousands groups instead of guessing", () => {
    expect(v("1.50.0").ok).toBe(false);
    expect(v("1.5000.000").ok).toBe(false);
    expect(v("1234.567.890").ok).toBe(false);
    expect(v("1,5.0").ok).toBe(false);
    expect(v("1.500.5,5.5").ok).toBe(false);
  });

  it("rejects letters, lone separators and symbols", () => {
    expect(v("abc").ok).toBe(false);
    expect(v("12kr").ok).toBe(false);
    expect(v(".").ok).toBe(false);
    expect(v(",").ok).toBe(false);
    expect(v("1e5").ok).toBe(false);
  });

  it("only accepts a minus when negatives are allowed", () => {
    expect(v("-5").ok).toBe(false);
    expect(v("-5", { allowNegative: true }).value).toBe(-5);
    expect(v("−2,5", { allowNegative: true }).value).toBe(-2.5);
    expect(v("-", { allowNegative: true }).ok).toBe(false);
  });

  it("rejects a decimal part in integer mode but allows ,0", () => {
    expect(v("4,5", { integer: true }).ok).toBe(false);
    expect(v("4,0", { integer: true }).value).toBe(4);
    expect(v("1.500", { integer: true }).value).toBe(1500);
  });

  it("toNumberOrNull returns null for invalid input", () => {
    expect(toNumberOrNull("abc")).toBeNull();
    expect(toNumberOrNull("4,5")).toBe(4.5);
  });
});

describe("formatDanishNumber", () => {
  it("formats with Danish separators", () => {
    expect(formatDanishNumber(1500000)).toBe("1.500.000");
    expect(formatDanishNumber(4.5)).toBe("4,5");
    expect(formatDanishNumber(-2.25)).toBe("-2,25");
  });

  it("can switch grouping off for years", () => {
    expect(formatDanishNumber(2026, { grouping: false })).toBe("2026");
  });

  it("round-trips through the parser", () => {
    for (const n of [0, 4.5, 1500, 1500.75, 1234567.891]) {
      expect(parseDanishNumber(formatDanishNumber(n)).value).toBe(n);
    }
  });
});

describe("machineNumberOrNull", () => {
  it("reads machine strings with a dot as decimal point", () => {
    // toNumberOrNull would read "12.125" as 12125 (Danish thousands).
    expect(machineNumberOrNull("12.125")).toBe(12.125);
    expect(toNumberOrNull("12.125")).toBe(12125);
    expect(machineNumberOrNull(String(4.5))).toBe(4.5);
    expect(machineNumberOrNull("1500000")).toBe(1500000);
  });

  it("gives null for empty or non-numeric state", () => {
    expect(machineNumberOrNull("")).toBeNull();
    expect(machineNumberOrNull("  ")).toBeNull();
    expect(machineNumberOrNull("abc")).toBeNull();
  });
});
