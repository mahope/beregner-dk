/**
 * The older blog articles keep their URLs (some still say 2026) but describe
 * 2027. Each one is rendered here and fails when it still reads as 2026:
 * the title or H1 names 2026, an amount that only exists in the 2026 rate file
 * stands without the year, or "2026" shows up in a sentence nobody listed.
 */
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Metadata } from "next";
import { describe, expect, test, vi } from "vitest";
import { blogArtikel } from "@/lib/blog-artikler";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { formatNumber } from "@/lib/format";
import { satserFor } from "@/lib/satser";

vi.mock("@/lib/get-locale", () => ({
  getLocale: async () => "da",
  getCurrentDomainConfig: async () => getDomainConfigByLocale("da"),
}));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));

interface Side {
  default: ComponentType;
  generateMetadata?: () => Promise<Metadata>;
  metadata?: Metadata;
}

interface Artikel {
  slug: string;
  load: () => Promise<Side>;
  /** Sentences that name 2026 on purpose: a fragment of each, with the reason. */
  om2026: ReadonlyArray<readonly [fragment: string | RegExp, grund: string]>;
  /** Amounts that only happen to equal a 2026 rate: a fragment of the sentence, with the reason. */
  tilfaeldigt?: ReadonlyArray<readonly [fragment: string, grund: string]>;
}

