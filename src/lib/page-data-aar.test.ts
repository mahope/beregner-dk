import { describe, expect, it } from "vitest";
import { AKTIVT_AAR } from "./aktivt-aar";
import { getPageData, type PageData } from "./page-data";
import { SATS_AAR, satserFor, type SatsAar } from "./satser";

const RATE_PAGES = [
  "loen-efter-skat", "brutto-netto", "dagpenge", "sygedagpenge", "pension", "folkepension", "aeldrecheck",
  "efterloen", "aldersopsparing", "topskat", "skattefradrag", "aktieskat", "arveafgift", "gaveafgift",
  "kirkeskat", "skatteprocent", "rentefradrag", "boligstoette", "boligsikring", "boernepenge",
  "barselsdagpenge", "su", "befordringsfradrag", "koerselsgodtgoerelse", "boernebidrag",
  "fratraedelsesgodtgoerelse", "fleksjob", "foertidspension", "tidlig-pension",
];

/** Fixed example inputs and limits that also happen to be an amount in one rate file. */
const FIXED_AMOUNTS: Record<string, string[]> = {
  // Example income in the church tax table.
  kirkeskat: ["600.000"],
  // The km limit for the high mileage rate.
  koerselsgodtgoerelse: ["20.000"],
  // Familieretshuset's example income for 2026.
  boernebidrag: ["610.000"],
};

/** Every number of at least 1000 in a rate file, written as the copy writes it. */
function amounts(node: unknown, found = new Set<string>()): Set<string> {
  if (typeof node === "number") {
    if (node >= 1000) found.add(node.toLocaleString("da-DK"));
  } else if (node !== null && typeof node === "object") {
    for (const child of Object.values(node)) amounts(child, found);
  }
  return found;
}

const onlyIn = (aar: SatsAar, other: SatsAar) => {
  const others = amounts(satserFor(other));
  return [...amounts(satserFor(aar))].filter((a) => !others.has(a));
};

const titles = (side: PageData) => [side.title, side.metaTitle, side.ogTitle];

/** Titles and FAQ sentences, leaving out FAQ entries that ask about `other`. */
const copy = (side: PageData, other: SatsAar) => [
  ...titles(side),
  ...side.faqItems.filter((f) => !f.question.includes(String(other))).flatMap((f) => [f.question, f.answer]),
];

const sentences = (text: string) => text.split(/(?<=[.?!])\s+(?=[A-ZÆØÅ])/);

const contains = (sentence: string, amount: string) =>
  new RegExp(`(?<![\\d.,])${amount.replaceAll(".", "\\.")}(?![.,]?\\d)`).test(sentence);

describe("page data per rate year", () => {
  it.each(RATE_PAGES)("%s: the default year is what getPageData returns without a year", (key) => {
    const side = getPageData(key, "da");
    expect(side).toBeDefined();
    expect(getPageData(key, "da", AKTIVT_AAR)).toEqual(side);
  });

  const pairs = SATS_AAR.flatMap((aar) => SATS_AAR.filter((o) => o !== aar).map((other) => [aar, other] as const));

  describe.each(pairs)("copy for %i has no amount only found in %i", (aar, other) => {
    const foreign = onlyIn(other, aar);

    it.each(RATE_PAGES)("%s", (key) => {
      const leaks = copy(getPageData(key, "da", aar)!, other)
        .flatMap(sentences)
        // A sentence that names the other year may quote its amounts.
        .filter((s) => !s.includes(String(other)))
        .flatMap((s) =>
          foreign
            .filter((a) => !FIXED_AMOUNTS[key]?.includes(a) && contains(s, a))
            .map((a) => `${a}: ${s}`),
        );
      expect(leaks).toEqual([]);
    });
  });

  it("names only the chosen year in the titles of a year that is not the default", () => {
    for (const aar of SATS_AAR.filter((a) => a !== AKTIVT_AAR)) {
      for (const key of RATE_PAGES) {
        for (const title of titles(getPageData(key, "da", aar)!)) {
          for (const other of SATS_AAR.filter((o) => o !== aar)) {
            expect(title, key).not.toContain(String(other));
          }
        }
      }
    }
  });
});
