/**
 * Parse and format numbers the way Danes type them.
 *
 * Rules (documented in docs/design-system.md, NumberInput):
 * - Empty (or only spaces) is empty: `null`, never 0.
 * - Spaces, non-breaking spaces and thin spaces are ignored ("1 500" = 1500).
 * - Both `,` and `.` present: the LAST one is the decimal separator, the other
 *   is a thousands separator ("1.500,75" = 1500.75, "1,500.75" = 1500.75).
 * - Only `,`: one comma is a decimal comma ("4,5" = 4.5). Several commas are
 *   thousands separators ("1,500,000" = 1500000).
 * - Only `.`: several dots are thousands separators ("1.500.000" = 1500000).
 *   One dot followed by exactly three digits, with a non-zero integer part,
 *   is a thousands separator ("1.500" = 1500, the Danish reading). Any other
 *   single dot is a decimal point ("4.5" = 4.5, "0.500" = 0.5), because iOS
 *   and some Android keyboards only offer "." on the decimal pad.
 * - Thousands groups after the first must have exactly three digits, so
 *   "1.50.0" is invalid rather than silently 1500.
 * - A leading minus is accepted only with `allowNegative`.
 * - With `integer`, a decimal part makes the input invalid.
 */
export type ParseResult =
  | { ok: true; value: number | null }
  | { ok: false; value: null };

export interface ParseOptions {
  allowNegative?: boolean;
  integer?: boolean;
}

const INVALID: ParseResult = { ok: false, value: null };
const SPACES = /[\s   ]/g;

function validGroups(intPart: string, sep: string): string | null {
  const groups = intPart.split(sep);
  if (groups.some((g) => g === "" || !/^\d+$/.test(g))) return null;
  if (groups.length > 1) {
    if (groups[0].length > 3) return null;
    if (groups.slice(1).some((g) => g.length !== 3)) return null;
  }
  return groups.join("");
}

export function parseDanishNumber(input: string, options: ParseOptions = {}): ParseResult {
  let s = input.replace(SPACES, "");
  if (s === "") return { ok: true, value: null };

  let negative = false;
  if (s[0] === "-" || s[0] === "−") {
    if (!options.allowNegative) return INVALID;
    negative = true;
    s = s.slice(1);
    if (s === "") return INVALID;
  }
  if (!/^[\d.,]+$/.test(s)) return INVALID;

  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  let intPart = s;
  let fracPart = "";
  let thousandsSep: string | null = null;

  if (lastComma >= 0 && lastDot >= 0) {
    const decimalSep = lastComma > lastDot ? "," : ".";
    thousandsSep = decimalSep === "," ? "." : ",";
    const idx = s.lastIndexOf(decimalSep);
    intPart = s.slice(0, idx);
    fracPart = s.slice(idx + 1);
    if (intPart.includes(decimalSep)) return INVALID;
  } else if (lastComma >= 0 || lastDot >= 0) {
    const sep = lastComma >= 0 ? "," : ".";
    const count = s.split(sep).length - 1;
    if (count > 1) {
      thousandsSep = sep;
    } else {
      const [before, after] = s.split(sep);
      const looksLikeThousands = sep === "." && after.length === 3 && /^[1-9]\d{0,2}$/.test(before);
      if (looksLikeThousands) {
        thousandsSep = sep;
      } else {
        intPart = before;
        fracPart = after;
      }
    }
  }

  let digits: string | null = intPart;
  if (thousandsSep) {
    digits = validGroups(intPart, thousandsSep);
  } else if (!/^\d*$/.test(intPart)) {
    digits = null;
  }
  if (digits === null) return INVALID;
  if (fracPart !== "" && !/^\d+$/.test(fracPart)) return INVALID;
  // "4," or ",5" while typing: a lone separator with digits on one side is fine.
  if (digits === "" && fracPart === "") return INVALID;
  if (options.integer && fracPart !== "" && /[1-9]/.test(fracPart)) return INVALID;

  const value = Number(`${digits || "0"}.${fracPart || "0"}`);
  if (!Number.isFinite(value)) return INVALID;
  return { ok: true, value: negative ? -value : value };
}

/**
 * Read a number from internal state that stores machine strings
 * (`String(4.5)` = "4.5", `String(12.125)` = "12.125"). Never use
 * `toNumberOrNull` for these: its Danish reading turns "12.125" into 12125.
 * Empty or non-numeric strings give `null`.
 */
export function machineNumberOrNull(input: string): number | null {
  if (input.trim() === "") return null;
  const n = Number(input);
  return Number.isFinite(n) ? n : null;
}

/** Convenience: the parsed number, or `null` when empty or invalid. */
export function toNumberOrNull(input: string, options?: ParseOptions): number | null {
  return parseDanishNumber(input, options).value;
}

export interface FormatOptions {
  /** Thousands separators ("1.500.000"). Off for years and IDs. */
  grouping?: boolean;
  maximumFractionDigits?: number;
}

const formatters = new Map<string, Intl.NumberFormat>();

/** Format a number for display in an input: "1.500.000", "4,5". */
export function formatDanishNumber(value: number, options: FormatOptions = {}): string {
  const grouping = options.grouping ?? true;
  const max = options.maximumFractionDigits ?? 10;
  const key = `${grouping}-${max}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat("da-DK", { useGrouping: grouping, maximumFractionDigits: max });
    formatters.set(key, f);
  }
  // Intl uses U+2212 for minus in some engines; inputs want ASCII.
  return f.format(value).replace("−", "-");
}
