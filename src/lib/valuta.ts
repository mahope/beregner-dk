/**
 * Currency converter logic for the Danish site (`/valuta` and the pair pages
 * under `/valuta/<fra>-til-<til>`). Pure functions only: fetching lives in
 * `valutakurser-server.ts`, so everything here is testable without a network.
 *
 * Rates are always "DKK per 1 unit of the currency", the same shape as
 * Danmarks Nationalbank publishes (divided by 100). DKK itself is 1.
 */

export type Kurser = Record<string, number>;

export type KursKilde = "nationalbanken" | "ecb" | "vejledende";

export interface KursData {
  /** Rate date, YYYY-MM-DD (the banking day the rates are from). */
  dato: string;
  kurser: Kurser;
  kilde: KursKilde;
}

export interface Valuta {
  kode: string;
  /** Danish plural name, as Nationalbanken writes it ("Svenske kroner"). */
  navn: string;
  /** Short name used in running text ("svenske kroner", "euro"). */
  kortNavn: string;
}

/**
 * Every currency Nationalbanken quotes (XDR left out, it is not a currency
 * people exchange). ECB's list, the fallback, has the same codes.
 */
export const VALUTAER: readonly Valuta[] = [
  { kode: "DKK", navn: "Danske kroner", kortNavn: "danske kroner" },
  { kode: "EUR", navn: "Euro", kortNavn: "euro" },
  { kode: "USD", navn: "Amerikanske dollar", kortNavn: "dollar" },
  { kode: "GBP", navn: "Britiske pund", kortNavn: "britiske pund" },
  { kode: "SEK", navn: "Svenske kroner", kortNavn: "svenske kroner" },
  { kode: "NOK", navn: "Norske kroner", kortNavn: "norske kroner" },
  { kode: "CHF", navn: "Schweiziske franc", kortNavn: "schweizerfranc" },
  { kode: "PLN", navn: "Polske zloty", kortNavn: "zloty" },
  { kode: "AUD", navn: "Australske dollar", kortNavn: "australske dollar" },
  { kode: "BRL", navn: "Brasilianske real", kortNavn: "real" },
  { kode: "CAD", navn: "Canadiske dollar", kortNavn: "canadiske dollar" },
  { kode: "PHP", navn: "Filippinske peso", kortNavn: "filippinske peso" },
  { kode: "HKD", navn: "Hongkong dollar", kortNavn: "hongkongdollar" },
  { kode: "INR", navn: "Indiske rupee", kortNavn: "rupee" },
  { kode: "IDR", navn: "Indonesiske rupiah", kortNavn: "rupiah" },
  { kode: "ISK", navn: "Islandske kroner", kortNavn: "islandske kroner" },
  { kode: "ILS", navn: "Israelske shekel", kortNavn: "shekel" },
  { kode: "JPY", navn: "Japanske yen", kortNavn: "yen" },
  { kode: "CNY", navn: "Kinesiske yuan", kortNavn: "yuan" },
  { kode: "MYR", navn: "Malaysiske ringgit", kortNavn: "ringgit" },
  { kode: "MXN", navn: "Mexicanske peso", kortNavn: "mexicanske peso" },
  { kode: "NZD", navn: "New Zealandske dollar", kortNavn: "newzealandske dollar" },
  { kode: "RON", navn: "Rumænske lei", kortNavn: "lei" },
  { kode: "SGD", navn: "Singapore dollar", kortNavn: "singaporedollar" },
  { kode: "ZAR", navn: "Sydafrikanske rand", kortNavn: "rand" },
  { kode: "KRW", navn: "Sydkoreanske won", kortNavn: "won" },
  { kode: "THB", navn: "Thailandske baht", kortNavn: "baht" },
  { kode: "CZK", navn: "Tjekkiske koruna", kortNavn: "koruna" },
  { kode: "TRY", navn: "Tyrkiske lira", kortNavn: "lira" },
  { kode: "HUF", navn: "Ungarske forint", kortNavn: "forint" },
];

const VALUTA_EFTER_KODE = new Map(VALUTAER.map((v) => [v.kode, v]));

