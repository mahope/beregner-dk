import { afterEach, describe, test, expect, vi } from "vitest";
import { formatCurrency, formatNumber, getIntlLocale, getCurrencyCode, getCurrencySuffix } from "./format";

describe("formatCurrency", () => {
  test("formats DKK for Danish locale", () => {
    const result = formatCurrency(1000, "da");
    expect(result).toContain("1.000");
    expect(result).toMatch(/kr/);
  });

  test("formats SEK for Swedish locale", () => {
    const result = formatCurrency(1000, "se");
    expect(result).toMatch(/kr/);
  });

  test("formats NOK for Norwegian locale", () => {
    const result = formatCurrency(1000, "no");
    expect(result).toMatch(/kr/);
  });

  test("respects fraction digit options", () => {
    const result = formatCurrency(1234.5678, "da", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    expect(result).not.toContain(",56");
  });

  test("handles zero", () => {
    const result = formatCurrency(0, "da");
    expect(result).toContain("0");
  });

  test("handles negative numbers", () => {
    const result = formatCurrency(-500, "da");
    expect(result).toContain("500");
  });
});

describe("formatNumber", () => {
  test("adds thousand separators for DA", () => {
    const result = formatNumber(1000000, "da");
    expect(result).toContain("1.000.000");
  });

  test("handles decimals", () => {
    const result = formatNumber(3.14, "da", { minimumFractionDigits: 2 });
    expect(result).toContain("3,14");
  });
});

describe("getIntlLocale", () => {
  test("returns correct Intl locale strings", () => {
    expect(getIntlLocale("da")).toBe("da-DK");
    expect(getIntlLocale("no")).toBe("nb-NO");
    expect(getIntlLocale("se")).toBe("sv-SE");
  });
});

describe("getCurrencyCode", () => {
  test("returns correct currency codes", () => {
    expect(getCurrencyCode("da")).toBe("DKK");
    expect(getCurrencyCode("no")).toBe("NOK");
    expect(getCurrencyCode("se")).toBe("SEK");
  });
});

describe("getCurrencySuffix", () => {
  test("returns kr. for Danish, kr for others", () => {
    expect(getCurrencySuffix("da")).toBe("kr.");
    expect(getCurrencySuffix("se")).toBe("kr");
    expect(getCurrencySuffix("no")).toBe("kr");
  });
});

describe("reuse of the Danish formatters", () => {
  afterEach(() => vi.restoreAllMocks());

  const TAL = [0, -0, 1, -1, 0.005, -1234.5, 1234.5678, 0.1 + 0.2, 1e15, -9.87e20, 1e-9, Number.NaN, Infinity, -Infinity];
  const DECIMALER = [
    undefined,
    {},
    { minimumFractionDigits: 0, maximumFractionDigits: 0 },
    { maximumFractionDigits: 1 },
    { minimumFractionDigits: 1 },
    { minimumFractionDigits: 2, maximumFractionDigits: 4 },
  ];
  const SPROG = [["da", "da-DK", "DKK"], ["se", "sv-SE", "SEK"], ["no", "nb-NO", "NOK"]] as const;

  test.each(SPROG)("%s: every number reads as with a new formatter, also the second time", (locale, intl, currency) => {
    for (const options of [...DECIMALER, ...DECIMALER]) {
      const tal = new Intl.NumberFormat(intl, options);
      for (const n of TAL) expect(formatNumber(n, locale, options)).toBe(tal.format(n));
      // formatCurrency has two decimals unless told otherwise, and Intl rejects a minimum above the maximum.
      if ((options?.maximumFractionDigits ?? 2) < (options?.minimumFractionDigits ?? 2)) continue;
      const beloeb = new Intl.NumberFormat(intl, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2, ...options });
      for (const n of TAL) expect(formatCurrency(n, locale, options)).toBe(beloeb.format(n));
    }
  });

  test("creates one Danish formatter per combination, and still one per call in the other languages", () => {
    const nye = vi.spyOn(Intl, "NumberFormat");
    const syv = { maximumFractionDigits: 7 };
    for (let i = 0; i < 50; i++) formatNumber(i, "da", syv);
    expect(nye).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 50; i++) formatCurrency(i, "da", syv);
    expect(nye).toHaveBeenCalledTimes(2);
    for (let i = 0; i < 5; i++) formatNumber(i, "se", syv);
    expect(nye).toHaveBeenCalledTimes(7);
  });
});
