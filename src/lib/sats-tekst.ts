/**
 * Danish number formats for rates printed in running text, so pages, FAQ and
 * schema format the values from `src/lib/satser/` instead of typing them.
 */
import { formatNumber } from "./format";

/** Whole kroner with thousands separator: 54100 → "54.100". */
export const krTekst = (n: number): string => formatNumber(Math.round(n), "da");

/** Kroner with two decimals: 3.17 → "3,17", 2.7 → "2,70". */
export const oereTekst = (n: number): string =>
  formatNumber(n, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** A rate as a percentage without trailing zeros: 0.1201 → "12,01", 0.64 → "64". */
export const pctTekst = (brok: number, maxDecimaler = 3): string =>
  formatNumber(Math.round(brok * 100 * 10 ** maxDecimaler) / 10 ** maxDecimaler, "da", {
    maximumFractionDigits: maxDecimaler,
  });
