/**
 * What the Danish site calculates and shows on each side of New Year 2027.
 *
 * Every page is rendered from a bundle "built" on a made-up date (`SATS_DATO`),
 * filled in with made-up numbers and compared with amounts written out below:
 *
 * - 31 December 2026: 2026 can still be chosen and gives the 2026 amounts, and
 *   everything that follows the year in force (front page, categories, API)
 *   says 2026.
 * - 1 January 2027: every calculator opens on the 2027 amounts.
 * - 4 January 2027: barsels- and sygedagpenge switch (first Monday in January).
 *
 * The last block scans all Danish pages for amounts that only exist in the 2026
 * rate file, so a new calculator that forgets the switch is caught too.
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { NextRequest } from "next/server";
import { cloneElement, isValidElement, type ReactNode } from "react";
import { afterAll, afterEach, describe, expect, test, vi } from "vitest";
import { satserFor } from "@/lib/satser";

// /elpris-i-dag reads the router when it has no prices. Next always mounts one.
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh: () => {} }),
}));

vi.mock("@/lib/get-locale", async () => {
  const { getDomainConfigByLocale } = await import("@/lib/domain-config");
  return {
    getLocale: async () => "da",
    getCurrentDomainConfig: async () => getDomainConfigByLocale("da"),
  };
});

const DEC = "2026-12-31";
const JAN = "2027-01-01";
const BARSEL_START = "2027-01-04";

interface Case {
  slug: string;
  /** Made-up input: element id, or `#n` for the n-th text field on the page. */
  felter: Record<string, string>;
  /** Amounts that must show for that year, and must not show for the other. */
  tal: { 2026: string[]; 2027: string[] };
}

