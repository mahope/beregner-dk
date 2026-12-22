import { describe, test, expect } from "vitest";
import { getPageData } from "./page-data";
import { NUTIDSKRONER_TITEL_EKSEMPEL } from "./page-data";
import { kvadratmeterEksempelLignelse } from "./kvadratmeter-eksempler";
import { alderLevet } from "./alder-levet";
import { iDagISidensTidszone } from "./lokal-dato";
import { formatNumber } from "./format";
import type { Locale } from "./i18n";
import { AKTIVT_AAR } from "./aktivt-aar";

const ARVE_BOAFGIFT: Record<number, string> = { 2026: "91.155", 2027: "89.445" };

// Check the actual examples on the routes that still publish them.
const KVADRATMETER_EKSEMPEL = kvadratmeterEksempelLignelse("se");

const REGNETE_EKSEMPLER: {
  slug: string;
  resulter: Partial<Record<Locale, string>>;
}[] = [
  // Tallene kommer fra `kvadratmeterEksempelLignelse`, samme funktion
  // `page-data.ts` skriver titlen med — ikke en afskrift her.
  { slug: "kvadratmeter", resulter: { se: KVADRATMETER_EKSEMPEL, no: KVADRATMETER_EKSEMPEL } },
  { slug: "promille", resulter: { da: "4 øl på 80 kg = 0,88 ‰", se: "4 öl på 80 kg = 0,88 ‰" } },
  { slug: "braendstof", resulter: { da: "500 km benzin koster 450 kr.", se: "500 km bensin kostar 585 kr.", no: "500 km bensin koster 450 kr." } },
  { slug: "procent", resulter: { se: "10 % av ett tal" } },
  {
    slug: "dato",
    // se: regnet efter i
    // `title-eksempel.test.ts`: 15. marts til 25. september 2026 er 194 dage.
    resulter: {
      se: "15 mar–25 sep = 194 dagar",
    },
  },
  { slug: "tidsberegner", resulter: { se: "08:30 till 16:45 = 8 t 15 min" } },
  { slug: "tidszone", resulter: { da: "Danmark er CET (UTC+1), sommertid CEST (UTC+2)", se: "12 i Sverige = 06 i New York, USA" } },
  { slug: "moms", resulter: { se: "1 000 kr. exkl. moms + 25 % = 1 250 kr." } },
  { slug: "kalorier", resulter: { da: "80 kg, 180 cm, 30 år, moderat = 2.759 kcal", se: "man 80 kg, 180 cm = 2 759 kcal/dag" } },
  // De to sider fra feature-køen, der manglede et regnestykke. Tallene kommer
  // fra de funktioner siden selv regner med — `hovedEksempel()` og
  // `EKSEMPEL_BARN` — så titlen ikke kan love en anden ydelse end beregneren.
  { slug: "renteberegner", resulter: { da: "100.000 kr. i 5 år = 1.887 kr./md.", se: "100 000 kr i 5 år = 1 887 kr/mån", no: "100 000 kr i 5 år = 1 887 kr/md" } },
  // Boafgift of 1.000.000 kr. to a child: (1.000.000 - bundfradrag) × 15 %,
  // with bundfradrag 392.300 kr. in 2026 and 403.700 kr. in 2027.
  { slug: "arveafgift", resulter: { da: `Arveafgift beregner: 1.000.000 kr. arv = ${ARVE_BOAFGIFT[AKTIVT_AAR]} kr. boafgift` } },
  // `/idealvaegt` skrev «… 72 kg ved 175 cm 175 cm» (review-fund 4/10 04:2x):
  // `IDEALVAEGT_EKSEMPEL_175` er selv bygget med højden, og titlen satte så
  // « 175 cm» til igen. Titlen lå i Googles og i fanebladet, så porten dømmer
  // både regnestykket og dobbeltgængen (se bigram-testen nedenfor).
  { slug: "idealvaegt", resulter: { da: "72 kg ved 175 cm", se: "72,0 kg vid 175 cm" } },
  // `/nutidskroner` er ny og har ingen GSC-række endnu, men titlen bærer et
  // regnet eksempel fra `nutidskroner.ts` — samme tal som værktøjet og
  // eksempeltabellen på siden — så porten holder den fast fra første dag.
  { slug: "nutidskroner", resulter: { da: NUTIDSKRONER_TITEL_EKSEMPEL } },
];