const ARTIKLER: Artikel[] = [
  {
    slug: "rentefradrag-2026-satser-og-regler",
    load: () => import("./rentefradrag-2026-satser-og-regler/page"),
    om2026: [
      ["de samme i 2027 som i 2026", "says the rate is unchanged"],
      ["indkomståret 2026", "the assessment in spring 2027 is for 2026"],
    ],
  },
  {
    slug: "boernebidrag-2026-satser-og-regler",
    load: () => import("./boernebidrag-2026-satser-og-regler/page"),
    om2026: [
      ["2026 og 2027 side om side", "two-year comparison heading"],
      ["indkomståret 2026", "the assessment in spring 2027 is for 2026"],
      [": 2026 | ", "two-year table header and rows"],
      ["| 2026: ", "two-year table rows"],
      ["Pr. måned | 2026 | 2027", "two-year table header"],
      ["tommelfingerregel fra 2026", "the 27 % rule of thumb has no 2027 source"],
      ["Verificeret 22. december 2026", "date the source was read"],
    ],
  },
  {
    slug: "maanedsbudget-2026-komplet-guide",
    load: () => import("./maanedsbudget-2026-komplet-guide/page"),
    om2026: [
      ["skøn fra 2026", "estimates without a 2027 source"],
      ["Skøn 2026", "estimate column"],
      ["i 2026 ifølge et skøn", "salary estimate"],
      ["skønnet i 2026", "estimated budgets"],
      ["i 2026 skønnede", "interest on expensive debt, estimate"],
      ["opgjorde i 2026", "Statistics Denmark figure read in 2026"],
    ],
  },
  {
    slug: "biloekonomi-2026-hvad-koster-det-at-eje-bil",
    load: () => import("./biloekonomi-2026-hvad-koster-det-at-eje-bil/page"),
    om2026: [
      ["FDMs tal for 2026", "lead-in to the FDM table"],
      ["FDMs bilbudget for 2026", "no 2027 budget from FDM in the repo"],
      ["for nye biler i 2026", "caption of the FDM table"],
      ["hentet 20. december 2026", "date the source was read"],
    ],
  },
  {
    slug: "boligsalg-2026-guide-til-omkostninger-og-provenu",
    load: () => import("./boligsalg-2026-guide-til-omkostninger-og-provenu/page"),
    om2026: [
      ["skøn fra 2026", "price estimates without a 2027 source"],
      ["markedsestimater 2026", "source note"],
      ["2026-estimat", "energy label estimates"],
      ["kr i 2026 (lister", "2026 estimate"],
      ["poster i 2026 var", "2026 estimate"],
      ["Skøn fra 2026", "same, in the FAQ"],
      ["skøn 2026", "estimate columns"],
      ["skønnet i 2026", "estimates"],
      ["kostede i 2026", "2026 prices"],
      ["I 2026", "2026 prices and market"],
      ["i 2026 ca. 1.377", "energy label rebate"],
      ["i 2026)", "2026 price"],
      ["er fra 2026", "fixed registration fee estimate"],
      ["1. januar 2026", "date the mortgage deed rate took effect"],
    ],
  },
  {
    slug: "fradrag-2026-komplet-guide",
    load: () => import("./fradrag-2026-komplet-guide/page"),
    om2026: [
      ["indkomståret 2026", "the assessment in spring 2027 is for 2026"],
      ["tallene for 2026", "same sentence"],
      ["Maks. 2026", "two-year overview table"],
      ["fradrag i 2026 og 2027", "heading of the overview table"],
      ["| 2026 | 2027", "two-year mileage table header"],
      ["| 2026: ", "two-year mileage table rows"],
      ["for 2026 var midlertidigt", "why the mileage rate falls"],
      [/skøn fra 2026\./, "deduction value estimate"],
    ],
  },
  {
    slug: "barsel-2026-regler-og-satser",
    load: () => import("./barsel-2026-regler-og-satser/page"),
    om2026: [
      ["2026-satsen", "the old rate applies until the first Monday"],
      ["| 2026 |", "two-year rate table header"],
      ["| 2026: ", "two-year rate table rows"],
      ["1. januar 2026", "birth date the hospitalisation rule turns on"],
      ["31. december 2025", "same rule"],
      ["22. januar 2026", "name of the act"],
      ["22. december 2026", "date the source was read"],
    ],
  },
  {
    slug: "boligstoette-2026-nye-regler",
    load: () => import("./boligstoette-2026-nye-regler/page"),
    om2026: [
      ["verificeret 28. november 2026", "date the source was read"],
    ],
  },
  {
    slug: "elpriser-2026-beregn-dit-forbrug",
    load: () => import("./elpriser-2026-beregn-dit-forbrug/page"),
    om2026: [
      ["skøn fra 2026", "prices and consumption without a 2027 source"],
      ["skøn 2026", "estimate columns"],
      ["skønnet i 2026", "appliance estimates"],
    ],
  },
  {
    slug: "boliglaan-2026-renter-og-afdrag",
    load: () => import("./boliglaan-2026-renter-og-afdrag/page"),
    tilfaeldigt: [["Realkreditlån: 2.400.000 kr", "80 % of the 3 mio. kr. example house"]],
    om2026: [
      ["i 2026 efter vores skøn", "interest rate estimate"],
      ["i starten af 2026", "interest rate estimate"],
      ["i 2026 typisk", "rate estimates"],
      ["skøn fra 2026", "interest rate table"],
      ["skøn 2026", "estimate column"],
    ],
  },
  {
    slug: "koeb-af-bolig-2026-omkostninger",
    load: () => import("./koeb-af-bolig-2026-omkostninger/page"),
    om2026: [
      ["skøn fra 2026", "price estimates without a 2027 source"],
      ["Skøn fra 2026", "same"],
      ["skøn 2026", "estimate columns"],
      ["er fra 2026", "fixed registration fee estimate"],
      ["1. januar 2026", "date the mortgage deed rate took effect"],
    ],
  },
  {
    slug: "leasing-af-bil-2026-pris-og-guide",
    load: () => import("./leasing-af-bil-2026-pris-og-guide/page"),
    om2026: [
      ["skøn fra 2026", "price estimates without a 2027 source"],
      ["skøn 2026", "estimate column"],
      ["skønnet i 2026", "estimates"],
      ["i 2026 skønnet", "estimate"],
      ["I 2026 var over", "number of leased cars"],
      ["i 2026 typisk", "2026 price"],
      ["generelle danske leasingpriser 2026", "source note"],
      ["i 2026 skønnet til", "estimate"],
    ],
  },
  {
    slug: "arveafgift-regler-og-satser",
    load: () => import("./arveafgift-regler-og-satser/page"),
    om2026: [
      ["dødsfald i 2026", "estates after a death in 2026 use the 2026 figures"],
      ["2026 til 2027", "heading of the comparison"],
      ["| 2026 | 2027", "comparison table header"],
      ["| 2026: ", "comparison table rows"],
    ],
  },
  {
    slug: "pension-hvor-meget-skal-du-spare-op",
    load: () => import("./pension-hvor-meget-skal-du-spare-op/page"),
    tilfaeldigt: [["(240.000 kr/år)", "12 times the example need of 20.000 kr."]],
    om2026: [
      ["skøn 2026", "estimates without a 2027 source"],
    ],
  },
  {
    slug: "dagpenge-saadan-finder-du-din-sats",
    load: () => import("./dagpenge-saadan-finder-du-din-sats/page"),
    tilfaeldigt: [["månedsløn på 20.000 kr", "example salary"]],
    om2026: [
      ["verificeret 24. december 2026", "date the source was read"],
    ],
  },
];

/* ---------------------------------------------------------------- */
/* Amounts that only the 2026 rate file holds.                      */
/* ---------------------------------------------------------------- */

function tal(node: unknown, ud = new Set<number>()): Set<number> {
  if (typeof node === "number") ud.add(node);
  else if (node && typeof node === "object") for (const v of Object.values(node)) tal(v, ud);
  return ud;
}

