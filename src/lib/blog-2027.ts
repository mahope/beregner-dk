/**
 * Shared data for the 2027 rate articles under `/blog`.
 *
 * The articles may not write a number by hand: every amount, rate, date and
 * example input comes from the rate files (`satserFor`), from the calculators'
 * own functions in `src/lib`, or from this module. `blog-2027.test.ts` scans
 * the article sources and fails on any digit in their text, so a 2028 update is
 * a new rate file, not a hunt through prose.
 *
 * The example inputs below are the only hand-written numbers. They are
 * illustrations ("an income of 150.000 kr."), not rates, and each one is
 * chosen so that a wrong rate year gives a visibly different result (see the
 * tests).
 */
import { stiMedAar } from "./aar-fra-url";
import { beregnBefordringsfradrag } from "./befordringsfradrag";
import { formatNumber } from "./format";
import { erArbejdsdag, getHelligdage, helligdagRaekker, type HelligdagRad } from "./helligdage";
import {
  type DanskeSatser,
  foreloebigFelt,
  foreloebigMarkering,
  type SkatSatser,
  satserFor,
  satsStartDato,
} from "./satser";
import { beregnSkat } from "./skattefordeling";
import { beregnSu, DEFAULT_SU_INPUT } from "./su";

/** The year the articles are about. */
export const BLOG_AAR = 2027;
/** The year they compare with. */
export const FORRIGE_AAR = BLOG_AAR - 1;

export const NYE: DanskeSatser = satserFor(BLOG_AAR);
export const GAMLE: DanskeSatser = satserFor(FORRIGE_AAR);

/** Danish number with exactly `decimaler` decimals and a plain space for U+00A0. */
export function tal(n: number, decimaler = 0): string {
  return formatNumber(n, "da", {
    minimumFractionDigits: decimaler,
    maximumFractionDigits: decimaler,
  }).replace(/ /g, " ");
}

/** `16672` → `16.672 kr.` */
export function kr(n: number, decimaler = 0): string {
  return `${tal(n, decimaler)} kr.`;
}

/** `0.1201` → `12,01 %`. Trailing zeros are dropped: `0.08` → `8 %`. */
export function pct(brok: number, maksDecimaler = 2): string {
  const tekst = formatNumber(brok * 100, "da", { maximumFractionDigits: maksDecimaler }).replace(/ /g, " ");
  return `${tekst} %`;
}

/** Signed difference in kroner: `+1.600 kr.`, `−300 kr.` or `uændret`. */
export function forskelKr(nyt: number, gammelt: number, decimaler = 0): string {
  const d = nyt - gammelt;
  if (Math.abs(d) < 10 ** -decimaler / 2) return "uændret";
  return `${d > 0 ? "+" : "−"}${kr(Math.abs(d), decimaler)}`;
}

/** Kroner with øre: `2.44` → `2,44 kr.` (rates per km, deductions per day). */
export function krOere(n: number): string {
  return kr(n, 2);
}

/** Signed difference with øre: `−0,73 kr.` */
export function forskelOere(nyt: number, gammelt: number): string {
  return forskelKr(nyt, gammelt, 2);
}

/** A number with two decimals: `0.25067` → `0,25`. */
export function talOere(n: number): string {
  return tal(n, 2);
}

/** Percentage change, one decimal: `+2,9 %`. */
export function forskelPct(nyt: number, gammelt: number): string {
  if (gammelt === 0 || nyt === gammelt) return "uændret";
  const d = (nyt - gammelt) / gammelt;
  return `${d > 0 ? "+" : "−"}${pct(Math.abs(d), 1)}`;
}

/** A change in percentage points: `0.7` → `+0,7 procentpoint`. */
export function procentpoint(v: number): string {
  const tekst = formatNumber(Math.abs(v), "da", { maximumFractionDigits: 2 });
  return `${v > 0 ? "+" : v < 0 ? "−" : ""}${tekst} procentpoint`;
}

/**
 * Salary before AM-bidrag that gives `graense` in personal income: the tax
 * thresholds apply after AM-bidrag, so a salary reaches them at
 * `graense / (1 - amBidrag)` (the same condition `/topskat` uses).
 */
export function bruttoFoerAm(graense: number, amBidrag: number): number {
  return graense / (1 - amBidrag);
}

