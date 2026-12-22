/**
 * Unit converter pair pages (/omregn/<fra>-til-<til>) and their hub (/enheder).
 *
 * One table of units with their exact definitions, one table of pairs with
 * the content that makes each page worth its own URL (typical uses, a table
 * of the values people actually look up, pitfalls and FAQ). Every number in
 * the page text is computed from the unit definitions here, so a page can
 * never state a factor that disagrees with its own calculator.
 */
import { formatDanishNumber } from "./parse-number";

export type Dimension = "volumen" | "laengde" | "masse" | "effekt" | "areal" | "temperatur";

export type EnhedId =
  | "ml" | "dl" | "liter"
  | "cm" | "tomme" | "fod" | "meter" | "km" | "mile"
  | "kg" | "pund"
  | "kw" | "hk"
  | "m2" | "hektar"
  | "celsius" | "fahrenheit";

export interface Definition {
  /** Exact size in the dimension's base unit (litre, metre, kg, watt, m²). */
  faktor: number;
  /** Where the definition is laid down. */
  kilde: string;
  kildeUrl: string;
}

export interface Enhed {
  id: EnhedId;
  dimension: Dimension;
  /** "tomme" */
  ental: string;
  /** "tommer" */
  flertal: string;
  /** Symbol shown after numbers: "cm", "°F". */
  symbol: string;
  /** Linear units: size in the base unit. Temperature has its own formula. */
  faktor: number;
}

export const OMREGN_VERIFIED_AT = "2026-11-28";

const NIST_SP811 = {
  kilde: "NIST Special Publication 811, appendix B (omregningsfaktorer)",
  kildeUrl: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors",
};
const BIPM_SI = {
  kilde: "BIPM: SI-brochuren (præfikser og afledte enheder)",
  kildeUrl: "https://www.bipm.org/en/publications/si-brochure",
};

/**
 * The definitions the factors come from. Inch, foot, mile and pound are exact
 * since the 1959 international yard and pound agreement; the metric
 * horsepower is exactly 75 kgf·m/s with standard gravity 9,80665 m/s².
 */
export const DEFINITIONER = {
  tomme: { faktor: 0.0254, ...NIST_SP811 },
  fod: { faktor: 0.3048, ...NIST_SP811 },
  mile: { faktor: 1609.344, ...NIST_SP811 },
  pund: { faktor: 0.45359237, ...NIST_SP811 },
  hk: { faktor: 735.49875, ...NIST_SP811 },
  /** Mechanical (imperial) horsepower, 550 ft·lbf/s: the one in US car specs. */
  hkMekanisk: { faktor: 745.6998715822702, ...NIST_SP811 },
  hektar: { faktor: 10_000, ...BIPM_SI },
} satisfies Record<string, Definition>;

/** °F = °C × 9/5 + 32. */
export const FAHRENHEIT = { forhold: 9 / 5, nulpunkt: 32, ...NIST_SP811 } as const;

/** The rough mental rule for weather (×2 + 30), and how far off it is. */
export const HUSKEREGEL_F = { gange: 2, plus: 30 } as const;

export const ENHEDER: Record<EnhedId, Enhed> = {
  ml: { id: "ml", dimension: "volumen", ental: "milliliter", flertal: "milliliter", symbol: "ml", faktor: 0.001 },
  dl: { id: "dl", dimension: "volumen", ental: "deciliter", flertal: "deciliter", symbol: "dl", faktor: 0.1 },
  liter: { id: "liter", dimension: "volumen", ental: "liter", flertal: "liter", symbol: "l", faktor: 1 },
  cm: { id: "cm", dimension: "laengde", ental: "centimeter", flertal: "centimeter", symbol: "cm", faktor: 0.01 },
  tomme: { id: "tomme", dimension: "laengde", ental: "tomme", flertal: "tommer", symbol: "tommer", faktor: DEFINITIONER.tomme.faktor },
  fod: { id: "fod", dimension: "laengde", ental: "fod", flertal: "fod", symbol: "fod", faktor: DEFINITIONER.fod.faktor },
  meter: { id: "meter", dimension: "laengde", ental: "meter", flertal: "meter", symbol: "m", faktor: 1 },
  km: { id: "km", dimension: "laengde", ental: "kilometer", flertal: "kilometer", symbol: "km", faktor: 1000 },
  mile: { id: "mile", dimension: "laengde", ental: "mile", flertal: "miles", symbol: "miles", faktor: DEFINITIONER.mile.faktor },
  kg: { id: "kg", dimension: "masse", ental: "kilo", flertal: "kilo", symbol: "kg", faktor: 1 },
  pund: { id: "pund", dimension: "masse", ental: "pund", flertal: "pund", symbol: "lb", faktor: DEFINITIONER.pund.faktor },
  kw: { id: "kw", dimension: "effekt", ental: "kilowatt", flertal: "kilowatt", symbol: "kW", faktor: 1000 },
  hk: { id: "hk", dimension: "effekt", ental: "hestekraft", flertal: "hestekræfter", symbol: "hk", faktor: DEFINITIONER.hk.faktor },
  m2: { id: "m2", dimension: "areal", ental: "kvadratmeter", flertal: "kvadratmeter", symbol: "m²", faktor: 1 },
  hektar: { id: "hektar", dimension: "areal", ental: "hektar", flertal: "hektar", symbol: "ha", faktor: DEFINITIONER.hektar.faktor },
  celsius: { id: "celsius", dimension: "temperatur", ental: "grad celsius", flertal: "grader celsius", symbol: "°C", faktor: 1 },
  fahrenheit: { id: "fahrenheit", dimension: "temperatur", ental: "grad fahrenheit", flertal: "grader fahrenheit", symbol: "°F", faktor: 1 },
};

/* ------------------------------------------------------------ Conversion */

function tilCelsius(v: number, fra: EnhedId): number {
  return fra === "fahrenheit" ? (v - FAHRENHEIT.nulpunkt) / FAHRENHEIT.forhold : v;
}

function fraCelsius(c: number, til: EnhedId): number {
  return til === "fahrenheit" ? c * FAHRENHEIT.forhold + FAHRENHEIT.nulpunkt : c;
}

/** Converts a value. Null for units of different dimensions or a non-number. */
export function omregn(vaerdi: number, fra: EnhedId, til: EnhedId): number | null {
  if (typeof vaerdi !== "number" || !Number.isFinite(vaerdi)) return null;
  const a = ENHEDER[fra];
  const b = ENHEDER[til];
  if (!a || !b || a.dimension !== b.dimension) return null;
  if (a.dimension === "temperatur") return fraCelsius(tilCelsius(vaerdi, fra), til);
  return (vaerdi * a.faktor) / b.faktor;
}