export function findValuta(kode: string): Valuta | undefined {
  return VALUTA_EFTER_KODE.get(kode);
}

/**
 * The currencies Danes convert most (search volume in the November 2026 SEO
 * audit, plus the travel currencies). They are listed first in the pickers.
 */
export const MEST_BRUGTE: readonly string[] = ["DKK", "EUR", "USD", "GBP", "SEK", "NOK", "CHF", "PLN"];

/**
 * The picker order: most used first, then the rest alphabetically by Danish
 * name. Only codes we have a rate for are offered.
 */
export function valutaRaekkefoelge(kurser: Kurser): { mestBrugte: Valuta[]; oevrige: Valuta[] } {
  const har = (kode: string) => kode === "DKK" || (kurser[kode] ?? 0) > 0;
  const mestBrugte = MEST_BRUGTE.filter(har).map((k) => VALUTA_EFTER_KODE.get(k)!);
  const oevrige = VALUTAER.filter((v) => !MEST_BRUGTE.includes(v.kode) && har(v.kode)).sort((a, b) =>
    a.navn.localeCompare(b.navn, "da"),
  );
  return { mestBrugte, oevrige };
}

/** DKK per 1 unit of `kode`, or null if we have no rate for it. */
export function dkkPrEnhed(kode: string, kurser: Kurser): number | null {
  if (kode === "DKK") return 1;
  const k = kurser[kode];
  return typeof k === "number" && Number.isFinite(k) && k > 0 ? k : null;
}

/** How many `til` one `fra` buys. */
export function kursMellem(fra: string, til: string, kurser: Kurser): number | null {
  if (fra === til) return 1;
  const a = dkkPrEnhed(fra, kurser);
  const b = dkkPrEnhed(til, kurser);
  return a === null || b === null ? null : a / b;
}

export function omregn(beloeb: number, fra: string, til: string, kurser: Kurser): number | null {
  if (!Number.isFinite(beloeb)) return null;
  const k = kursMellem(fra, til, kurser);
  return k === null ? null : beloeb * k;
}

/**
 * Decimals for a rate: 7,4737 for EUR, 0,6668 for SEK, 0,000371 for IDR,
 * and 2 for anything of 10 or more (13,38).
 */
export function kursDecimaler(kurs: number): number {
  const a = Math.abs(kurs);
  if (a === 0 || !Number.isFinite(a)) return 2;
  if (a >= 10) return 2;
  if (a >= 1) return 4;
  // Below 1: the leading zeros plus two more digits, but at least four decimals.
  return Math.min(8, Math.max(4, -Math.floor(Math.log10(a)) + 2));
}

const nf = new Map<string, Intl.NumberFormat>();
function formatter(min: number, max: number): Intl.NumberFormat {
  const key = `${min}-${max}`;
  let f = nf.get(key);
  if (!f) {
    f = new Intl.NumberFormat("da-DK", { minimumFractionDigits: min, maximumFractionDigits: max });
    nf.set(key, f);
  }
  return f;
}

export function formatKurs(kurs: number): string {
  const d = kursDecimaler(kurs);
  return formatter(d, d).format(kurs);
}

/** An amount of money: 2 decimals, or more for tiny amounts (0,0371 kr.). */
export function formatBeloeb(beloeb: number): string {
  if (beloeb !== 0 && Math.abs(beloeb) < 1) return formatKurs(beloeb);
  return formatter(2, 2).format(beloeb);
}

/** Danish date without hydration risk: parsed at noon UTC, shown in Copenhagen time. */
const datoFormat = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Copenhagen",
});
const kortDatoFormat = new Intl.DateTimeFormat("da-DK", { day: "numeric", month: "short", timeZone: "Europe/Copenhagen" });

export function formatKursDato(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : datoFormat.format(d);
}

export function formatKortDato(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : kortDatoFormat.format(d);
}

/* ------------------------------------------------------------ pair pages */

export interface ValutaPar {
  slug: string;
  fra: string;
  til: string;
}

/**
 * The pair pages, in the order of the audit's search volumes (sek til dkk
 * 9.900, dkk til eur 8.100, usd til dkk 8.100, nok til dkk 6.600 ...).
 */