/** A change between two rates given as fractions: `0.25067` vs `0.25049` → `+0,02 procentpoint`. */
export function procentpointMellem(nyt: number, gammelt: number): string {
  return procentpoint(Math.round((nyt - gammelt) * 100 * 100) / 100);
}

export const MAANEDER_PR_AAR = 12;

/**
 * The tax model `/loen-efter-skat` uses (`beregnSkat`) for one salary with the
 * year's average kommuneskat and kirkeskat, plus the monthly payout.
 */
export function skatEksempel(bruttoloen: number, satser: SkatSatser) {
  const r = beregnSkat(
    { bruttoloen, kommuneskat: satser.kommuneskatSnit, kirkeskat: satser.kirkeskatSnitMedlemmer },
    satser,
  );
  if (!r) throw new Error(`Ingen skat for ${bruttoloen}`);
  return { ...r, nettoMaaned: r.nettoAar / MAANEDER_PR_AAR, mellemOgTop: r.mellemSkat + r.topSkat };
}

/**
 * Kørselsfradrag with `/befordringsfradrag`'s own function: no bridges, not a
 * yderkommune unless asked, the article's number of working days.
 */
export function koerselEksempel(
  kmPerDag: number,
  indkomstFoerAm: number,
  aar: number,
  yderkommune = false,
) {
  const r = beregnBefordringsfradrag({
    kmPerDag,
    arbejdsdagePerAar: EKSEMPLER.koersel.arbejdsdage,
    yderkommune,
    broStorebaeltTureAar: 0,
    broOeresundTureAar: 0,
    broOffentlig: false,
    indkomstFørAms: indkomstFoerAm,
    aar,
  });
  if (!r) throw new Error(`Intet kørselsfradrag for ${kmPerDag} km`);
  return r;
}

/**
 * SU for an udeboende student on a videregående uddannelse with the example
 * job, with `/su`'s own `beregnSu`, plus the room left under the fribeløb.
 */
export function suEksempel(aar: number) {
  const r = beregnSu(
    {
      ...DEFAULT_SU_INPUT,
      housing: "udeboende",
      education: "videregaaende",
      monthlyWorkIncome: EKSEMPLER.su.loenPrMaaned,
      suMonths: EKSEMPLER.su.suMaaneder,
    },
    aar,
  );
  if (!r) throw new Error("Intet SU-resultat");
  return { ...r, tilbage: r.annualFreeAllowance - r.annualWorkIncomeAfterAM };
}

/** The year's kommuneskat changes, split into rises and cuts (percentage points). */
export function kommuneskatAendringer(satser: DanskeSatser) {
  const alle = Object.entries(satser.kommuneAendringer.aendringer)
    .filter(([, a]) => a.kommuneskat !== undefined)
    .map(([navn, a]) => ({ navn, pp: a.kommuneskat as number }));
  return { alle, stigninger: alle.filter((k) => k.pp > 0), fald: alle.filter((k) => k.pp < 0) };
}

/** The verb for a change: "stiger", "falder" or "er uændret". */
export function retning(nyt: number, gammelt: number): "stiger" | "falder" | "er uændret" {
  if (nyt > gammelt) return "stiger";
  if (nyt < gammelt) return "falder";
  return "er uændret";
}

export const MAANEDER_DA = [
  "januar",
  "februar",
  "marts",
  "april",
  "maj",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "december",
] as const;

export const UGEDAGE_DA = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"] as const;

/** Local date → `4. januar 2027` (or `4. januar` without the year). */
export function datoTekst(d: Date, medAar = true): string {
  const dag = `${d.getDate()}. ${MAANEDER_DA[d.getMonth()]}`;
  return medAar ? `${dag} ${d.getFullYear()}` : dag;
}

/** `{ aar, maaned, dag }` (as `satsStartDato` returns it) → local Date. */
export function somDato(d: { aar: number; maaned: number; dag: number }): Date {
  return new Date(d.aar, d.maaned - 1, d.dag);
}

/** 1 January of the article year, the day tax, SU and most benefits switch. */
export const AARSSKIFTE = datoTekst(somDato(satsStartDato("skat", BLOG_AAR)));
/** The first Monday in January, when barsels- and sygedagpenge switch. */
export const FOERSTE_MANDAG = datoTekst(somDato(satsStartDato("barsel", BLOG_AAR)));