/** The size of one `fra` in `til` (linear units only). */
export function faktor(fra: EnhedId, til: EnhedId): number {
  return ENHEDER[fra].faktor / ENHEDER[til].faktor;
}

/**
 * Danish number for a converted value. Large numbers get fewer decimals and
 * small ones enough significant digits to be useful (0,0394, not 0,04).
 */
export function formatOmregnet(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return "0";
  const decimaler = abs >= 1000 ? 1 : abs >= 100 ? 2 : abs >= 1 ? 3 : Math.min(8, 2 - Math.floor(Math.log10(abs)) + 1);
  const rundet = Number(n.toFixed(decimaler));
  return formatDanishNumber(rundet === 0 ? n : rundet, { maximumFractionDigits: decimaler });
}

/**
 * A converted value in a given unit. Temperatures get one decimal: an oven or
 * a thermometer never shows 176,667 degrees.
 */
export function formatVaerdi(n: number, enhed: EnhedId): string {
  if (ENHEDER[enhed].dimension === "temperatur") {
    return formatDanishNumber(Number(n.toFixed(1)) || 0, { maximumFractionDigits: 1 });
  }
  return formatOmregnet(n);
}

/** Danish number for an input value as written ("1,5", "1.000"). */
export function formatInput(n: number): string {
  return formatDanishNumber(n, { maximumFractionDigits: 4 });
}

/* ----------------------------------------------------------------- Pairs */

export interface TekstHjaelp {
  fra: Enhed;
  til: Enhed;
  /** An input value, formatted. */
  t: (v: number) => string;
  /** The converted value of `v`, formatted, without the unit. */
  r: (v: number) => string;
  /** "55 tommer = 139,7 cm" */
  lig: (v: number) => string;
}

export interface FaqPunkt {
  question: string;
  answer: string;
}

export interface OmregnPar {
  /** "tommer-til-cm" */
  slug: string;
  fra: EnhedId;
  til: EnhedId;
  /** The words people search for, as the H1 starts: "Tommer til cm". */
  navn: string;
  /** Values in `fra` for the table: the ones people actually look up. */
  tabel: number[];
  /** The default value in the calculator. */
  standard: number;
  /** Where people meet this conversion. One short paragraph each. */
  anvendelser: (h: TekstHjaelp) => string[];
  /** Pitfalls: different definitions, rounding, everyday meanings. */
  godtAtVide: (h: TekstHjaelp) => string[];
  faq: (h: TekstHjaelp) => FaqPunkt[];
  /** Other pages worth a link (pair slugs or site paths starting with "/"). */
  relaterede: string[];
  soegeord: string[];
}