/** Calculators with a year selector. The comments show the arithmetic by hand. */
const MED_AARVAELGER: Case[] = [
  { slug: "loen-efter-skat", felter: { "#0": "60000" }, tal: { 2026: ["447.314"], 2027: ["449.724"] } },
  { slug: "brutto-netto", felter: { "#0": "30000" }, tal: { 2026: ["46.529"], 2027: ["46.382"] } },
  // (900.000 × 92 % − 777.900) × 7,5 % and (828.000 − 800.500) × 7,5 %
  { slug: "topskat", felter: { "#0": "900000" }, tal: { 2026: ["3.758", "359.935"], 2027: ["2.063", "355.858"] } },
  // 79.400 × 27 % and 89.600 × 27 %, the rest × 42 %
  { slug: "aktieskat", felter: { "#0": "150000" }, tal: { 2026: ["21.438", "29.652"], 2027: ["24.192", "25.368"] } },
  // 96 km × 216 days × 3,17 kr. + 7.000 + 9.000 and 96 × 216 × 2,44 kr. + 7.000 + 9.200
  { slug: "skattefradrag", felter: { afstandKm: "60", haandvaerker: "20000", fagforening: "9000" }, tal: { 2026: ["81.733"], 2027: ["66.796"] } },
  // (80 − 24) km × 225 days × 3,17 kr. and × 2,44 kr.
  { slug: "befordringsfradrag", felter: { "befordringsfradrag-kmperdag": "80" }, tal: { 2026: ["39.942"], 2027: ["30.744"] } },
  // 7.680 km × 3,94 kr. and × 4,13 kr.
  { slug: "koerselsgodtgoerelse", felter: { "#0": "80" }, tal: { 2026: ["30.259"], 2027: ["31.718"] } },
  // (1.000.000 − 392.300) × 15 % and (1.000.000 − 403.700) × 15 %
  { slug: "arveafgift", felter: { "#0": "1000000" }, tal: { 2026: ["91.155"], 2027: ["89.445"] } },
  // (100.000 − 80.600) × 15 % and (100.000 − 83.000) × 15 %
  { slug: "gaveafgift", felter: { "#0": "100000" }, tal: { 2026: ["2.910"], 2027: ["2.550"] } },
  // 20 % of 12.000 − 9.900 and of 12.000 − 10.200
  { slug: "aldersopsparing", felter: { "aarlig-indbetaling": "12000" }, tal: { 2026: ["2.100"], 2027: ["1.800"] } },
  { slug: "pension", felter: { "#0": "66" }, tal: { 2026: ["16.273"], 2027: ["16.672"] } },
  // 12 × 16.273 + 26.900 and 12 × 16.672 + 27.700
  { slug: "folkepension", felter: { "#0": "35000" }, tal: { 2026: ["222.176"], 2027: ["227.764"] } },
  { slug: "aeldrecheck", felter: { "#0": "25000" }, tal: { 2026: ["26.900"], 2027: ["27.700"] } },
  // (120.000 − 94.100) × 30 % and (120.000 − 96.500) × 30 %
  { slug: "foertidspension", felter: { "#0": "120000" }, tal: { 2026: ["7.770"], 2027: ["7.050"] } },
  { slug: "tidlig-pension", felter: { "#0": "44" }, tal: { 2026: ["15.650"], 2027: ["19.148"] } },
  { slug: "efterloen", felter: { "efterloen-foedselsaar": "1964" }, tal: { 2026: ["20.057"], 2027: ["20.489"] } },
  { slug: "dagpenge", felter: { "#0": "42000" }, tal: { 2026: ["22.041"], 2027: ["22.515"] } },
  // 1.430 and 1.612 kr. per quarter: half of 16.992 / 17.328 minus 2 % of the income above 961.100 / 989.100
  { slug: "boernepenge", felter: { "boernepeng-indkomst": "1100000" }, tal: { 2026: ["1.430", "5.718"], 2027: ["1.612", "6.446"] } },
  {
    slug: "boligstoette",
    felter: { husleje: "8000", indkomst: "180000", formue: "0", areal: "65", personer: "*", born: "*", pensionstatus: "*" },
    tal: { 2026: ["1.194"], 2027: ["1.216"] },
  },
  // 60 % of the capped rent − 18 % of the income above the threshold: 60.165 − 14.346 and 61.200 − 13.770
  { slug: "boligsikring", felter: { husleje: "8500" }, tal: { 2026: ["45.819"], 2027: ["47.430"] } },
  // 12 × 7.426 and 12 × 7.608
  { slug: "su", felter: { "#0": "25000" }, tal: { 2026: ["89.112"], 2027: ["91.296"] } },
  { slug: "fleksjob", felter: { "#3": "15" }, tal: { 2026: ["21.600"], 2027: ["22.065"] } },
  { slug: "fratraedelsesgodtgoerelse", felter: { "#0": "50000" }, tal: { 2026: ["32.320"], 2027: ["32.313"] } },
];

/** The amount depends on the year, but the new rate starts on the first Monday in January. */
const FRA_FOERSTE_MANDAG: Case[] = [
  { slug: "sygedagpenge", felter: { maanedsloen: "42000" }, tal: { 2026: ["5.085"], 2027: ["5.195"] } },
  { slug: "barselsdagpenge", felter: { "#0": "42000" }, tal: { 2026: ["5.085"], 2027: ["5.195"] } },
];

/** No year selector: the page names the year it calculates for in its heading. */
const KUN_VIST_AAR: Case[] = [
  { slug: "skatteprocent", felter: { "#0": "550000" }, tal: { 2026: [], 2027: ["190.463"] } },
  { slug: "kirkeskat", felter: { "#0": "500000" }, tal: { 2026: ["0,867"], 2027: ["0,871"] } },
  // 2 × 1.522 + 197
  { slug: "boernebidrag", felter: { "#0": "700000" }, tal: { 2026: [], 2027: ["3.241"] } },
  { slug: "feriepenge", felter: { "feriepenge-brutto": "42000" }, tal: { 2026: [], 2027: ["63.000"] } },
];

/** Renders async server components too: awaits each one and inlines the result. */
async function loes(node: unknown): Promise<unknown> {
  if (Array.isArray(node)) return Promise.all(node.map(loes));
  if (!isValidElement<Record<string, unknown>>(node)) return node;
  if (typeof node.type === "function" && node.type.constructor.name === "AsyncFunction") {
    return loes(await (node.type as (p: unknown) => Promise<ReactNode>)(node.props));
  }
  const props: Record<string, unknown> = {};
  for (const [navn, vaerdi] of Object.entries(node.props)) {
    if (navn === "children" || isValidElement(vaerdi) || Array.isArray(vaerdi)) props[navn] = await loes(vaerdi);
  }
  const { children, ...rest } = props;
  return Array.isArray(children)
    ? cloneElement(node, rest, ...(children as ReactNode[]))
    : cloneElement(node, props);
}