export const VALUTA_PAR: readonly ValutaPar[] = [
  { slug: "sek-til-dkk", fra: "SEK", til: "DKK" },
  { slug: "dkk-til-eur", fra: "DKK", til: "EUR" },
  { slug: "usd-til-dkk", fra: "USD", til: "DKK" },
  { slug: "nok-til-dkk", fra: "NOK", til: "DKK" },
  { slug: "dkk-til-nok", fra: "DKK", til: "NOK" },
  { slug: "eur-til-dkk", fra: "EUR", til: "DKK" },
  { slug: "gbp-til-dkk", fra: "GBP", til: "DKK" },
  { slug: "dkk-til-usd", fra: "DKK", til: "USD" },
];

export function parSlug(fra: string, til: string): string {
  return `${fra.toLowerCase()}-til-${til.toLowerCase()}`;
}

export function findPar(slug: string): ValutaPar | undefined {
  return VALUTA_PAR.find((p) => p.slug === slug);
}

/** The pair page for a direction, if we have one. */
export function parSti(fra: string, til: string): string | null {
  const slug = parSlug(fra, til);
  return findPar(slug) ? `/valuta/${slug}` : null;
}

/** The opposite direction of a pair page, if it is also a pair page. */
export function modsatPar(par: ValutaPar): ValutaPar | undefined {
  return findPar(parSlug(par.til, par.fra));
}

/**
 * Amounts people actually look up. Strong currencies (one unit worth more
 * than 2 kr.) get small amounts; DKK, SEK and NOK get the amounts you see on
 * a price tag or a travel budget.
 */
