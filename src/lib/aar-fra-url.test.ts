import { describe, expect, test } from "vitest";
import { aarFraSoegning, stiMedAar } from "./aar-fra-url";

describe("aarFraSoegning", () => {
  const valg = [2026, 2027] as const;

  test("returns a year the selector offers", () => {
    expect(aarFraSoegning("?aar=2027", valg)).toBe(2027);
    expect(aarFraSoegning("?s=abc&aar=2026", valg)).toBe(2026);
  });

  test("ignores a year without a rate file, so a stale link keeps the page default", () => {
    expect(aarFraSoegning("?aar=2025", valg)).toBeUndefined();
    expect(aarFraSoegning("?aar=2028", valg)).toBeUndefined();
  });

  test("ignores anything that is not a four-digit year", () => {
    expect(aarFraSoegning("", valg)).toBeUndefined();
    expect(aarFraSoegning("?aar=", valg)).toBeUndefined();
    expect(aarFraSoegning("?aar=2027x", valg)).toBeUndefined();
    expect(aarFraSoegning("?aar=20270", valg)).toBeUndefined();
    expect(aarFraSoegning("?aar=27", valg)).toBeUndefined();
  });

  test("ignores the parameter when the selector offers no years (frozen locale)", () => {
    expect(aarFraSoegning("?aar=2027", [])).toBeUndefined();
  });
});

describe("stiMedAar", () => {
  test("adds the year parameter to a calculator path", () => {
    expect(stiMedAar("/su", 2027)).toBe("/su?aar=2027");
  });
});
