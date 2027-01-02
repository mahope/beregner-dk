import { text } from "node:stream/consumers";
import { lazy, type ComponentType, type ReactElement } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { LocaleProvider } from "@/components/LocaleProvider";
import { RenderTidProvider } from "@/components/RenderTidProvider";
import { MAX_ADS_PER_CALCULATOR_PAGE } from "@/lib/ads";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import type { Locale } from "@/lib/i18n";
import { iDagPaSiden } from "@/lib/lokal-dato";

vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(),
  getCurrentDomainConfig: vi.fn(),
}));

const navigation = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  useSearchParams: () => new URLSearchParams(),
}));

// The build server-renders next/dynamic components; without its compiler they stay empty here.
vi.mock("next/dynamic", () => ({
  default: (load: () => Promise<{ default: ComponentType }>) => lazy(load),
}));

type PageModule = { default: (props: never) => ReactElement | null | Promise<ReactElement | null> };
interface AdPage {
  path: string;
  slots: string[];
  load: () => Promise<PageModule>;
  dato?: string;
  /** The Swedish route, when the page has its own. */
  se?: { path: string; load: () => Promise<PageModule>; dato?: string };
}

const result = ["result"];

/** Danish pages outside CalculatorShell that place their own slots (docs/annoncer.md). */
const PAGES: AdPage[] = [
  { path: "/rentefradrag", slots: result, load: () => import("@/app/[domain]/rentefradrag/page") },
  { path: "/boligstoette", slots: result, load: () => import("@/app/[domain]/boligstoette/page") },
  { path: "/promille", slots: result, load: () => import("@/app/[domain]/promille/page") },
  { path: "/elberegner", slots: result, load: () => import("@/app/[domain]/elberegner/page") },
  { path: "/alkoholenheder", slots: result, load: () => import("@/app/[domain]/alkoholenheder/page") },
  { path: "/brok", slots: result, load: () => import("@/app/[domain]/brok/page") },
  { path: "/loen-konverter", slots: result, load: () => import("@/app/[domain]/loen-konverter/page") },
  { path: "/procent", slots: result, load: () => import("@/app/[domain]/procent/page") },
  { path: "/rabat", slots: result, load: () => import("@/app/[domain]/rabat/page") },
  { path: "/braendstof", slots: result, load: () => import("@/app/[domain]/braendstof/page") },
  {
    path: "/dage-til/juledagen",
    slots: result,
    load: () => import("@/app/[domain]/dage-til/[dato]/page"),
    dato: "juledagen",
    se: { path: "/dagar-till/juldagen", load: () => import("@/app/[domain]/dagar-till/[dato]/page"), dato: "juldagen" },
  },
  { path: "/opsparing", slots: result, load: () => import("@/app/[domain]/opsparing/page") },
  { path: "/porto", slots: result, load: () => import("@/app/[domain]/porto/page") },
  { path: "/fart", slots: result, load: () => import("@/app/[domain]/fart/page") },
  { path: "/omkreds", slots: result, load: () => import("@/app/[domain]/omkreds/page") },
  { path: "/rumfang", slots: result, load: () => import("@/app/[domain]/rumfang/page") },
  { path: "/tidszone", slots: result, load: () => import("@/app/[domain]/tidszone/page") },
  { path: "/renteberegner", slots: result, load: () => import("@/app/[domain]/renteberegner/page") },
  { path: "/alder", slots: result, load: () => import("@/app/[domain]/alder/page") },
  { path: "/budget", slots: result, load: () => import("@/app/[domain]/budget/page") },
  {
    path: "/arbejdsdage",
    slots: result,
    load: () => import("@/app/[domain]/arbejdsdage/page"),
    se: { path: "/arbetsdagar", load: () => import("@/app/[domain]/arbetsdagar/page") },
  },
  { path: "/boernepenge", slots: result, load: () => import("@/app/[domain]/boernepenge/page") },
  { path: "/gennemsnit", slots: result, load: () => import("@/app/[domain]/gennemsnit/page") },
  { path: "/tv-storrelse", slots: result, load: () => import("@/app/[domain]/tv-storrelse/page") },
  { path: "/ugenummer", slots: result, load: () => import("@/app/[domain]/ugenummer/page") },
  { path: "/feriepenge", slots: result, load: () => import("@/app/[domain]/feriepenge/page") },
  { path: "/ugedag", slots: result, load: () => import("@/app/[domain]/ugedag/page") },
  { path: "/topskat", slots: result, load: () => import("@/app/[domain]/topskat/page") },
  { path: "/boernebidrag", slots: result, load: () => import("@/app/[domain]/boernebidrag/page") },
  { path: "/brutto-netto", slots: result, load: () => import("@/app/[domain]/brutto-netto/page") },
  { path: "/studielaan", slots: result, load: () => import("@/app/[domain]/studielaan/page") },
  { path: "/aktieskat", slots: result, load: () => import("@/app/[domain]/aktieskat/page") },
  { path: "/byggepris", slots: result, load: () => import("@/app/[domain]/byggepris/page") },
  { path: "/loen-efter-skat", slots: result, load: () => import("@/app/[domain]/loen-efter-skat/page") },
  { path: "/ejendomsvaerdiskat", slots: result, load: () => import("@/app/[domain]/ejendomsvaerdiskat/page") },
  { path: "/boligsikring", slots: result, load: () => import("@/app/[domain]/boligsikring/page") },
  { path: "/pension", slots: result, load: () => import("@/app/[domain]/pension/page") },
  { path: "/beton", slots: result, load: () => import("@/app/[domain]/beton/page") },
  { path: "/skattefradrag", slots: result, load: () => import("@/app/[domain]/skattefradrag/page") },
  { path: "/ohm", slots: result, load: () => import("@/app/[domain]/ohm/page") },
  { path: "/loenstigning", slots: result, load: () => import("@/app/[domain]/loenstigning/page") },
  { path: "/del-regning", slots: result, load: () => import("@/app/[domain]/del-regning/page") },
  { path: "/portioner", slots: result, load: () => import("@/app/[domain]/portioner/page") },
  { path: "/rejsebudget", slots: result, load: () => import("@/app/[domain]/rejsebudget/page") },
  { path: "/hundealder", slots: result, load: () => import("@/app/[domain]/hundealder/page") },
  { path: "/areal", slots: result, load: () => import("@/app/[domain]/areal/page") },
  { path: "/gaveafgift", slots: result, load: () => import("@/app/[domain]/gaveafgift/page") },
  { path: "/skatteprocent", slots: result, load: () => import("@/app/[domain]/skatteprocent/page") },
  { path: "/laaneberegner", slots: result, load: () => import("@/app/[domain]/laaneberegner/page") },
  { path: "/nutidskroner", slots: result, load: () => import("@/app/[domain]/nutidskroner/page") },
  { path: "/isolation", slots: result, load: () => import("@/app/[domain]/isolation/page") },
  { path: "/pace", slots: result, load: () => import("@/app/[domain]/pace/page") },
  { path: "/andelsbolig", slots: result, load: () => import("@/app/[domain]/andelsbolig/page") },
  { path: "/maling", slots: result, load: () => import("@/app/[domain]/maling/page") },
  { path: "/aldersopsparing", slots: result, load: () => import("@/app/[domain]/aldersopsparing/page") },
  { path: "/planetvaegt", slots: result, load: () => import("@/app/[domain]/planetvaegt/page") },
  { path: "/laanekapacitet", slots: result, load: () => import("@/app/[domain]/laanekapacitet/page") },
  { path: "/afkast", slots: result, load: () => import("@/app/[domain]/afkast/page") },
  { path: "/renteprognose", slots: result, load: () => import("@/app/[domain]/renteprognose/page") },
  { path: "/befordringsfradrag", slots: result, load: () => import("@/app/[domain]/befordringsfradrag/page") },
  { path: "/temperatur", slots: result, load: () => import("@/app/[domain]/temperatur/page") },
  { path: "/sparemaal", slots: result, load: () => import("@/app/[domain]/sparemaal/page") },
  { path: "/gram-til-dl", slots: result, load: () => import("@/app/[domain]/gram-til-dl/page") },
  { path: "/enhedspris", slots: result, load: () => import("@/app/[domain]/enhedspris/page") },
  { path: "/kirkeskat", slots: result, load: () => import("@/app/[domain]/kirkeskat/page") },
  { path: "/retvinklet-trekant", slots: result, load: () => import("@/app/[domain]/retvinklet-trekant/page") },
  { path: "/fliser", slots: result, load: () => import("@/app/[domain]/fliser/page") },
  { path: "/boligsalg", slots: result, load: () => import("@/app/[domain]/boligsalg/page") },
  { path: "/pensionsalder", slots: result, load: () => import("@/app/[domain]/pensionsalder/page") },
  { path: "/gaeldsfri", slots: result, load: () => import("@/app/[domain]/gaeldsfri/page") },
  { path: "/laantype", slots: result, load: () => import("@/app/[domain]/laantype/page") },
  { path: "/sand-og-grus", slots: result, load: () => import("@/app/[domain]/sand-og-grus/page") },
  { path: "/elbil-lading", slots: result, load: () => import("@/app/[domain]/elbil-lading/page") },
  { path: "/bryllup", slots: result, load: () => import("@/app/[domain]/bryllup/page") },
];
const RENTEFRADRAG = PAGES[0];
const AFSTAND: AdPage = {
  path: "/afstand-mellem-adresser",
  slots: result,
  load: () => import("@/app/[domain]/afstand-mellem-adresser/page"),
};

