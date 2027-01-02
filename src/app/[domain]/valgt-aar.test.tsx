/**
 * The copy of every rate page follows the year selector. Each Danish page is
 * rendered without its calculator, the year is published the way `AarVaelger`
 * does it, and the visible text must not quote an amount that only exists in the
 * other year's rate file, unless the sentence names that year. A page whose copy is
 * locked to one year names that year everywhere, so every sentence that names only
 * the other year must be listed in `OTHER_YEAR`.
 */
import { act, cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { LocaleProvider } from "@/components/LocaleProvider";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { satserFor } from "@/lib/satser";
import { setValgtAar } from "@/lib/valgt-aar";

// The build date decides the default year (2027 from 1/12-2026).
vi.hoisted(() => {
  process.env.SATS_DATO = "2027-01-02";
});

const empty = vi.hoisted(() => () => ({ default: () => null }));

vi.mock("@/lib/get-locale", async () => {
  const { getDomainConfigByLocale } = await import("@/lib/domain-config");
  return {
    getLocale: async () => "da",
    getCurrentDomainConfig: async () => getDomainConfigByLocale("da"),
  };
});
vi.mock("next/dynamic", () => ({ default: () => () => null }));

// Calculators, ads, affiliate boxes and link lists are not the page's copy.
vi.mock("@/components/RentefradragBeregner", empty);
vi.mock("@/components/BefordringsfradragBeregner", empty);
vi.mock("@/components/BruttoNettoBeregner", empty);
vi.mock("@/components/TopskatBeregner", empty);
vi.mock("@/components/AktieskatBeregner", empty);
vi.mock("@/components/SkatteprocentBeregner", empty);
vi.mock("@/components/KirkeskatBeregner", empty);
vi.mock("@/components/GaveafgiftBeregner", empty);
vi.mock("@/components/ArveafgiftBeregner", empty);
vi.mock("@/components/KoerselsgodtgoerelseBeregner", empty);
vi.mock("@/components/BoernebidragBeregner", empty);
vi.mock("@/components/BoernepengBeregner", empty);
vi.mock("@/components/NaesteUdbetalingsdato", empty);
vi.mock("@/components/SuIndtaegtsgraense", empty);
vi.mock("@/components/SUBeregner", async (original) => ({
  ...(await original<typeof import("@/components/SUBeregner")>()),
  default: () => null,
}));
vi.mock("@/components/DagpengeBeregner", empty);
vi.mock("@/components/SygedagpengeBeregner", empty);
vi.mock("@/components/BarselBeregner", () => ({ default: () => null, BarselPartnere: () => null }));
vi.mock("@/components/FolkepensionBeregner", empty);
vi.mock("@/components/EfterloensBeregner", empty);
vi.mock("@/components/AldersopsparingsBeregner", empty);
vi.mock("@/components/BoligstoetteBeregner", empty);
vi.mock("@/components/BoligsikringBeregner", empty);
vi.mock("@/components/FratraedelsesgodtgoerelseBeregner", empty);
vi.mock("@/components/FleksjobBeregner", empty);
vi.mock("@/components/FoertidspensionBeregner", empty);
vi.mock("@/components/TidligPensionBeregner", empty);
vi.mock("@/components/ads/AdBanner", () => ({ AdSlot: () => null }));
vi.mock("@/components/AffiliateBox", () => ({
  AffiliateBox: () => null,
  BoliglaanAffiliate: () => null,
  TestamenteAffiliate: () => null,
}));
vi.mock("@/components/TimeTrackTipBox", empty);
vi.mock("@/components/Breadcrumbs", empty);
vi.mock("@/components/Sidebar", empty);
vi.mock("@/components/RelateredeArtikler", empty);
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null, RelatedCalculators: () => null }));
vi.mock("@/components/shell/PopularRail", () => ({ PopularRail: () => null }));

type PageModule = { default: () => Promise<ReactNode> | ReactNode };