const PAR: OmregnPar[] = [
  {
    slug: "ml-til-dl",
    fra: "ml",
    til: "dl",
    navn: "Ml til dl",
    standard: 250,
    tabel: [5, 10, 15, 25, 50, 75, 100, 150, 200, 250, 330, 500, 750, 1000],
    anvendelser: (h) => [
      `Opskrifter fra udlandet og mange madbloggere skriver mængder i ml, mens danske målebægre ofte har dl-streger. ${h.lig(200)}, så en kop fløde på ${h.t(200)} ml er det samme som ${h.r(200)} dl.`,
      `Drikkevarer står næsten altid i ml eller cl på etiketten. En dåse på ${h.t(330)} ml rummer ${h.r(330)} dl, og en flaske vin på ${h.t(750)} ml rummer ${h.r(750)} dl.`,
      `Medicin og sutteflasker måles i ml. Skal du hælde ${h.t(150)} ml vand i et målebæger med dl-streger, skal det stå ved ${h.r(150)} dl.`,
    ],
    godtAtVide: (h) => [
      `Der går ${h.t(1 / faktor("ml", "dl"))} ml på 1 dl, så du deler blot med ${h.t(1 / faktor("ml", "dl"))}: flyt kommaet én plads til venstre.`,
      `En spiseske er i danske opskrifter ${h.t(15)} ml (${h.r(15)} dl), og en teske er ${h.t(5)} ml (${h.r(5)} dl). Amerikanske cups er noget andet: en US cup er ca. ${formatOmregnet(236.588 / 100)} dl.`,
    ],
    faq: (h) => [
      { question: "Hvor mange dl er 100 ml?", answer: `${h.lig(100)}. Del antallet af ml med ${h.t(1 / faktor("ml", "dl"))}.` },
      { question: "Hvor mange dl er 250 ml?", answer: `${h.lig(250)}. Det er en typisk mængde mælk eller fløde i en opskrift.` },
      { question: "Hvor mange dl er en spiseske?", answer: `En dansk spiseske er ${h.t(15)} ml, og det er ${h.r(15)} dl. En teske er ${h.t(5)} ml, altså ${h.r(5)} dl.` },
    ],
    relaterede: ["dl-til-ml", "dl-til-liter", "liter-til-dl", "/gram-til-dl", "/portioner"],
    soegeord: ["ml til dl", "hvor mange dl er 100 ml", "milliliter til deciliter", "omregn ml til dl"],
  },
  {
    slug: "dl-til-ml",
    fra: "dl",
    til: "ml",
    navn: "Dl til ml",
    standard: 1,
    tabel: [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10],
    anvendelser: (h) => [
      `Danske opskrifter skriver i dl, men mange målebægre, køkkenvægte med væskemåling og blendere har kun ml-streger. ${h.lig(1)}, så ${h.t(2.5)} dl mælk er ${h.r(2.5)} ml.`,
      `Skal du dosere noget præcist, fx gær opløst i vand eller lud til sæbe, giver ml mere nøjagtighed end en halv dl-streg. ${h.lig(0.5)}.`,
      `Når en opskrift skal ganges op eller ned, er det lettere at regne i hele ml: ${h.t(1.5)} dl gange ${h.t(3)} er ${formatOmregnet(1.5 * 3 * faktor("dl", "ml"))} ml.`,
    ],
    godtAtVide: (h) => [
      `Der er ${h.r(1)} ml i 1 dl. Gang med ${h.r(1)}: flyt kommaet to pladser til højre.`,
      `Vil du vide, hvad en dl vejer, afhænger det af varen. Mel, sukker og gryn har hver sin vægt pr. dl, se omregneren fra gram til dl.`,
    ],
    faq: (h) => [
      { question: "Hvor mange ml er 1 dl?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange ml er en halv dl?", answer: `${h.lig(0.5)}, og en kvart dl er ${h.r(0.25)} ml.` },
      { question: "Hvor mange ml er 2 dl fløde?", answer: `${h.lig(2)}. Et bæger fløde på ${h.t(2.5)} dl rummer ${h.r(2.5)} ml.` },
    ],
    relaterede: ["ml-til-dl", "liter-til-dl", "dl-til-liter", "/gram-til-dl", "/kalorier-i-opskrift"],
    soegeord: ["dl til ml", "hvor mange ml er 1 dl", "deciliter til milliliter"],
  },
  {
    slug: "dl-til-liter",
    fra: "dl",
    til: "liter",
    navn: "Dl til liter",
    standard: 5,
    tabel: [1, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10, 12, 15, 20],
    anvendelser: (h) => [
      `Store mængder suppe, saft eller marinade skrives ofte i dl i opskriften, men gryden og spanden har liter-mål. ${h.lig(15)}, så ${h.t(15)} dl suppe kræver en gryde på mindst ${h.r(15)} liter.`,
      `Mælk, juice og vand købes i liter. Skal du bruge ${h.t(7.5)} dl, svarer det til ${h.r(7.5)} liter, altså lidt mindre end en hel karton.`,
      `Ved bagning i store portioner, fx boller til en fødselsdag, bliver ${h.t(12)} dl væske til ${h.r(12)} liter.`,
    ],
    godtAtVide: (h) => [
      `Der er ${h.t(1 / faktor("dl", "liter"))} dl på 1 liter, så du deler med ${h.t(1 / faktor("dl", "liter"))}.`,
      `En ${h.t(1)} liter-karton svarer til ${h.t(1 / faktor("dl", "liter"))} dl, og en halv liter til ${h.t(0.5 / faktor("dl", "liter"))} dl.`,
    ],
    faq: (h) => [
      { question: "Hvor mange liter er 10 dl?", answer: `${h.lig(10)}.` },
      { question: "Hvor mange liter er 5 dl?", answer: `${h.lig(5)}, altså en halv liter.` },
      { question: "Hvor mange liter er 2,5 dl?", answer: `${h.lig(2.5)}, en kvart liter.` },
    ],
    relaterede: ["liter-til-dl", "ml-til-dl", "dl-til-ml", "/rumfang", "/gram-til-dl"],
    soegeord: ["dl til liter", "hvor mange liter er 10 dl", "deciliter til liter"],
  },
  {
    slug: "liter-til-dl",
    fra: "liter",
    til: "dl",
    navn: "Liter til dl",
    standard: 1,
    tabel: [0.1, 0.2, 0.25, 0.33, 0.5, 0.75, 1, 1.5, 2, 3, 5],
    anvendelser: (h) => [
      `Emballagen står i liter, men opskriften i dl. ${h.lig(1)}, og en halv liter mælk er ${h.r(0.5)} dl.`,
      `En sodavand på ${h.t(1.5)} liter rummer ${h.r(1.5)} dl, så du kan regne ud, hvor mange glas på ${h.t(2)} dl den giver.`,
      `Små flasker angives tit som ${h.t(0.33)} liter: det er ${h.r(0.33)} dl.`,
    ],
    godtAtVide: (h) => [
      `Gang antallet af liter med ${h.r(1)}, så har du dl. Flyt kommaet én plads til højre.`,
      `Står der cl på flasken, er ${h.t(1)} cl det samme som ${formatOmregnet(0.01 / 0.1)} dl.`,
    ],
    faq: (h) => [
      { question: "Hvor mange dl er 1 liter?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange dl er en halv liter?", answer: `${h.lig(0.5)}.` },
      { question: "Hvor mange dl er 0,33 liter?", answer: `${h.lig(0.33)}, en almindelig dåse eller lille flaske.` },
    ],
    relaterede: ["dl-til-liter", "dl-til-ml", "ml-til-dl", "/rumfang", "/vandbehov"],
    soegeord: ["liter til dl", "hvor mange dl er 1 liter", "liter til deciliter"],
  },
  {
    slug: "tommer-til-cm",
    fra: "tomme",
    til: "cm",
    navn: "Tommer til cm",
    standard: 1,
    tabel: [0.5, 1, 2, 3, 5, 10, 12, 15, 17, 24, 27, 32, 43, 50, 55, 65, 75],
    anvendelser: (h) => [
      `Fjernsyn og skærme sælges i tommer, og tallet er diagonalen, ikke bredden. En skærm på ${h.t(55)} tommer har en diagonal på ${h.r(55)} cm, og en på ${h.t(65)} tommer ${h.r(65)} cm.`,
      `Fælge og cykelhjul måles i tommer. En fælg på ${h.t(17)} tommer er ${h.r(17)} cm i diameter, og et mountainbike-hjul på ${h.t(27.5)} tommer er ${h.r(27.5)} cm.`,
      `Jeans i amerikanske størrelser bruger tommer: W${h.t(32)} betyder en livvidde på ${h.r(32)} cm. Også rør, fittings og skruer kan være i tommer, fx et rør på ${h.t(0.5)} tomme, som er ${h.r(0.5)} cm.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}, og det er en præcis definition, ikke en afrunding. Gang med ${h.r(1)}, så har du cm.`,
      `Tallet på en skærm er diagonalen. Bredden og højden afhænger af formatet, så brug skærmberegneren, hvis du skal vide, om et TV passer på væggen.`,
      `Rørdimensioner i tommer er ofte et navn mere end et mål: et rør kaldt ${h.t(0.5)} tomme har ikke nødvendigvis en indvendig diameter på ${h.r(0.5)} cm.`,
    ],
    faq: (h) => [
      { question: "Hvor mange cm er en tomme?", answer: `${h.lig(1)}, præcis.` },
      { question: "Hvor mange cm er et 55 tommer TV?", answer: `Diagonalen er ${h.r(55)} cm. Bredden er kortere, fordi tallet måles på skrå fra hjørne til hjørne.` },
      { question: "Hvor mange cm er W32 i jeans?", answer: `W${h.t(32)} er en livvidde på ${h.r(32)} cm. L-tallet (benlængden) omregnes på samme måde.` },
    ],
    relaterede: ["cm-til-tommer", "fod-til-meter", "/tv-storrelse", "meter-til-fod"],
    soegeord: ["tommer til cm", "hvor mange cm er en tomme", "inch til cm", "tomme i cm"],
  },
  {
    slug: "cm-til-tommer",
    fra: "cm",
    til: "tomme",
    navn: "Cm til tommer",
    standard: 100,
    tabel: [1, 2, 5, 10, 15, 20, 25, 30, 50, 60, 76, 81, 100, 140, 165],
    anvendelser: (h) => [
      `Handler du på amerikanske eller britiske sider, står størrelser i tommer. Måler din livvidde ${h.t(81)} cm, er det ${h.r(81)} tommer, så W32 er tættest på.`,
      `Skal et TV passe til en plads, kan du måle diagonalen i cm og omregne: ${h.t(140)} cm er ${h.r(140)} tommer.`,
      `Billedrammer, papirformater og laptop-tasker beskrives tit i tommer. En taske til en bærbar på ${h.t(38)} cm i diagonal passer til en skærm på ${h.r(38)} tommer.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}. Del antallet af cm med ${formatOmregnet(1 / faktor("cm", "tomme"))}.`,
      `Når du omregner til tøjstørrelser, så rund til nærmeste hele tomme. Størrelserne findes kun i hele tal, og målet varierer lidt mellem mærker.`,
    ],
    faq: (h) => [
      { question: "Hvor mange tommer er 1 cm?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange tommer er 100 cm?", answer: `${h.lig(100)}.` },
      { question: "Hvordan omregner jeg cm til tommer?", answer: `Del med ${formatOmregnet(1 / faktor("cm", "tomme"))}. ${h.lig(30)}.` },
    ],
    relaterede: ["tommer-til-cm", "meter-til-fod", "/tv-storrelse", "fod-til-meter"],
    soegeord: ["cm til tommer", "cm til inch", "hvor mange tommer er 1 cm"],
  },
  {
    slug: "fod-til-meter",
    fra: "fod",
    til: "meter",
    navn: "Fod til meter",
    standard: 1,
    tabel: [1, 2, 3, 5, 6, 10, 20, 30, 40, 50, 100, 1000, 10000, 35000],
    anvendelser: (h) => [
      `Fly angiver højde i fod. En rejsehøjde på ${h.t(35000)} fod er ${h.r(35000)} meter, altså godt ${formatOmregnet(Math.floor(omregn(35000, "fod", "km")!))} km oppe.`,
      `Amerikanske højdeangivelser for personer skrives i fod og tommer. ${h.t(6)} fod er ${h.r(6)} meter, før tommerne lægges til.`,
      `Både og containere måles i fod. En båd på ${h.t(30)} fod er ${h.r(30)} meter lang, og en standardcontainer på ${h.t(40)} fod er ${h.r(40)} meter.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}, præcis. En fod er ${h.t(12)} tommer.`,
      `Skal du omregne en højde som ${h.t(5)} fod og ${h.t(10)} tommer, så omregn fødderne her og læg tommerne til med omregneren fra tommer til cm: ${formatOmregnet(omregn(5, "fod", "cm")! + omregn(10, "tomme", "cm")!)} cm i alt.`,
    ],
    faq: (h) => [
      { question: "Hvor mange meter er en fod?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange meter er 6 fod?", answer: `${h.lig(6)}.` },
      { question: "Hvor højt er 35.000 fod?", answer: `${h.lig(35000)}. Det er en almindelig rejsehøjde for passagerfly.` },
    ],
    relaterede: ["meter-til-fod", "tommer-til-cm", "miles-til-km", "cm-til-tommer"],
    soegeord: ["fod til meter", "feet til meter", "hvor mange meter er en fod"],
  },
  {
    slug: "meter-til-fod",
    fra: "meter",
    til: "fod",
    navn: "Meter til fod",
    standard: 1,
    tabel: [0.5, 1, 1.5, 1.7, 1.8, 2, 3, 5, 10, 25, 50, 100, 1000],
    anvendelser: (h) => [
      `Skal du fortælle en amerikaner, hvor høj du er, så omregn til fod: ${h.t(1.8)} meter er ${h.r(1.8)} fod.`,
      `Dykkere og bjergbestigere møder fod i amerikanske guides. ${h.t(10)} meters dybde svarer til ${h.r(10)} fod.`,
      `Udlejningsboliger og byggeplaner fra USA og Storbritannien måles i fod. Et rum på ${h.t(5)} meter er ${h.r(5)} fod langt.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}. Del antallet af meter med ${h.t(DEFINITIONER.fod.faktor)}.`,
      `Kommatallet i fod er ikke tommer. ${h.r(1.8)} fod er ikke ${formatOmregnet(Math.floor(omregn(1.8, "meter", "fod")!))} fod og ${formatOmregnet(Math.round((omregn(1.8, "meter", "fod")! % 1) * 100))} tommer, men ${formatOmregnet(Math.floor(omregn(1.8, "meter", "fod")!))} fod og ${formatOmregnet(Math.round((omregn(1.8, "meter", "fod")! % 1) * 12))} tommer, fordi en fod har tolv tommer.`,
    ],
    faq: (h) => [
      { question: "Hvor mange fod er en meter?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange fod er 1,80 m?", answer: `${h.lig(1.8)}.` },
      { question: "Hvordan omregner jeg meter til fod?", answer: `Del med ${h.t(DEFINITIONER.fod.faktor)}, eller gang med ${h.r(1)}.` },
    ],
    relaterede: ["fod-til-meter", "cm-til-tommer", "km-til-miles", "tommer-til-cm"],
    soegeord: ["meter til fod", "meter til feet", "hvor mange fod er en meter"],
  },
  {
    slug: "miles-til-km",
    fra: "mile",
    til: "km",
    navn: "Miles til km",
    standard: 1,
    tabel: [1, 2, 3, 5, 10, 13.1, 20, 26.2, 30, 50, 60, 70, 100, 500],
    anvendelser: (h) => [
      `Vejskilte i Storbritannien og USA står i miles. ${h.lig(10)}, og en fartgrænse på ${h.t(70)} mph er ${h.r(70)} km/t.`,
      `Løbere møder miles i amerikanske træningsplaner. Et maraton er ${h.t(26.2)} miles, altså ${h.r(26.2)} km, og et halvmaraton ${h.t(13.1)} miles, ${h.r(13.1)} km.`,
      `Bilens kilometertal står i miles på importerede biler. ${h.t(60)} miles på tælleren er ${h.r(60)} km.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}. Det er den engelske mile. En skandinavisk mil er ${formatOmregnet(10)} km og noget helt andet.`,
      `En sømil (nautical mile) er ${formatOmregnet(1852 / 1000)} km og bruges til søs og i luften.`,
    ],
    faq: (h) => [
      { question: "Hvor mange km er en mile?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange km/t er 70 mph?", answer: `${h.r(70)} km/t. Miles i timen omregnes med samme tal.` },
      { question: "Er en mile det samme som en mil?", answer: `Nej. En engelsk mile er ${h.r(1)} km, mens en dansk og svensk mil er ${formatOmregnet(10)} km.` },
    ],
    relaterede: ["km-til-miles", "fod-til-meter", "/fart", "/pace"],
    soegeord: ["miles til km", "mil til km", "mph til km/t", "hvor mange km er en mile"],
  },
  {
    slug: "km-til-miles",
    fra: "km",
    til: "mile",
    navn: "Km til miles",
    standard: 1,
    tabel: [1, 3, 5, 10, 21.1, 42.2, 50, 80, 100, 110, 130, 160, 1000],
    anvendelser: (h) => [
      `Skal du køre i en bil fra USA eller Storbritannien, viser speedometeret mph. Den danske grænse på motorvej, ${h.t(130)} km/t, er ${h.r(130)} mph.`,
      `Et løb på ${h.t(5)} km er ${h.r(5)} miles, og ${h.t(10)} km er ${h.r(10)} miles. Det er nyttigt, når et løbeur eller en app er sat til miles.`,
      `Skal du fortælle en udlænding, hvor langt der er fra København til Aarhus, så omregn kilometerne: ca. ${h.t(160)} km i luftlinje er ${h.r(160)} miles.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}. Del antallet af km med ${formatOmregnet(DEFINITIONER.mile.faktor / 1000)}.`,
      `En hurtig huskeregel: gang med ${formatOmregnet(0.6)} for et groft overslag. Det giver ${formatOmregnet(100 * 0.6)} miles for ${h.t(100)} km, mens det rigtige tal er ${h.r(100)}.`,
    ],
    faq: (h) => [
      { question: "Hvor mange miles er en km?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange miles er 10 km?", answer: `${h.lig(10)}.` },
      { question: "Hvor mange mph er 130 km/t?", answer: `${h.r(130)} mph.` },
    ],
    relaterede: ["miles-til-km", "meter-til-fod", "/fart", "/afstand-mellem-adresser"],
    soegeord: ["km til miles", "km til mil", "km/t til mph", "hvor mange miles er en km"],
  },
  {
    slug: "kg-til-pund",
    fra: "kg",
    til: "pund",
    navn: "Kg til pund",
    standard: 1,
    tabel: [0.5, 1, 2, 5, 10, 20, 23, 25, 50, 60, 70, 80, 90, 100],
    anvendelser: (h) => [
      `Fitnessudstyr og vægtskiver fra USA er i pund (lb). En skive på ${h.t(20)} kg vejer ${h.r(20)} lb.`,
      `Flyselskaber i USA og Storbritannien opgiver bagagegrænser i pund. En kuffert på ${h.t(23)} kg er ${h.r(23)} lb.`,
      `Engelsksprogede kostplaner og vægttabsapps bruger pund. Vejer du ${h.t(80)} kg, er det ${h.r(80)} lb.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}. Det engelske pund er defineret som præcis ${formatOmregnet(DEFINITIONER.pund.faktor)} kg.`,
      `I dansk dagligsprog betyder et pund ofte et halvt kilo, fx et pund smør på ${formatOmregnet(500)} g. Det er ikke det samme som det engelske pund, som er ${formatOmregnet(DEFINITIONER.pund.faktor * 1000)} g.`,
    ],
    faq: (h) => [
      { question: "Hvor mange pund er 1 kg?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange pund er 23 kg bagage?", answer: `${h.lig(23)}. Det er den almindelige grænse for indskrevet bagage.` },
      { question: "Hvad er lb?", answer: `lb er forkortelsen for det engelske pund, latin libra. ${formatOmregnet(1)} lb er ${formatOmregnet(DEFINITIONER.pund.faktor)} kg.` },
    ],
    relaterede: ["pund-til-kg", "/bmi", "/vaegttab", "/1rm"],
    soegeord: ["kg til pund", "kg til lbs", "hvor mange pund er et kilo"],
  },
  {
    slug: "pund-til-kg",
    fra: "pund",
    til: "kg",
    navn: "Pund til kg",
    standard: 1,
    tabel: [1, 2, 5, 10, 25, 45, 50, 100, 135, 150, 200, 225, 315],
    anvendelser: (h) => [
      `Vægtskiver i amerikanske fitnesscentre er i pund. Den klassiske skive på ${h.t(45)} lb vejer ${h.r(45)} kg, og en bænkpres på ${h.t(225)} lb er ${h.r(225)} kg.`,
      `Amerikanske opskrifter angiver kød og mel i pund. ${h.t(1)} pund hakket oksekød er ${h.r(1)} kg, altså ca. ${formatOmregnet(Math.round(omregn(1, "pund", "kg")! * 1000))} g.`,
      `Engelske og amerikanske vægte, babyvægte og personvægte kan vise lb. En nyfødt på ${h.t(7.5)} lb vejer ${h.r(7.5)} kg.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}. Gang med ${formatOmregnet(DEFINITIONER.pund.faktor)}, eller del med ${formatOmregnet(1 / DEFINITIONER.pund.faktor)}.`,
      `Briterne bruger også stone til kropsvægt: ${formatOmregnet(1)} stone er ${formatOmregnet(14)} pund, altså ${formatOmregnet(14 * DEFINITIONER.pund.faktor)} kg.`,
    ],
    faq: (h) => [
      { question: "Hvor mange kg er et pund?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange kg er 100 pund?", answer: `${h.lig(100)}.` },
      { question: "Er et pund et halvt kilo?", answer: `Ikke det engelske. Det danske dagligdagspund er ${formatOmregnet(500)} g, mens det engelske er ${formatOmregnet(DEFINITIONER.pund.faktor * 1000)} g.` },
    ],
    relaterede: ["kg-til-pund", "/1rm", "/bmi", "/gram-til-dl"],
    soegeord: ["pund til kg", "lbs til kg", "lb til kg", "hvor mange kg er et pund"],
  },
  {
    slug: "kw-til-hk",
    fra: "kw",
    til: "hk",
    navn: "kW til hk",
    standard: 100,
    tabel: [1, 5, 10, 50, 75, 85, 100, 110, 150, 200, 250, 300, 400],
    anvendelser: (h) => [
      `Registreringsattester og datablade for nye biler angiver motorens effekt i kW, mens mange stadig tænker i hestekræfter. En bil på ${h.t(110)} kW yder ${h.r(110)} hk.`,
      `Elbiler opgives næsten altid i kW. En motor på ${h.t(250)} kW svarer til ${h.r(250)} hk.`,
      `Plæneklippere, påhængsmotorer og traktorer skifter mellem kW og hk i brochurerne. ${h.lig(5)}.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}. Omregneren bruger den metriske hestekraft (hk, PS), som er ${formatOmregnet(DEFINITIONER.hk.faktor)} watt. Det er den, europæiske bilproducenter bruger.`,
      `Amerikanske biler opgives i mekaniske hestekræfter (hp), som er ${formatOmregnet(DEFINITIONER.hkMekanisk.faktor)} watt. ${h.t(100)} kW er derfor ${h.r(100)} hk, men kun ${formatOmregnet(100_000 / DEFINITIONER.hkMekanisk.faktor)} hp.`,
    ],
    faq: (h) => [
      { question: "Hvor mange hk er 1 kW?", answer: `${h.lig(1)} (metriske hestekræfter).` },
      { question: "Hvor mange hk er 100 kW?", answer: `${h.lig(100)}.` },
      { question: "Hvorfor står der kW på registreringsattesten?", answer: "Watt er SI-enheden for effekt, og EU's typegodkendelse bruger kW. Hestekræfter er en ældre enhed, som stadig bruges i reklamer og samtaler." },
    ],
    relaterede: ["hk-til-kw", "/elbil", "/bil", "/elberegner"],
    soegeord: ["kw til hk", "kw til hestekræfter", "hvor mange hk er 1 kw"],
  },
  {
    slug: "hk-til-kw",
    fra: "hk",
    til: "kw",
    navn: "Hk til kW",
    standard: 100,
    tabel: [1, 10, 50, 75, 90, 100, 120, 150, 200, 250, 300, 500],
    anvendelser: (h) => [
      `Bilannoncer skriver ofte hestekræfter, mens forsikring og registrering bruger kW. En bil på ${h.t(150)} hk har ${h.r(150)} kW.`,
      `Sammenligner du en benzinbil med en elbil, så omregn hk til kW, fordi elbilen næsten altid står i kW. ${h.lig(200)}.`,
      `Ældre traktorer, både og motorcykler har hk på typeskiltet. ${h.lig(90)}.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}. Gang med ${formatOmregnet(DEFINITIONER.hk.faktor / 1000)}.`,
      `Står der hp (mekaniske hestekræfter) i en amerikansk annonce, er tallet lidt større pr. hestekraft: ${formatOmregnet(1)} hp er ${formatOmregnet(DEFINITIONER.hkMekanisk.faktor / 1000)} kW.`,
    ],
    faq: (h) => [
      { question: "Hvor mange kW er 1 hk?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange kW er 150 hk?", answer: `${h.lig(150)}.` },
      { question: "Er hk og hp det samme?", answer: `Næsten. Den metriske hk er ${formatOmregnet(DEFINITIONER.hk.faktor)} W og den mekaniske hp ${formatOmregnet(DEFINITIONER.hkMekanisk.faktor)} W.` },
    ],
    relaterede: ["kw-til-hk", "/bil", "/elbil", "/braendstof"],
    soegeord: ["hk til kw", "hestekræfter til kw", "hvor mange kw er 1 hk"],
  },
  {
    slug: "hektar-til-m2",
    fra: "hektar",
    til: "m2",
    navn: "Hektar til m²",
    standard: 1,
    tabel: [0.1, 0.25, 0.5, 1, 1.5, 2, 5, 10, 25, 50, 100],
    anvendelser: (h) => [
      `Landbrugsjord, skov og naturgrunde sælges i hektar. En grund på ${h.t(0.5)} hektar er ${h.r(0.5)} m².`,
      `Kommunens lokalplaner og BBR kan opgive store arealer i hektar, mens huse og haver regnes i m². ${h.lig(1)}.`,
      `En fodboldbane er ca. ${formatOmregnet(0.7)} hektar, altså omkring ${formatOmregnet(omregn(0.7, "hektar", "m2")!)} m². Det er et nyttigt billede, når en hektar skal forestilles.`,
    ],
    godtAtVide: (h) => [
      `${h.lig(1)}: et kvadrat på ${formatOmregnet(100)} × ${formatOmregnet(100)} meter.`,
      `Gamle danske skøder kan bruge tønder land. Én tønde land er ca. ${formatOmregnet(5516 / 10000)} hektar, se arealomregneren.`,
    ],
    faq: (h) => [
      { question: "Hvor mange m² er en hektar?", answer: `${h.lig(1)}.` },
      { question: "Hvor mange m² er en halv hektar?", answer: `${h.lig(0.5)}.` },
      { question: "Hvor stort er en hektar?", answer: `Et kvadrat på ${formatOmregnet(100)} × ${formatOmregnet(100)} meter, i alt ${h.r(1)} m².` },
    ],
    relaterede: ["m2-til-hektar", "/areal", "/kvadratmeter", "/solceller"],
    soegeord: ["hektar til m2", "hvor mange m2 er en hektar", "ha til m2"],
  },
  {
    slug: "m2-til-hektar",
    fra: "m2",
    til: "hektar",
    navn: "M² til hektar",
    standard: 10000,
    tabel: [100, 500, 800, 1000, 2500, 5000, 10000, 15000, 25000, 50000, 100000],
    anvendelser: (h) => [
      `En almindelig parcelhusgrund er ofte ${h.t(800)} m², som er ${h.r(800)} hektar. Det gør det nemt at sammenligne med landbrugsjord.`,
      `Solcelleparker og byggefelter opgives i m² i ansøgninger, men i hektar i nyheder. ${h.lig(50000)}.`,
      `Skal du regne pris pr. hektar for skov eller jord, så omregn grundens m² først: ${h.t(25000)} m² er ${h.r(25000)} hektar.`,
    ],
    godtAtVide: (h) => [
      `Del med ${formatOmregnet(DEFINITIONER.hektar.faktor)}. ${h.lig(1000)}.`,
      `En ar er en hundrededel hektar, ${formatOmregnet(100)} m². Den ses sjældent i Danmark, men står i nogle udenlandske skøder.`,
    ],
    faq: (h) => [
      { question: "Hvor mange hektar er 10.000 m²?", answer: `${h.lig(10000)}.` },
      { question: "Hvor mange hektar er 1.000 m²?", answer: `${h.lig(1000)}.` },
      { question: "Hvor mange hektar er en parcelhusgrund?", answer: `En grund på ${h.t(800)} m² er ${h.r(800)} hektar.` },
    ],
    relaterede: ["hektar-til-m2", "/kvadratmeter", "/areal", "/boligsalg"],
    soegeord: ["m2 til hektar", "kvadratmeter til hektar", "m2 til ha"],
  },
  {
    slug: "fahrenheit-til-celsius",
    fra: "fahrenheit",
    til: "celsius",
    navn: "Fahrenheit til celsius",
    standard: 350,
    tabel: [-40, 0, 32, 50, 68, 77, 86, 98.6, 100, 212, 300, 350, 375, 400, 425, 450],
    anvendelser: (h) => [
      `Amerikanske opskrifter angiver ovntemperatur i °F. ${h.t(350)} °F er ${h.r(350)} °C, og ${h.t(400)} °F er ${h.r(400)} °C. Rund til nærmeste ${formatOmregnet(5)} eller ${formatOmregnet(10)} grader, det kan din ovn alligevel.`,
      `Vejrudsigter fra USA er i fahrenheit. ${h.t(86)} °F er ${h.r(86)} °C, en varm sommerdag, mens ${h.t(32)} °F er frysepunktet, ${h.r(32)} °C.`,
      `Feber måles i °F i USA. ${h.t(98.6)} °F er ${h.r(98.6)} °C, den klassiske normale kropstemperatur, og ${h.t(100.4)} °F (${h.r(100.4)} °C) regnes ofte som feber.`,
    ],
    godtAtVide: (h) => [
      `Formlen er °C = (°F − ${formatOmregnet(FAHRENHEIT.nulpunkt)}) × 5/9. Træk ${formatOmregnet(FAHRENHEIT.nulpunkt)} fra, og gang med 5/9.`,
      `Ved ${h.t(-40)} grader er de to skalaer ens: ${h.lig(-40)}.`,
      `Varmluftsovne bager ofte varmere end over- og undervarme. Står der ${h.t(350)} °F i en amerikansk opskrift, er det over- og undervarme; med varmluft kan du gå ca. ${formatOmregnet(20)} °C ned.`,
    ],
    faq: (h) => [
      { question: "Hvor mange grader celsius er 350 fahrenheit?", answer: `${h.lig(350)}. I en dansk ovn svarer det til ca. ${formatOmregnet(Math.round(omregn(350, "fahrenheit", "celsius")! / 5) * 5)} °C.` },
      { question: "Hvordan omregner jeg fahrenheit til celsius?", answer: `Træk ${formatOmregnet(FAHRENHEIT.nulpunkt)} fra og gang med 5/9. ${h.lig(68)}.` },
      { question: "Hvad er normal kropstemperatur i fahrenheit?", answer: `${h.t(98.6)} °F, som er ${h.r(98.6)} °C.` },
    ],
    relaterede: ["celsius-til-fahrenheit", "/temperatur", "ml-til-dl", "pund-til-kg"],
    soegeord: ["fahrenheit til celsius", "f til c", "350 fahrenheit i celsius", "omregn fahrenheit"],
  },
  {
    slug: "celsius-til-fahrenheit",
    fra: "celsius",
    til: "fahrenheit",
    navn: "Celsius til fahrenheit",
    standard: 20,
    tabel: [-20, -10, 0, 10, 15, 20, 25, 30, 37, 40, 100, 160, 180, 200, 220],
    anvendelser: (h) => [
      `Skal du stille en amerikansk ovn efter en dansk opskrift, så omregn: ${h.t(180)} °C er ${h.r(180)} °F, og ${h.t(200)} °C er ${h.r(200)} °F.`,
      `Fortæller du om dansk vejr til nogen i USA, så er ${h.t(20)} °C ${h.r(20)} °F, og en frostdag på ${h.t(-10)} °C er ${h.r(-10)} °F.`,
      `Termostater, akvarier og saunaer fra USA viser °F. ${h.t(37)} °C, normal kropstemperatur, er ${h.r(37)} °F.`,
    ],
    godtAtVide: (h) => [
      `Formlen er °F = °C × 9/5 + ${formatOmregnet(FAHRENHEIT.nulpunkt)}. Gang med 9/5 (${formatOmregnet(FAHRENHEIT.forhold)}), og læg ${formatOmregnet(FAHRENHEIT.nulpunkt)} til.`,
      `Huskeregel til vejret: gang med ${formatOmregnet(HUSKEREGEL_F.gange)} og læg ${formatOmregnet(HUSKEREGEL_F.plus)} til. Det giver ${formatOmregnet(20 * HUSKEREGEL_F.gange + HUSKEREGEL_F.plus)} for ${h.t(20)} °C, mens det rigtige er ${h.r(20)}.`,
    ],
    faq: (h) => [
      { question: "Hvor mange fahrenheit er 180 grader celsius?", answer: `${h.lig(180)}. Amerikanske ovne har som regel et trin på ${formatOmregnet(350)} °F, som er tættest på.` },
      { question: "Hvor mange fahrenheit er 0 grader?", answer: `${h.lig(0)}, vands frysepunkt.` },
      { question: "Hvor mange fahrenheit er 100 grader celsius?", answer: `${h.lig(100)}, vands kogepunkt ved havoverfladen.` },
    ],
    relaterede: ["fahrenheit-til-celsius", "/temperatur", "dl-til-ml", "kg-til-pund"],
    soegeord: ["celsius til fahrenheit", "c til f", "180 grader i fahrenheit"],
  },
];