async function renderPage(page: AdPage, locale: Locale = "da") {
  const route = (locale === "se" && page.se) || page;
  navigation.pathname = route.path;
  const domainConfig = getDomainConfigByLocale(locale);
  vi.mocked(getLocale).mockResolvedValue(locale);
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(domainConfig);
  const { default: Page } = await route.load();
  const element = await Page({ params: Promise.resolve({ dato: route.dato }) } as never);
  const now = new Date();
  // Prerender waits for async server components, like the static build does.
  const { prelude } = await prerenderToNodeStream(
    <LocaleProvider locale={locale} domainConfig={domainConfig}>
      <RenderTidProvider value={{ nu: now.toISOString(), iDag: iDagPaSiden(now, locale) }}>{element}</RenderTidProvider>
    </LocaleProvider>,
  );
  return new DOMParser().parseFromString(await text(prelude), "text/html");
}

const FOLLOWING = Node.DOCUMENT_POSITION_FOLLOWING;
const slots = (doc: Document) => [...doc.querySelectorAll<HTMLElement>("[data-ad-slot-reserved]")];
/** The affiliate box root: the closest bordered card around a sponsored link. */
const affiliateBoxes = (doc: Document) => [
  ...new Set([...doc.querySelectorAll('a[rel~="sponsored"]')].map((a) => a.closest(".border-2") as Element)),
];

