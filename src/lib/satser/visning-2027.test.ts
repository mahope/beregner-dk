/**
 * From 1 December 2026 the rate pages show 2027 (`AKTIVT_AAR`). This guard
 * renders the Danish page data as if that day had come and fails if a title,
 * FAQ or schema still prints a 2026 amount that changes in 2027, or the year
 * 2026 itself next to the rates.
 */
import { expect, test, vi } from "vitest";
import { getPageData } from "../page-data";

vi.mock("../aktivt-aar", () => ({ AKTIVT_AAR: 2027 }));

/** Amounts that change from 2026 to 2027, as they appear in Danish text. */
const KUN_2026 = [
  "54.100", "641.200", "777.900", "2.592.700", "63.300", "79.400", "174.200", "80.600",
  "28.200", "392.300", "22.041", "14.694", "18.074", "15.759", "26.198", "286.632",
  "7.426", "1.154", "3.202", "15.297", "20.749", "3.799", "9.801", "9.900", "64.200",
  "68.700", "18.300", "1.675", "1.483", "170.300", "50.412", "95.500", "896.400",
  "1.793.000", "3,17", "1,59", "3,51", "30.800", "391.500", "341.500", "7.544", "16.273",
  "12.011", "5.370", "4.248", "3.342", "1.114", "961.100", "15.870", "20.057",
  "5.085", "137,43", "264.420", "3.158",
  // Førtidspension, tidlig pension og fleksjob (VEJ 9336 og VEJ 10246).
  "264.636", "224.940", "22.053", "18.745", "94.100", "149.400", "298.332", "462.800",
  "306.000", "976.300", "15.650", "28.300", "118.100", "21.600",
];

const SATS_SIDER = [
  "loen-efter-skat", "brutto-netto", "dagpenge", "efterloen", "aldersopsparing",
  "topskat", "skattefradrag", "aktieskat", "arveafgift", "gaveafgift", "kirkeskat",
  "skatteprocent", "rentefradrag", "boligstoette", "boligsikring", "boernepenge", "su",
  "befordringsfradrag", "boernebidrag", "pension", "barselsdagpenge", "barselsplanlaegger",
  "sygedagpenge",
  "foertidspension", "tidlig-pension", "fleksjob", "fratraedelsesgodtgoerelse",
];

const tekst = (slug: string) => {
  const p = getPageData(slug, "da");
  expect(p, slug).toBeDefined();
  return [
    p!.title, p!.description, p!.metaTitle, p!.metaDescription, p!.ogTitle, p!.ogDescription,
    p!.schemaName, p!.schemaDescription, ...p!.keywords,
    ...p!.faqItems.flatMap((f) => [f.question, f.answer]),
  ].join(" \n ");
};

test.each(SATS_SIDER)("%s viser ingen 2026-beløb, når året er 2027", (slug) => {
  // A sentence that names 2026 itself may compare with last year's amount.
  const t = tekst(slug)
    .split(/(?<=[.?!])\s+(?=[A-ZÆØÅ])/)
    .filter((saetning) => !/(?<![\d-])2026(?![\d-])/.test(saetning))
    .join(" ");
  const fund = KUN_2026.filter((v) => new RegExp(`(?<![\\d.,])${v.replace(/[.,]/g, "\\$&")}(?![\\d]|[.,]\\d)`).test(t));
  expect(fund, slug).toEqual([]);
});

test.each(SATS_SIDER)("%s nævner 2027 og ikke 2026 som satsår", (slug) => {
  const t = tekst(slug);
  expect(t).toContain("2027");
  // "2026" may only appear as history (e.g. "siden 2026") or a range.
  const linjer = t.split(" \n ").filter((l) => /(?<![\d-])2026(?![\d-])/.test(l));
  const tilladt = /siden 2026|fra 2026|i 2026 \(|2026-2027|2026 og 2027|op fra|\(2026\)|i 2026 var|ved 2026/i;
  // A line naming both years compares them, and a month before 2026 is a date.
  const sammenligning = (l: string) => l.includes("2027") || /(januar|februar|marts|april|maj|juni|juli|august|september|oktober|november|december) 2026/.test(l);
  expect(linjer.filter((l) => !tilladt.test(l) && !sammenligning(l)), slug).toEqual([]);
});

// The provisional marker lengthens 2027 snippets, so the SERP limit is checked
// for the 2027 text too, whatever date the suite runs on.
test.each(SATS_SIDER)("%s har en metaDescription på højst 160 tegn i 2027", (slug) => {
  const p = getPageData(slug, "da")!;
  expect(p.metaDescription?.length ?? 0, slug).toBeLessThanOrEqual(160);
});