export const OMREGN_PAR: readonly OmregnPar[] = PAR;

export const OMREGN_PREFIX = "/omregn/";

export function omregnSti(slug: string): string {
  return `${OMREGN_PREFIX}${slug}`;
}

export function findPar(slug: string): OmregnPar | undefined {
  return PAR.find((p) => p.slug === slug);
}

/** The pair with `fra` and `til` swapped. Every pair has one. */
export function omvendtPar(par: OmregnPar): OmregnPar | undefined {
  return PAR.find((p) => p.fra === par.til && p.til === par.fra);
}

export function tekstHjaelp(par: OmregnPar): TekstHjaelp {
  const fra = ENHEDER[par.fra];
  const til = ENHEDER[par.til];
  const r = (v: number) => formatVaerdi(omregn(v, par.fra, par.til)!, par.til);
  const t = (v: number) => formatInput(v);
  return {
    fra,
    til,
    t,
    r,
    lig: (v) => `${t(v)} ${enhedNavn(fra, v)} = ${r(v)} ${enhedNavn(til, omregn(v, par.fra, par.til)!)}`,
  };
}

/** "1 tomme", "2 tommer", "°F" for temperatures. */
export function enhedNavn(e: Enhed, v: number): string {
  if (e.dimension === "temperatur") return e.symbol;
  if (["cm", "ml", "dl", "km", "kg", "kw", "m2"].includes(e.id)) return e.symbol;
  if (e.id === "pund") return "pund";
  return Math.abs(v) === 1 ? e.ental : e.flertal;
}