const PAGES: Record<string, () => Promise<PageModule>> = {
  rentefradrag: () => import("./rentefradrag/page"),
  befordringsfradrag: () => import("./befordringsfradrag/page"),
  "loen-efter-skat": () => import("./loen-efter-skat/page"),
  "brutto-netto": () => import("./brutto-netto/page"),
  topskat: () => import("./topskat/page"),
  aktieskat: () => import("./aktieskat/page"),
  skattefradrag: () => import("./skattefradrag/page"),
  skatteprocent: () => import("./skatteprocent/page"),
  kirkeskat: () => import("./kirkeskat/page"),
  gaveafgift: () => import("./gaveafgift/page"),
  arveafgift: () => import("./arveafgift/page"),
  koerselsgodtgoerelse: () => import("./koerselsgodtgoerelse/page"),
  boernebidrag: () => import("./boernebidrag/page"),
  boernepenge: () => import("./boernepenge/page"),
  su: () => import("./su/page"),
  dagpenge: () => import("./dagpenge/page"),
  sygedagpenge: () => import("./sygedagpenge/page"),
  barselsdagpenge: () => import("./barselsdagpenge/page"),
  pension: () => import("./pension/page"),
  folkepension: () => import("./folkepension/page"),
  aeldrecheck: () => import("./aeldrecheck/page"),
  efterloen: () => import("./efterloen/page"),
  aldersopsparing: () => import("./aldersopsparing/page"),
  boligstoette: () => import("./boligstoette/page"),
  boligsikring: () => import("./boligsikring/page"),
  fratraedelsesgodtgoerelse: () => import("./fratraedelsesgodtgoerelse/page"),
  fleksjob: () => import("./fleksjob/page"),
  foertidspension: () => import("./foertidspension/page"),
  "tidlig-pension": () => import("./tidlig-pension/page"),
};

const YEARS = [2026, 2027] as const;

/** Fixed example inputs and limits that also happen to be an amount in one rate file. */
const FIXED_AMOUNTS: Record<string, string[]> = {
  kirkeskat: ["600.000"],
  // Example monthly pay in the table.
  barselsdagpenge: ["20.000"],
  koerselsgodtgoerelse: ["20.000"],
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

const onlyIn = (aar: number, other: number) => {
  const others = amounts(satserFor(other));
  return [...amounts(satserFor(aar))].filter((a) => !others.has(a));
};

const sentences = (text: string) => text.split(/(?<=[.?!])\s+(?=[A-ZÆØÅ])/);

const contains = (sentence: string, amount: string) =>
  new RegExp(`(?<![\\d.,])${amount.replaceAll(".", "\\.")}(?![.,]?\\d)`).test(sentence);

/** A table with one column per year is a comparison, labelled by its headers. */
const comparesYears = (table: Element) => {
  const headers = [...table.querySelectorAll("thead th")].map((th) => th.textContent?.trim());
  return YEARS.every((year) => headers.includes(String(year)));
};

/** The text of the page, one entry per paragraph, list item or table row. */
function blocks(container: HTMLElement, other: number): string[] {
  const copy = container.cloneNode(true) as HTMLElement;
  for (const table of copy.querySelectorAll("table")) if (comparesYears(table)) table.remove();
  // A question about the other year may quote its amounts.
  for (const item of copy.querySelectorAll("details")) {
    if (item.querySelector(":scope > summary h3")?.textContent?.includes(String(other))) item.remove();
  }
  const found = new Map<Element, string>();
  const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement!;
    if (parent.closest("script")) continue;
    const row = parent.closest("tr");
    const block = row ?? parent.closest("p,li,h1,h2,h3,h4,caption,summary,div,section") ?? parent;
    const space = row && found.has(block) ? " " : "";
    found.set(block, (found.get(block) ?? "") + space + node.textContent);
  }
  return [...found.values()];
}