/** ` (foreløbig sats)` after an amount when any of `stier` is provisional in the article year. */
export function foreloebig(...stier: string[]): string {
  return foreloebigMarkering(BLOG_AAR, ...stier);
}

/** True when `sti` is provisional in the article year. */
export function erForeloebig2027(sti: string): boolean {
  return foreloebigFelt(BLOG_AAR, sti) !== undefined;
}

/** Calculator path with the article year preselected: `/su?aar=2027`. */
export function beregnerMedAar(sti: string): string {
  return stiMedAar(sti, BLOG_AAR);
}

/** `https://www.retsinformation.dk/eli/...` → `retsinformation.dk`, for link text. */
export function kildeNavn(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** One source line under an article: link plus the day it was last read. */
export interface Kildelink {
  /** What the source documents, e.g. "Satser for folkepension". */
  emne: string;
  url: string;
  /** ISO date the value was read in the source. */
  verifiedAt: string;
}

/* ------------------------------------------------------------------ */
/* Example inputs. The only hand-written numbers the articles use.    */
/* ------------------------------------------------------------------ */

export const EKSEMPLER = {
  folkepension: {
    /** Enlig pensionist with a private pension on top of folkepensionen. */
    enligIndkomst: 150_000,
    /** Samlevende couple, both pensioners, joint other income. */
    parIndkomst: 300_000,
  },
  skat: {
    /** A full-time salary near the Danish median, kr. per year before AM-bidrag. */
    bruttoloen: 480_000,
    /** A salary that crosses the mellemskat and topskat thresholds. */
    hoejLoen: 900_000,
  },
  koersel: {
    /** Round trip home-work, km per day. */
    kmPerDag: 60,
    /** A long commute that reaches the lower rate above 120 km. */
    langKmPerDag: 160,
    /** Working days a year. */
    arbejdsdage: 216,
    /** Income for the extra deduction in a yderkommune, kr. before AM. */
    indkomst: 300_000,
  },
  aldersopsparing: {
    /** Years to folkepension for a reader in mid career. */
    aarTilFolkepension: 20,
    /** Years to folkepension once the higher limit applies. */
    taetPaaAar: 5,
    /** Planned payment in the "too much" example, kr. per year. */
    forMeget: 15_000,
    /** Expected annual return before PAL tax, percent. */
    afkastPct: 4,
  },
  dagpenge: {
    /** Months on full dagpenge in the period example. */
    maaneder: 12,
  },
  su: {
    /** Monthly pay from a student job, kr. before AM-bidrag. */
    loenPrMaaned: 12_000,
    /** Months with SU in the year. */
    suMaaneder: 12,
  },
  boernepenge: {
    /** Indtægtsgrundlag in the high-income example. */
    hoejIndkomst: 1_100_000,
  },
} as const;

/* ------------------------------------------------------------------ */
/* Holidays: the calendar logic `/helligdage` and `/arbejdsdage` use. */
/* ------------------------------------------------------------------ */

/** The official holidays of `aar` as table rows (the same rows `/helligdage` shows). */
export function helligdage(aar: number): HelligdagRad[] {
  return helligdagRaekker(aar, "da");
}

function dagEfter(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/**
 * Inklemte dage: a working day squeezed between two days off (a holiday or a
 * weekend on both sides). One feriedag there gives a long weekend, which is
 * what "inklemte dage 2027" searchers are planning.
 */
export function inklemteDage(aar: number): Date[] {
  const fund: Date[] = [];
  for (let d = new Date(aar, 0, 1); d.getFullYear() === aar; d = dagEfter(d, 1)) {
    if (!erArbejdsdag(d, "da")) continue;
    if (!erArbejdsdag(dagEfter(d, -1), "da") && !erArbejdsdag(dagEfter(d, 1), "da")) fund.push(d);
  }
  return fund;
}

/** A run of consecutive days off, with the feriedage it costs. */
export interface FriPeriode {
  fra: Date;
  til: Date;
  /** Calendar days from `fra` to `til`, both included. */
  dage: number;
  /** Working days inside the period, i.e. feriedage you must take. */
  feriedage: number;
}

/**
 * The longest stretch off around a holiday when you take the working days in
 * the same week off: from the Saturday before the holiday week to the Sunday
 * after (or the Monday, when the following Monday is a holiday too).
 */
export function friOmkring(dag: Date): FriPeriode {
  const ugedag = (dag.getDay() + 6) % 7; // mandag = 0
  let fra = dagEfter(dag, -ugedag - 2); // lørdag før ugen
  let til = dagEfter(dag, 6 - ugedag); // søndag efter
  while (!erArbejdsdag(dagEfter(fra, -1), "da")) fra = dagEfter(fra, -1);
  while (!erArbejdsdag(dagEfter(til, 1), "da")) til = dagEfter(til, 1);
  let feriedage = 0;
  let dage = 0;
  for (let d = fra; d <= til; d = dagEfter(d, 1)) {
    dage++;
    if (erArbejdsdag(d, "da")) feriedage++;
  }
  return { fra, til, dage, feriedage };
}

/** Easter Sunday of `aar` as a local date (from the holiday list). */
export function paaskedag(aar: number): Date {
  const dag = getHelligdage(aar, "da").find((h) => h.name === "Påskedag");
  if (!dag) throw new Error(`Ingen påskedag i ${aar}`);
  return dag.date;
}

/** A named holiday of `aar` as a local date. */
export function helligdag(aar: number, navn: string): Date {
  const dag = getHelligdage(aar, "da").find((h) => h.name === navn);
  if (!dag) throw new Error(`Ingen ${navn} i ${aar}`);
  return dag.date;
}

/** The movable holidays of `aar` by name, so an article can quote them without a name string. */
export function bevaegeligeHelligdage(aar: number) {
  return {
    skaertorsdag: helligdag(aar, "Skærtorsdag"),
    langfredag: helligdag(aar, "Langfredag"),
    paaskedag: helligdag(aar, "Påskedag"),
    andenPaaskedag: helligdag(aar, "2. påskedag"),
    himmelfart: helligdag(aar, "Kristi himmelfartsdag"),
    pinsedag: helligdag(aar, "Pinsedag"),
    andenPinsedag: helligdag(aar, "2. pinsedag"),
  };
}

/** True when `a` falls earlier in its year than `b` does in its year. */
export function tidligereIAaret(a: Date, b: Date): boolean {
  return a.getMonth() < b.getMonth() || (a.getMonth() === b.getMonth() && a.getDate() < b.getDate());
}

/** First working day after `d`. */
function naesteArbejdsdag(d: Date): Date {
  let n = dagEfter(d, 1);
  while (!erArbejdsdag(n, "da")) n = dagEfter(n, 1);
  return n;
}

/** The three holiday periods people plan feriedage around, with the cheapest long stretch off. */
export function friPerioder(aar: number): { navn: string; periode: FriPeriode }[] {
  return [
    { navn: "Påske", periode: friOmkring(helligdag(aar, "Skærtorsdag")) },
    { navn: "Kristi himmelfart", periode: friOmkring(helligdag(aar, "Kristi himmelfartsdag")) },
    { navn: "Jul og nytår", periode: friOmkring(naesteArbejdsdag(helligdag(aar, "2. juledag"))) },
  ];
}

/** Working days in the calendar year (weekends, holidays, grundlovsdag, juleaftensdag and nytårsaften off). */
export function arbejdsdageIAar(aar: number): number {
  let n = 0;
  for (let d = new Date(aar, 0, 1); d.getFullYear() === aar; d = dagEfter(d, 1)) {
    if (erArbejdsdag(d, "da")) n++;
  }
  return n;
}

/** ISO date (`2027-03-28`) → `28. marts`, for table columns that already name the year. */
export function kortDato(iso: string | undefined): string {
  if (!iso) return "";
  const [aar, maaned, dag] = iso.split("-").map(Number);
  return datoTekst(new Date(aar, maaned - 1, dag), false);
}

/** `datoTekst` plus the weekday: `fredag 7. maj 2027`. */
export function ugedagOgDato(d: Date, medAar = true): string {
  return `${UGEDAGE_DA[d.getDay()]} ${datoTekst(d, medAar)}`;
}