/** "1 tomme = 2,54 cm": the short answer at the top and in the title. */
export function kortSvar(par: OmregnPar): string {
  // "1 °F = -17,2 °C" says nothing useful; temperatures answer for the
  // value people search for (350 °F, 20 °C) instead.
  return tekstHjaelp(par).lig(parDimension(par) === "temperatur" ? par.standard : 1);
}

/** The formula as one line of text. */
export function formel(par: OmregnPar): string {
  const fra = ENHEDER[par.fra];
  const til = ENHEDER[par.til];
  if (fra.dimension === "temperatur") {
    return par.fra === "fahrenheit"
      ? `°C = (°F − ${formatOmregnet(FAHRENHEIT.nulpunkt)}) × 5/9`
      : `°F = °C × 9/5 + ${formatOmregnet(FAHRENHEIT.nulpunkt)}`;
  }
  const f = faktor(par.fra, par.til);
  // Prefer multiplying by a factor ≥ 1 (× 2,54) over a long decimal (× 0,3937).
  return f >= 1
    ? `${til.flertal} = ${fra.flertal} × ${formatOmregnet(f)}`
    : `${til.flertal} = ${fra.flertal} ÷ ${formatOmregnet(1 / f)}`;
}

export function parDimension(par: OmregnPar): Dimension {
  return ENHEDER[par.fra].dimension;
}