/** Characters of page text between two elements, whichever comes first. */
function textBetween(a: Element, b: Element) {
  const [first, second] =
    a.compareDocumentPosition(b) & FOLLOWING ? [a, b] : [b, a];
  const range = first.ownerDocument.createRange();
  range.setStartAfter(first);
  range.setEndBefore(second);
  return range.toString().trim().length;
}

beforeEach(() => {
  // Price and inflation feeds: the pages fall back to their stored figures.
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "1");
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", "1234567890");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe.each(PAGES)("$path", (page) => {
  test("har sine pladser i den danske HTML, efter værktøjet og fri af affiliate-bokse", async () => {
    const doc = await renderPage(page);
    const found = slots(doc);
    expect(found.map((slot) => slot.dataset.adSlotReserved)).toEqual(page.slots);
    expect(found.length).toBeLessThanOrEqual(MAX_ADS_PER_CALCULATOR_PAGE);

    const fields = [...doc.querySelectorAll("input, select, textarea")];
    if (fields.length > 0) {
      expect(fields[0].compareDocumentPosition(found[0]) & FOLLOWING).toBeTruthy();
    }
    // A second tool may follow further down the article (/procent), never right below an ad.
    for (const field of fields) {
      for (const slot of found) {
        if (slot.compareDocumentPosition(field) & FOLLOWING) {
          expect(textBetween(slot, field), field.outerHTML).toBeGreaterThan(500);
        }
      }
    }
    for (const box of affiliateBoxes(doc)) {
      for (const slot of found) expect(textBetween(box, slot)).toBeGreaterThan(100);
    }
  });

  test("har ingen pladser uden flag eller slot", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "0");
    expect(slots(await renderPage(page))).toHaveLength(0);
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "1");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", "");
    expect(slots(await renderPage(page))).toHaveLength(0);
  });

  test("har hverken annoncer eller affiliate på det svenske domæne", async () => {
    const doc = await renderPage(page, "se");
    expect(doc.querySelector("h1")).not.toBeNull();
    expect(slots(doc)).toHaveLength(0);
    expect(affiliateBoxes(doc)).toHaveLength(0);
  });
});

describe.each([
  { page: RENTEFRADRAG, path: "/rentefradrag", title: "Køber du bolig?", subid: "uid=mb.rentefradrag.boligforsikring" },
  {
    page: AFSTAND,
    path: "/afstand-mellem-adresser",
    title: "Sammenlign bilforsikringer",
    subid: "epi=mb.afstand-mellem-adresser.bilforsikring",
  },
])("affiliate på $path", ({ page, title, subid }) => {
  test("vises én gang på dansk med sub-id, under værktøjet og fri af annoncerne", async () => {
    const doc = await renderPage(page);
    const boxes = affiliateBoxes(doc);
    expect(boxes).toHaveLength(1);
    expect(boxes[0].querySelector("p")?.textContent).toBe(title);
    for (const link of boxes[0].querySelectorAll("a")) expect(link.href).toContain(subid);
    const found = slots(doc);
    expect(found).toHaveLength(1);
    expect(found[0].compareDocumentPosition(boxes[0]) & FOLLOWING).toBeTruthy();
    for (const slot of found) expect(textBetween(boxes[0], slot)).toBeGreaterThan(100);
  });

  test("vises ikke på det svenske domæne", async () => {
    expect(affiliateBoxes(await renderPage(page, "se"))).toHaveLength(0);
  });
});

test("/alder linker til levetidsberegneren på dansk, ikke på svensk", async () => {
  const alder = PAGES.find((page) => page.path === "/alder") as AdPage;
  const links = (doc: Document) => [...doc.querySelectorAll('a[href="https://levetidsberegner.dk"]')];
  const danish = links(await renderPage(alder));
  expect(danish.map((link) => link.textContent)).toEqual(["Hvor gammel bliver jeg? Se levetidsberegneren"]);
  expect(links(await renderPage(alder, "se"))).toHaveLength(0);
});