const leaks = (slug: string, container: HTMLElement, aar: number, other: number) => {
  const foreign = onlyIn(other, aar).filter((a) => !FIXED_AMOUNTS[slug]?.includes(a));
  return blocks(container, other)
    .flatMap(sentences)
    .filter((s) => !s.includes(String(other)))
    .flatMap((s) => foreign.filter((a) => contains(s, a)).map((a) => `${a}: ${s}`));
};

/** Sentences that name only the other year on purpose, per page. */
const OTHER_YEAR: Record<string, RegExp[]> = {
  befordringsfradrag: [/^Hvad bliver kørselsfradraget i 2027/],
  // The 2026 tax reform is still the current system.
  "loen-efter-skat": [/^Fra 2026 er den gamle topskat/, /^Opdateret med 2026-skattereform/, /nye skattesystem fra 2026/],
  topskat: [/^Siden 2026 har Danmark/],
  // The rule for siblings changed on 1 January 2027.
  gaveafgift: [/^Til og med 2026 beskattes/, /^For gaver, der gives efter 1\. januar 2027/],
  arveafgift: [/^Til og med 2026 betalte/, /Fra 1\. januar 2027 er tillægsafgiften/, /^Ændres reglerne for søskende i 2027/],
  koerselsgodtgoerelse: [/^Skattestyrelsen: Skatterådet fastsætter/],
  // Comparisons and quoted sources that state their year.
  boernepenge: [/stiger fra 961\.100 kr\. i 2026 til/],
  su: [/3,1 % fra oktober 2026/],
  aeldrecheck: [/^202[67] 2[67]\.[79]00 kr\./, /mere end i 2026\.$/],
  aldersopsparing: [/Skatteministeriet, beløbsgrænser for 2027/, /^skat\.dk «Alle kan indbetale/, /^info\.skat\.dk \(C\.A\.10\.2\.6\.3\.3\.1\)/],
  boligsikring: [/VEJ nr 9336 af 24\/03\/2026/, /^Maksimum i 2026: bm\.dk/],
  "tidlig-pension": [/fra 2027 få op til 4 år/, /tidlig pension i 2027/, /^Fra 1\. januar 2027 kan du få/],
};

/** "Verificeret 2026-12-24": when a source was read, not which year the copy is about. */
const READ_DATE = /(verificeret|kontrolleret|læst|hentet|gennemgået)\b.*2026/i;

const strayYears = (slug: string, container: HTMLElement, aar: number, other: number) =>
  blocks(container, other)
    .flatMap(sentences)
    .filter((s) => new RegExp(`(?<!\\d)${other}(?!\\d)`).test(s) && !new RegExp(`(?<!\\d)${aar}(?!\\d)`).test(s))
    .filter((s) => !READ_DATE.test(s))
    .filter((s) => !OTHER_YEAR[slug]?.some((r) => r.test(s)));

const numbers = (container: HTMLElement) => (container.textContent?.match(/\d[\d.,]*/g) ?? []).join(" ");

describe("page copy follows the chosen rate year", () => {
  afterEach(() => {
    cleanup();
    act(() => setValgtAar(undefined));
  });

  test.each(Object.keys(PAGES))("%s", async (slug) => {
    const { default: Page } = await PAGES[slug]();
    const element = (
      <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
        {await Page()}
      </LocaleProvider>
    );

    const server = document.createElement("div");
    server.innerHTML = renderToString(element);
    expect(leaks(slug, server, 2027, 2026), "server HTML").toEqual([]);

    const { container } = render(element);
    const shown: Record<number, string> = {};
    for (const [aar, other] of [
      [2026, 2027],
      [2027, 2026],
    ]) {
      act(() => setValgtAar(aar));
      expect(leaks(slug, container, aar, other), `copy for ${aar}`).toEqual([]);
      expect(strayYears(slug, container, aar, other), `copy for ${aar} names ${other}`).toEqual([]);
      expect(container.querySelectorAll("h1")).toHaveLength(1);
      shown[aar] = numbers(container);
    }
    expect(shown[2026]).not.toBe(shown[2027]);
  });
});