export interface TabelRaekke {
  fra: number;
  til: number;
}

export function parTabel(par: OmregnPar): TabelRaekke[] {
  return par.tabel.map((v) => ({ fra: v, til: omregn(v, par.fra, par.til)! }));
}

/** Related links, resolved: pairs to their path, site paths as they are. */
export function relateredeLinks(par: OmregnPar): Array<{ href: string; titel: string }> {
  return par.relaterede.map((r) => {
    if (r.startsWith("/")) return { href: r, titel: SIDE_TITLER[r] ?? r };
    const p = findPar(r);
    if (!p) throw new Error(`Unknown pair ${r} in ${par.slug}`);
    return { href: omregnSti(p.slug), titel: p.navn };
  });
}

/**
 * The pairs that link to a site page, so that page can link back. Derived
 * from `relaterede`, so the links always go both ways.
 */
export function parSomLinkerTil(href: string): OmregnPar[] {
  return PAR.filter((p) => p.relaterede.includes(href));
}

/** Titles for the non-pair pages the pairs link to. Checked in the tests. */
export const SIDE_TITLER: Record<string, string> = {
  "/gram-til-dl": "Gram til dl",
  "/portioner": "Portioner pr. person",
  "/kalorier-i-opskrift": "Kalorier i en opskrift",
  "/rumfang": "Rumfang",
  "/vandbehov": "Vandbehov",
  "/tv-storrelse": "TV-størrelse",
  "/fart": "Fartberegner",
  "/pace": "Pace-beregner",
  "/afstand-mellem-adresser": "Afstand mellem adresser",
  "/bmi": "BMI for voksne",
  "/vaegttab": "Vægttab",
  "/1rm": "1RM-beregner",
  "/elbil": "Elbil eller benzinbil",
  "/bil": "Bilomkostninger",
  "/elberegner": "Elforbrug",
  "/braendstof": "Brændstof",
  "/areal": "Arealomregner",
  "/kvadratmeter": "Kvadratmeter",
  "/solceller": "Solceller",
  "/boligsalg": "Boligsalg",
  "/temperatur": "Temperaturomregner",
  "/enheder": "Enhedsomregner",
};