type SprogOgResultat = { slug: string; locale: Locale; resultat: string };

const MALTE_SIDER: SprogOgResultat[] = REGNETE_EKSEMPLER.flatMap((r) =>
  (Object.entries(r.resulter) as [Locale, string][]).map(([locale, resultat]) => ({
    slug: r.slug,
    locale,
    resultat,
  })),
);

describe("regnet eksempel i metaTitle", () => {
  test.each(MALTE_SIDER.map((r) => [r.slug, r.locale, r.resultat] as const))(
    "/%s (%s) skriver regnestykket «%s» i titlen",
    (slug, locale, resultat) => {
      const data = getPageData(slug, locale);
      expect(data, `getPageData("${slug}", "${locale}") skal finde siden`).toBeDefined();
      expect(data!.metaTitle).toContain(resultat);
    },
  );

  /**
   * `/alder` er den ene side, hvor titlen **regnes hver dag** — `{AAR}` løses af
   * `alderLevet` på den dag siden serveres. Derfor dømmes den mod
   * `alderLevet(iDagISidensTidszone())` og ikke mod et frosset tal: en frossen
   * alder i Googles titellinje bliver rød, men kun på den dag den bliver
   * forkert. Samme forkrift som `alder-side-tekst.test.ts`.
   */
  test.each(["da", "se", "no"] as const)(
    "/alder (%s) skriver dagens alder, ikke en frossen",
    (locale) => {
      const iDag = iDagISidensTidszone(new Date(), locale === "se" ? "se" : "da");
      const aar = formatNumber(alderLevet(iDag).aar, locale);
      const data = getPageData("alder", locale);
      expect(data, `getPageData("alder", "${locale}") skal finde siden`).toBeDefined();
      // En uløst `{AAR}` ville stå som bogstaver i Googles titellinje.
      expect(data!.metaTitle).not.toMatch(/\{[A-Z]+\}/);
      expect(data!.metaTitle).toContain(`= ${aar} år`);
      expect(data!.ogTitle).toBe(data!.metaTitle);
    },
  );

  /**
   * Et regnestykke må ikke gentage sig selv. `/idealvaegt` skrev
   * «Idealvægt beregner: 72 kg ved 175 cm **175 cm**» (review-fund 4/10 04:2x),
   * fordi eksempelstrengen selv ender på «ved 175 cm», og skabelonen satte så
   * højden til igen.
   *
   * `toContain` kan **ikke** se den slags: dobbeltgængen er stadig et substring
   * af den forventede regning, så rækken ovenfor er grøn på den gamle kode —
   * målt 4/10 04:2x. Derfor dømmer porten her på *ordenes bigrammer*: to
   * identiske ordrækker i træk er aldrig mening i en titel, og ingen af de 15
   * øvrige titler i tabellen har en (dømt mod hele listen 4/10).
   */
  test.each(MALTE_SIDER.map((r) => [r.slug, r.locale] as const))(
    "/%s (%s) gentager ikke sit eget regnestykke",
    (slug, locale) => {
      const data = getPageData(slug, locale);
      expect(data, `getPageData("${slug}", "${locale}") skal finde siden`).toBeDefined();
      const ord = data!.metaTitle.split(/\s+/).filter(Boolean);
      const gentaget = ord
        .map((o, i) => ord.slice(i, i + 2).join(" "))
        .filter((bigram, i, alle) => alle.indexOf(bigram) !== i);
      expect(gentaget, `«${data!.metaTitle}» gentager ${gentaget.join("» og «")}`).toEqual([]);
    },
  );

  /**
   * `ogTitle` skal være lig `metaTitle` på de sider, der har et regnet eksempel —
   * ellers skriver Facebook et andet regnestykke end Google, og den af samme
   * grund ikke kan arve portens dømning ovenfra.
   */
  test.each(REGNETE_EKSEMPLER.map((r) => r.slug))(
    "/%s har samme regnestykke i ogTitle",
    (slug) => {
      const data = getPageData(slug, "da");
      expect(data, `getPageData("${slug}", "da") skal finde siden`).toBeDefined();
      expect(data!.ogTitle).toBe(data!.metaTitle);
    },
  );
});