export function typiskeBeloeb(fra: string, kurser: Kurser): number[] {
  const dkk = dkkPrEnhed(fra, kurser) ?? 1;
  if (dkk >= 2) return [1, 5, 10, 20, 50, 100, 200, 500, 1000, 5000];
  if (dkk >= 0.2) return [1, 10, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
  return [100, 1000, 5000, 10000, 50000, 100000, 500000, 1000000];
}

export interface BeloebRaekke {
  fra: number;
  til: number;
}

export function beloebTabel(fra: string, til: string, kurser: Kurser): BeloebRaekke[] {
  const k = kursMellem(fra, til, kurser);
  if (k === null) return [];
  return typiskeBeloeb(fra, kurser).map((b) => ({ fra: b, til: b * k }));
}

/* ------------------------------------------------------------- history */

export interface KursPunkt {
  dato: string;
  /** How many `til` one `fra` bought that day. */
  kurs: number;
}

const ISO_DATO = /^\d{4}-\d{2}-\d{2}$/;

/** `dato` minus `dage` calendar days, as YYYY-MM-DD. Pure date arithmetic, no clock. */
export function datoMinusDage(dato: string, dage: number): string | null {
  if (!ISO_DATO.test(dato)) return null;
  const d = new Date(`${dato}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() - dage);
  return d.toISOString().slice(0, 10);
}

/**
 * Reads a frankfurter.dev time series (`/v1/<start>..<slut>?base=EUR&symbols=…`)
 * into "how many `til` per `fra`" per day. Base EUR keeps five significant
 * digits for DKK; a DKK base would round SEK to 1,4718 and lose a digit.
 */
export function parseFrankfurterSerie(json: unknown, fra: string, til: string): KursPunkt[] | null {
  if (!json || typeof json !== "object") return null;
  const data = json as { base?: unknown; rates?: unknown };
  if (data.base !== "EUR" || !data.rates || typeof data.rates !== "object") return null;
  const eurIn = (dag: Record<string, unknown>, kode: string): number | null => {
    if (kode === "EUR") return 1;
    const v = dag[kode];
    return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;
  };
  const punkter: KursPunkt[] = [];
  for (const [dato, dag] of Object.entries(data.rates as Record<string, unknown>)) {
    if (!ISO_DATO.test(dato) || !dag || typeof dag !== "object") continue;
    const a = eurIn(dag as Record<string, unknown>, fra); // fra per EUR
    const b = eurIn(dag as Record<string, unknown>, til); // til per EUR
    if (a === null || b === null) continue;
    punkter.push({ dato, kurs: b / a });
  }
  punkter.sort((x, y) => (x.dato < y.dato ? -1 : x.dato > y.dato ? 1 : 0));
  return punkter.length >= 2 ? punkter : null;
}

export interface HistorikStatistik {
  foerste: KursPunkt;
  sidste: KursPunkt;
  laveste: KursPunkt;
  hoejeste: KursPunkt;
  /** Change from the first to the last day, in percent. */
  aendringPct: number;
}

export function historikStatistik(punkter: KursPunkt[]): HistorikStatistik | null {
  if (punkter.length < 2) return null;
  let laveste = punkter[0];
  let hoejeste = punkter[0];
  for (const p of punkter) {
    if (p.kurs < laveste.kurs) laveste = p;
    if (p.kurs > hoejeste.kurs) hoejeste = p;
  }
  const foerste = punkter[0];
  const sidste = punkter[punkter.length - 1];
  return { foerste, sidste, laveste, hoejeste, aendringPct: ((sidste.kurs - foerste.kurs) / foerste.kurs) * 100 };
}

/**
 * Points for a small inline SVG sparkline in a `bredde` x `hoejde` box.
 * Returns the `points` attribute string, or "" for fewer than two points.
 */
export function sparklinePunkter(punkter: KursPunkt[], bredde: number, hoejde: number): string {
  if (punkter.length < 2) return "";
  const kurser = punkter.map((p) => p.kurs);
  const min = Math.min(...kurser);
  const max = Math.max(...kurser);
  const spaend = max - min || 1;
  return punkter
    .map((p, i) => {
      const x = (i / (punkter.length - 1)) * bredde;
      const y = hoejde - ((p.kurs - min) / spaend) * hoejde;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

/* --------------------------------------------------------------- fallback */

/**
 * Last-resort rates, so the page is never empty when both Nationalbanken and
 * ECB fail. Nationalbanken's rates of `VEJLEDENDE_KURSER.dato`; the page labels
 * them "vejledende" and shows that date.
 */
export const VEJLEDENDE_KURSER: KursData = {
  dato: "2026-11-27",
  kilde: "vejledende",
  kurser: {
    USD: 6.8209, AUD: 4.5485, BRL: 1.2405, GBP: 8.9501, CAD: 4.7884, EUR: 7.4737,
    PHP: 0.107, HKD: 0.8713, INR: 0.0733, IDR: 0.000371, ISK: 0.05447, ILS: 2.0611,
    JPY: 0.042753, CNY: 1.025, MYR: 1.6546, MXN: 0.3496, NZD: 3.7387, NOK: 0.6995,
    PLN: 1.6728, RON: 1.3986, CHF: 8.1617, SGD: 5.2885, SEK: 0.6668, ZAR: 0.3935,
    KRW: 0.00511, THB: 0.201, CZK: 0.3059, TRY: 0.1343, HUF: 0.02021,
  },
};

export const NATIONALBANKEN_KILDE_URL = "https://www.nationalbanken.dk/da/vores-arbejde/stabile-priser-pengepolitik-og-dansk-oekonomi/valutakurser";
export const ECB_KILDE_URL =
  "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";

export function kildeTekst(kilde: KursKilde): string {
  if (kilde === "nationalbanken") return "Danmarks Nationalbanks officielle kurser";
  if (kilde === "ecb") return "Den Europæiske Centralbanks referencekurser (ECB)";
  return "Vejledende kurser (de seneste kurser kunne ikke hentes)";
}

/**
 * Facts about how the rates are set, used in the page copy so no number is
 * typed into the text. Source: Nationalbanken's page on exchange rates.
 */
export const KURS_FAKTA = {
  /** DKK per EUR that Nationalbanken holds the krone around (fastkurspolitik). */
  centralkursEur: 7.46038,
  /** Rates fixed per banking day. */
  antalKurser: 31,
  /** ECB teleconference where the rates are fixed (Danish time). */
  fastsaettesKl: "14.10",
  /** Nationalbanken publishes around this time. */
  offentliggoeresKl: "16",
  source: NATIONALBANKEN_KILDE_URL,
  verifiedAt: "2026-11-28",
} as const;
