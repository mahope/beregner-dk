/**
 * Titles, meta descriptions, FAQ and schema have no room for the
 * `ForeloebigSats` notice, so an amount that is provisional in the shown year
 * must carry `foreloebigMarkering` (" (foreløbig sats)") in the same sentence.
 * This guard renders the Danish page data as of 1/12-2026 (`AKTIVT_AAR` 2027)
 * and fails when a sentence prints a provisional amount without the marker.
 */
import { expect, test, vi } from "vitest";
import { getAvailableSlugs, getPageData } from "../page-data";
import { FORELOEBIG_TEKST, satserFor, vaerdiVedSti } from ".";

vi.mock("../aktivt-aar", () => ({ AKTIVT_AAR: 2027 }));

/** Every number inside `v` (a rate or a group of rates). */
function tal(v: unknown): number[] {
  if (typeof v === "number") return [v];
  if (Array.isArray(v)) return v.flatMap(tal);
  if (v && typeof v === "object") return Object.values(v).flatMap(tal);
  return [];
}

/** How an amount appears in Danish copy. Rates under 1 also appear as percent. */
function formater(n: number): string[] {
  const former = new Set<string>();
  if (n >= 1) {
    former.add(n.toLocaleString("da-DK", { maximumFractionDigits: 2 }));
    former.add(n.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  } else {
    former.add(`${(n * 100).toLocaleString("da-DK", { maximumFractionDigits: 2 })} %`);
  }
  // Small whole numbers (hours, weeks, ages) are not distinctive enough to scan for.
  return [...former].filter((f) => f.replace(/\D/g, "").length >= 4 || f.includes(","));
}

/** Round amounts that also occur elsewhere (income limits) are only checked on their own page. */
const KUN_PAA: Record<string, string[]> = { "boernebidrag.indkomstniveauer": ["boernebidrag"] };

const SATSER_2027 = satserFor(2027);
const FORELOEBIGE = SATSER_2027.foreloebige.flatMap((f) =>
  tal(vaerdiVedSti(SATSER_2027, f.sti)).flatMap((n) => formater(n).map((tekst) => ({ sti: f.sti, tekst })))
);

const saetninger = (slug: string): string[] => {
  const p = getPageData(slug, "da");
  if (!p) return [];
  return [
    p.title, p.description, p.metaTitle, p.metaDescription, p.ogTitle, p.ogDescription,
    p.schemaName, p.schemaDescription,
    ...p.faqItems.flatMap((f) => [f.question, f.answer]),
  ]
    .filter((t): t is string => typeof t === "string")
    .flatMap((t) => t.split(/(?<=[.?!])\s+(?=[A-ZÆØÅ])/));
};

test("the guard has provisional amounts to look for", () => {
  // sygedagpenge.maxUgeSats 5.085 kr., sygedagpenge.maxTimeSats 137,43 kr. and more.
  expect(FORELOEBIGE.map((f) => f.tekst)).toEqual(expect.arrayContaining(["5.085", "137,43"]));
});

test.each(getAvailableSlugs("da"))("%s marks provisional 2027 amounts", (slug) => {
  // A sentence that names 2026 (or a 2026 date) states a dated fact, not the 2027 rate.
  const umarkerede = saetninger(slug)
    .filter((s) => !/(?<!\d)2026(?!\d)/.test(s))
    .flatMap((s) =>
    FORELOEBIGE.filter(
      ({ sti, tekst }) =>
        (KUN_PAA[sti]?.includes(slug) ?? true) &&
        new RegExp(`(?<![\\d.,])${tekst.replace(/[.,%]/g, "\\$&")}(?![\\d]|[.,]\\d)`).test(s) &&
        !s.includes(FORELOEBIG_TEKST)
    ).map(({ sti, tekst }) => `${sti} ${tekst}: ${s}`)
  );
  expect(umarkerede).toEqual([]);
});