/** Fresh modules, as in a bundle built on `dato` and opened the same day. */
function byg(dato: string) {
  vi.resetModules();
  vi.stubEnv("SATS_DATO", dato);
  vi.stubGlobal("fetch", async () => {
    throw new Error("offline");
  });
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${dato}T11:00:00Z`) });
}

async function visSide(sti: string, params: Record<string, string> = {}): Promise<HTMLElement> {
  const { LocaleProvider } = await import("@/components/LocaleProvider");
  const { getDomainConfigByLocale } = await import("@/lib/domain-config");
  const { default: Page } = await import(sti === "" ? "./page.tsx" : `./${sti}/page.tsx`);
  const element = await loes(
    await Page({ params: Promise.resolve({ domain: "minberegner.dk", ...params }), searchParams: Promise.resolve({}) }),
  );
  // Swallow act() warnings from next/link prefetching after the assertions.
  vi.spyOn(console, "error").mockImplementation(() => {});
  let container!: HTMLElement;
  await act(async () => {
    ({ container } = render(
      <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
        {element as ReactNode}
      </LocaleProvider>,
    ));
  });
  return container;
}

async function udfyld(container: HTMLElement, felter: Record<string, string>) {
  for (const [noegle, vaerdi] of Object.entries(felter)) {
    // Calculators loaded with next/dynamic appear a moment after the page.
    const felt = await vi.waitFor(() => {
      const f = noegle.startsWith("#")
        ? container.querySelectorAll<HTMLInputElement>(
            "input[type=number],input[inputmode=decimal],input[inputmode=numeric]",
          )[Number(noegle.slice(1))]
        : container.querySelector<HTMLInputElement>(`[id="${noegle}"]`);
      if (!f) throw new Error(`Feltet ${noegle} findes ikke`);
      return f;
    }, 5000);
    // "*" picks the first real option in a select.
    const value = vaerdi === "*" ? (felt as unknown as HTMLSelectElement).options[1].value : vaerdi;
    await act(async () => {
      fireEvent.change(felt, { target: { value } });
    });
  }
}

const aarsknap = (container: HTMLElement, aar: number) =>
  [...container.querySelectorAll<HTMLInputElement>("input[type=radio]")].find((r) => r.value === String(aar));

async function vaelgAar(container: HTMLElement, aar: number) {
  const knap = aarsknap(container, aar);
  if (!knap) throw new Error(`Året ${aar} kan ikke vælges`);
  await act(async () => {
    fireEvent.click(knap);
  });
}

/** `tal` as a whole number: "1.216" is not found in "11.216" or "1.216,50". */
const harTal = (tekst: string, tal: string) =>
  new RegExp(`(?<![\\d.,])${tal.replaceAll(".", "\\.")}(?!\\d|[.,]\\d)`).test(tekst);

async function forventTal(container: HTMLElement, vist: string[], ikkeVist: string[]) {
  await vi.waitFor(() => {
    const tekst = container.textContent ?? "";
    expect(vist.filter((t) => !harTal(tekst, t)), "mangler på siden").toEqual([]);
  }, 3000);
  const tekst = container.textContent ?? "";
  expect(ikkeVist.filter((t) => harTal(tekst, t)), "står på siden med det forkerte år").toEqual([]);
}

afterEach(() => {
  cleanup();
  // A chosen year is written to the address and would follow into the next page.
  window.history.replaceState({}, "", "/");
});
afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe.each(MED_AARVAELGER)("/$slug", ({ slug, felter, tal }) => {
  test("31/12-2026: 2026 kan vælges og regner med 2026-satser", async () => {
    byg(DEC);
    const side = await visSide(slug);
    await udfyld(side, felter);
    // From 1 December the site opens on next year, clearly marked in the selector.
    expect(aarsknap(side, 2027)?.checked).toBe(true);
    await vaelgAar(side, 2026);
    await forventTal(side.querySelector("main") ?? side, tal[2026], []);
  });

  test("1/1-2027: åbner på 2027 og regner med 2027-satser", async () => {
    byg(JAN);
    const side = await visSide(slug);
    await udfyld(side, felter);
    expect(aarsknap(side, 2027)?.checked).toBe(true);
    await forventTal(side, tal[2027], tal[2026]);
  });
});

describe.each(FRA_FOERSTE_MANDAG)("/$slug", ({ slug, felter, tal }) => {
  const NOTE = /Satserne for\s*2027\s*gælder fra\s*4\s*\.\s*januar\s*2027/;

  test.each([DEC, JAN])("%s: siger at 2027-satsen først gælder fra 4. januar", async (dato) => {
    byg(dato);
    const side = await visSide(slug);
    await udfyld(side, felter);
    expect(side.textContent).toMatch(NOTE);
    await forventTal(side, tal[2027], []);
    await vaelgAar(side, 2026);
    await forventTal(side, tal[2026], []);
  });

  test("4/1-2027: 2027-satsen gælder uden forbehold", async () => {
    byg(BARSEL_START);
    const side = await visSide(slug);
    await udfyld(side, felter);
    expect(side.textContent).not.toMatch(NOTE);
    await forventTal(side, tal[2027], []);
  });
});

describe.each(KUN_VIST_AAR)("/$slug", ({ slug, felter, tal }) => {
  test.each([DEC, JAN])("%s: regner for 2027 og skriver det i overskriften", async (dato) => {
    byg(dato);
    const side = await visSide(slug);
    await udfyld(side, felter);
    expect(side.querySelector("h1")?.textContent).toContain("2027");
    await forventTal(side, tal[2027], tal[2026]);
  });
});

describe("det gældende år: forside, kategorier og API", () => {
  const loen = async () => {
    const { GET } = await import("@/app/api/v1/loen/route");
    const svar = await GET(new NextRequest("https://minberegner.dk/api/v1/loen?brutto=480000&kommuneskat=23.39"));
    return svar.json();
  };

  // Net pay by hand: 441.600 − (441.600 − personfradrag) × 12,01 %
  // − (441.600 − personfradrag − 61.200 − jobfradrag) × 23,39 %.
  test.each([
    [DEC, 2026, 61_200, 319_465],
    [JAN, 2027, 61_200, 320_055],
  ] as const)("%s: /api/v1/loen regner med %i", async (dato, aar, beskaeftigelsesfradrag, netto) => {
    byg(dato);
    expect(await loen()).toMatchObject({
      satser_aar: aar,
      beskaeftigelsesfradrag,
      netto_aarlig: netto,
    });
    const { GET } = await import("@/app/api/v1/route");
    const beskrivelse = JSON.stringify(await (await GET()).json());
    expect(beskrivelse).toContain(`${aar}-satser`);
    expect(beskrivelse).not.toContain(`${aar === 2026 ? 2027 : 2026}`);
  });

  test.each([
    [DEC, 2026],
    [JAN, 2027],
  ] as const)("%s: forsiden og kategorisiderne skriver %i", async (dato, aar) => {
    byg(dato);
    const andet = aar === 2026 ? "2027" : "2026";
    const { getAllCategorySlugs } = await import("@/lib/categories");
    for (const slug of getAllCategorySlugs()) {
      const side = await visSide("kategori/[slug]", { slug });
      expect((side.textContent ?? "").match(new RegExp(`${andet}-(satser|regler)`)), slug).toBeNull();
      cleanup();
    }
    const familie = await visSide("kategori/[slug]", { slug: "familie" });
    // Børne- og ungeydelse 0-2 years per quarter.
    await forventTal(familie, [aar === 2026 ? "5.370" : "5.478"], [aar === 2026 ? "5.478" : "5.370"]);
    cleanup();
    const forside = await visSide("");
    expect(forside.textContent).toContain(String(aar));
    expect((forside.textContent ?? "").match(new RegExp(`${andet}-(satser|regler)`))).toBeNull();
  });

  test.each([
    [DEC, "5.085", "5.195"],
    [JAN, "5.085", "5.195"],
    [BARSEL_START, "5.195", "5.085"],
  ])("%s: familiekategorien skriver %s kr. i barselsdagpenge", async (dato, gaelder, andet) => {
    byg(dato);
    await forventTal(await visSide("kategori/[slug]", { slug: "familie" }), [gaelder], [andet]);
  });
});

describe("alle danske sider 1/1-2027", () => {
  /**
   * Every amount above 1.000 in a rate file, formatted as on the page. Whole
   * thousands (20.000 km, 600.000 kr.) are left out: they turn up everywhere.
   */
  const beloeb = (vaerdi: unknown): string[] => {
    if (typeof vaerdi === "number") {
      return vaerdi > 1000 && vaerdi % 1000 !== 0 && !(vaerdi >= 1900 && vaerdi <= 2100) ? [vaerdi.toLocaleString("da-DK")] : [];
    }
    return vaerdi && typeof vaerdi === "object" ? Object.values(vaerdi).flatMap(beloeb) : [];
  };
  const i2027 = new Set(beloeb(satserFor(2027)));
  const kun2026 = [...new Set(beloeb(satserFor(2026)))].filter((b) => !i2027.has(b));

  /** Same digits, different thing: an amount that is not a rate. */
  const TILFAELDIGE: Record<string, string[]> = {
    elberegner: ["1.643"],
    "kulhydrater-i-madvarer": ["1.282"],
    "vitamin-b12": ["1.483"],
  };
  /** Nested async server components, which the test renderer cannot run. No rates on them. */
  const KAN_IKKE_VISES = ["helligdage"];

  test("listen over beløb, der kun findes i 2026, er ikke tom", () => {
    expect(kun2026.length).toBeGreaterThan(50);
    expect(kun2026).toContain("5.370");
  });

  test("viser intet 2026-beløb uden at skrive, at det er fra 2026", async () => {
    byg(JAN);
    const slugs = readdirSync(__dirname).filter(
      (mappe) => !KAN_IKKE_VISES.includes(mappe) && existsSync(join(__dirname, mappe, "page.tsx")),
    );
    const fund: string[] = [];
    let vist = 0;
    for (const slug of slugs) {
      let side: HTMLElement;
      try {
        side = await visSide(slug);
      } catch (fejl) {
        // Swedish and Norwegian pages answer 404 on the Danish site.
        if (String(fejl).includes("NEXT_HTTP_ERROR_FALLBACK;404")) continue;
        throw new Error(`/${slug} kunne ikke vises`, { cause: fejl });
      }
      vist += 1;
      for (const blok of side.querySelectorAll("p,li,td,dd,h1,h2,h3,span,div")) {
        const egen = [...blok.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && /\d/.test(n.textContent ?? ""));
        if (!egen) continue;
        const tekst = blok.textContent ?? "";
        const sammenhaeng = blok.closest("table,p,li")?.textContent ?? tekst;
        if (sammenhaeng.includes("2026")) {
          if (/2026-(satser|regler)/.test(tekst) && !tekst.includes("2027")) fund.push(`/${slug}: ${tekst.slice(0, 120)}`);
          continue;
        }
        for (const b of kun2026) {
          if (harTal(tekst, b) && !TILFAELDIGE[slug]?.includes(b)) fund.push(`/${slug}: ${b} i "${tekst.slice(0, 120)}"`);
        }
      }
      cleanup();
    }
    expect(vist).toBeGreaterThan(150);
    expect([...new Set(fund)]).toEqual([]);
  }, 180_000);
});

test.each([DEC, JAN])("kørselsgodtgørelse bygget %s nævner kun forhøjelsen i 2026", async (dato) => {
  byg(dato);
  const side = await visSide("koerselsgodtgoerelse");
  const NOTE = "men forhøjelsen gælder ikke godtgørelsen";
  expect(side.textContent).not.toContain(NOTE);
  await vaelgAar(side, 2026);
  expect(side.textContent).toContain(NOTE);
  expect(side.textContent).not.toContain("den sats gælder ikke godtgørelsen");
});