const erAarstal = (n: number) => Number.isInteger(n) && n >= 1990 && n <= 2100;
const da = (n: number) => formatNumber(n, "da", { maximumFractionDigits: 2 }).replace(/\u00a0/g, " ");
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function moenstre(satser: unknown): Map<string, RegExp> {
  const ud = new Map<string, RegExp>();
  const tilfoej = (tekst: string, efter: string) =>
    ud.set(tekst + efter, new RegExp(`(?<![\\d.,])${esc(tekst)}${efter}`));
  for (const n of tal(satser)) {
    if (erAarstal(n) || n <= 0) continue;
    if (n < 1) tilfoej(da(n * 100), "\\s?%");
    else if (!Number.isInteger(n)) tilfoej(da(n), "\\s?(?:kr|øre)");
    else if (n >= 1000) tilfoej(da(n), "(?![\\d]|[.,]\\d|(?:[-, ][\\d.]+)*(?: eller [\\d.]+)?\\s?(?:km|kWh))");
    else if (n >= 100) tilfoej(da(n), "\\s?kr");
  }
  return ud;
}

const NYE = moenstre(satserFor(2027));
const KUN_2026 = [...moenstre(satserFor(2026))].filter(([k]) => !NYE.has(k)).map(([, r]) => r);

/* ---------------------------------------------------------------- */
/* Rendered page as sentences and table rows.                       */
/* ---------------------------------------------------------------- */

const afkod = (s: string) =>
  s
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/[\u00a0\u202f]/g, " ");

const saetninger = (tekst: string) =>
  tekst
    .split(/\n|(?<!\b(?:ca|nr|stk|pr|f|eks|inkl|ekskl|maks|min)\.)(?<=[.!?])\s+(?=[A-ZÆØÅ])/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);

/** A table row reads with its column headings, so "2026" in a heading counts. */
function tabelRaekker(tabel: string): string {
  const raekker = [...tabel.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) =>
    [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => afkod(c[1]).trim()),
  );
  const [hoved = [], ...krop] = raekker;
  const linjer = krop.map((r) => r.map((c, i) => (i && hoved[i] ? `${hoved[i]}: ${c}` : c)).join(" | "));
  return `\n${[hoved.join(" | "), ...linjer].join("\n")}\n`;
}

function jsonTekster(node: unknown, ud: string[] = []): string[] {
  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === "string" && ["headline", "description", "name", "text"].includes(k)) ud.push(v);
      else jsonTekster(v, ud);
    }
  }
  return ud;
}

function laes(html: string) {
  const json: string[] = [];
  const uden = html.replace(/<script[^>]*>([\s\S]*?)<\/script>/g, (_, s) => {
    jsonTekster(JSON.parse(s), json);
    return "";
  });
  const tekst = afkod(
    uden
      .replace(/<table[\s\S]*?<\/table>/g, tabelRaekker)
      .replace(/<\/(p|li|h[1-6]|div|section|aside|nav|header)>/g, "\n"),
  );
  const h1 = afkod(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "");
  return { h1, saetninger: [tekst, ...json].flatMap(saetninger) };
}

async function render(a: Artikel) {
  const side = await a.load();
  const meta = (side.generateMetadata ? await side.generateMetadata() : side.metadata) as Metadata;
  const title = typeof meta.title === "string" ? meta.title : (meta.title as { absolute: string }).absolute;
  const og = meta.openGraph as { title?: string; description?: string } | undefined;
  const indhold = laes(renderToStaticMarkup(<side.default />));
  const metaTekster = [title, meta.description, og?.title, og?.description, ...((meta.keywords as string[]) ?? [])];
  return {
    title,
    description: meta.description ?? "",
    h1: indhold.h1,
    saetninger: [...indhold.saetninger, ...metaTekster.filter((s): s is string => Boolean(s)).flatMap(saetninger)],
  };
}

describe.each(ARTIKLER)("$slug", (a) => {
  test("titel, h1 og metadata er 2027", async () => {
    const s = await render(a);
    expect(s.title).toContain("2027");
    expect(s.title).not.toContain("2026");
    expect(s.h1).toContain("2027");
    expect(s.h1).not.toContain("2026");
    expect(s.title.length, s.title).toBeLessThanOrEqual(60);
    expect(s.description.length, s.description).toBeLessThanOrEqual(155);
  });

  test("datoen er opdateringen og står i bylinen", async () => {
    const s = await render(a);
    expect(blogArtikel(a.slug).opdateret).toBe("2027-01-02");
    expect(s.saetninger.join("\n")).toContain("Opdateret 2. januar 2027");
  });

  test("beløb, der kun gjaldt i 2026, står med årstallet", async () => {
    const s = await render(a);
    const fund = s.saetninger.filter(
      (x) => !x.includes("2026") && KUN_2026.some((r) => r.test(x)) && !a.tilfaeldigt?.some(([f]) => x.includes(f)),
    );
    expect(fund).toEqual([]);
  });

  test("2026 står kun, hvor teksten med vilje omtaler 2026", async () => {
    const s = await render(a);
    const fund = s.saetninger.filter(
      (x) => x.includes("2026") && !a.om2026.some(([f]) => (typeof f === "string" ? x.includes(f) : f.test(x))),
    );
    expect(fund).toEqual([]);
  });
});