/* --------------------------------------------------------------- Metadata */

const DIMENSION_NAVN: Record<Dimension, string> = {
  volumen: "Rumfang",
  laengde: "Længde",
  masse: "Vægt",
  effekt: "Effekt",
  areal: "Areal",
  temperatur: "Temperatur",
};

export function dimensionNavn(d: Dimension): string {
  return DIMENSION_NAVN[d];
}

export interface OmregnMeta {
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
}

export function omregnMeta(par: OmregnPar): OmregnMeta {
  const h = tekstHjaelp(par);
  const svar = kortSvar(par);
  const metaTitle = `${par.navn}: ${svar}`;
  const anvendelse = ANVENDELSE_KORT[par.slug];
  return {
    // The H1: short enough for two lines on a phone, with the search words.
    title: `Omregn ${par.navn.charAt(0).toLowerCase()}${par.navn.slice(1)}`,
    metaTitle,
    metaDescription: `Omregn ${h.fra.flertal} til ${h.til.flertal} med det samme. ${svar}. Tabel med almindelige værdier, formlen og ${anvendelse}.`,
    keywords: par.soegeord,
  };
}

/** A few words on what the page helps with, for the meta description. */
const ANVENDELSE_KORT: Record<string, string> = {
  "ml-til-dl": "hjælp til opskrifter",
  "dl-til-ml": "hjælp til målebægre",
  "dl-til-liter": "hjælp til store portioner",
  "liter-til-dl": "hjælp til opskrifter",
  "tommer-til-cm": "TV, fælge og jeans",
  "cm-til-tommer": "tøj og skærme",
  "fod-til-meter": "flyhøjder og både",
  "meter-til-fod": "højde og dybde",
  "miles-til-km": "mph og løb",
  "km-til-miles": "mph og løb",
  "kg-til-pund": "bagage og træning",
  "pund-til-kg": "træning og opskrifter",
  "kw-til-hk": "bil og elbil",
  "hk-til-kw": "bil og motor",
  "hektar-til-m2": "grunde og jord",
  "m2-til-hektar": "grunde og jord",
  "fahrenheit-til-celsius": "ovntemperaturer",
  "celsius-til-fahrenheit": "ovn og vejr",
};

/** Pairs grouped by dimension, for the hub. */
export function parPrDimension(): Array<{ dimension: Dimension; navn: string; par: OmregnPar[] }> {
  const raekke: Dimension[] = ["laengde", "volumen", "masse", "temperatur", "areal", "effekt"];
  return raekke.map((d) => ({ dimension: d, navn: DIMENSION_NAVN[d], par: PAR.filter((p) => parDimension(p) === d) }));
}
