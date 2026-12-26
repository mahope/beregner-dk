/**
 * Rates per year: `satserFor(aar)` returns the year file, and the helpers
 * below decide which year applies on a given date.
 *
 * Two different years are in play around New Year:
 *
 * - The year **in force** (`satsAarFor`) follows each benefit's own effective
 *   date. Tax and SU switch on 1 January, barsels- and sygedagpenge on the
 *   first Monday in January, and the holiday year (feriepenge) on 1 September.
 * - The year **shown** (`visningsAarFor`) switches on 1 December, because
 *   searches for next year's rates start then. Titles and the default in the
 *   year selector use it.
 *
 * The date comes from `SATS_DATO` (ISO date). `next.config.ts` sets it to the
 * build date, so the server render and the browser bundle agree on the year;
 * set it explicitly to test another date. Static pages therefore change year
 * when the site is rebuilt on or after the switch date.
 */
import { SATSER_2026_DATA } from "./2026";
import { SATSER_2027_DATA } from "./2027";
import type { DanskeSatser, ForeloebigFelt } from "./types";

export type * from "./types";

const AARGANGE = {
  2026: SATSER_2026_DATA,
  2027: SATSER_2027_DATA,
} as const satisfies Record<number, DanskeSatser>;

export type SatsAar = keyof typeof AARGANGE;

/** All years with a rate file, oldest first. */
export const SATS_AAR: readonly SatsAar[] = Object.keys(AARGANGE)
  .map(Number)
  .sort((a, b) => a - b) as SatsAar[];

const FOERSTE_AAR = SATS_AAR[0];
const SIDSTE_AAR = SATS_AAR[SATS_AAR.length - 1];

export function erSatsAar(aar: unknown): aar is SatsAar {
  return typeof aar === "number" && SATS_AAR.includes(aar as SatsAar);
}

/** Clamp any year to the nearest year that has a rate file. */
export function naermesteSatsAar(aar: number): SatsAar {
  if (aar <= FOERSTE_AAR) return FOERSTE_AAR;
  if (aar >= SIDSTE_AAR) return SIDSTE_AAR;
  return erSatsAar(aar) ? aar : FOERSTE_AAR;
}

export function satserFor(aar: number): DanskeSatser {
  return AARGANGE[naermesteSatsAar(aar)];
}

/** Calendar date in Denmark as `{ aar, maaned (1-12), dag }`. */
export function danskDato(dato: Date): { aar: number; maaned: number; dag: number } {
  const dele = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Copenhagen",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dato);
  const del = (type: string) => Number(dele.find((d) => d.type === type)?.value);
  return { aar: del("year"), maaned: del("month"), dag: del("day") };
}

/** The date the site treats as "today" for rates: `SATS_DATO` or the clock. */
export function satsDato(env: string | undefined = process.env.SATS_DATO): Date {
  if (env && /^\d{4}-\d{2}-\d{2}/.test(env)) {
    const d = new Date(`${env.slice(0, 10)}T12:00:00Z`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

/** Day of month for the first Monday in January of `aar`. */
export function foersteMandagIJanuar(aar: number): number {
  const ugedag = new Date(Date.UTC(aar, 0, 1)).getUTCDay(); // 0 = søndag
  return ((8 - ugedag) % 7) + 1;
}

/**
 * Benefits with their own effective date. Tax, SU and every other rate switch
 * on 1 January ("skat"); barsels- and sygedagpenge on the first Monday.
 */
export type Ydelse = "skat" | "su" | "barsel" | "sygedagpenge";

/** Benefits regulated from the first Monday in January (barselsloven § 38, sygedagpengeloven § 50). */
const FOERSTE_MANDAG: ReadonlySet<Ydelse> = new Set(["barsel", "sygedagpenge"]);

/** Calendar year whose rules apply to `ydelse` on `dato` (not clamped). */
export function gaeldendeAar(ydelse: Ydelse, dato: Date): number {
  const { aar, maaned, dag } = danskDato(dato);
  if (FOERSTE_MANDAG.has(ydelse) && maaned === 1 && dag < foersteMandagIJanuar(aar)) {
    return aar - 1;
  }
  return aar;
}

/** Danish date on which the `aar` rates for `ydelse` take effect. */
export function satsStartDato(ydelse: Ydelse, aar: number): { aar: number; maaned: number; dag: number } {
  return { aar, maaned: 1, dag: FOERSTE_MANDAG.has(ydelse) ? foersteMandagIJanuar(aar) : 1 };
}

/**
 * Start date of the `aar` rates for `ydelse` when it lies after `dato`, so a
 * calculator can say "Satserne for 2027 gælder fra 4. januar 2027".
 * `undefined` once the rates are in force.
 */
export function satsStarterSenere(
  ydelse: Ydelse,
  aar: number,
  dato: Date = satsDato()
): { aar: number; maaned: number; dag: number } | undefined {
  return gaeldendeAar(ydelse, dato) < aar ? satsStartDato(ydelse, aar) : undefined;
}

/** Rate year in force for `ydelse` on `dato`, clamped to the years we have. */
export function satsAarFor(ydelse: Ydelse = "skat", dato: Date = satsDato()): SatsAar {
  return naermesteSatsAar(gaeldendeAar(ydelse, dato));
}

/**
 * Year the site shows on `dato`: next year from 1 December when its rate file
 * exists, otherwise the current year.
 */
export function visningsAarFor(dato: Date = satsDato()): SatsAar {
  const { aar, maaned } = danskDato(dato);
  return naermesteSatsAar(maaned === 12 ? aar + 1 : aar);
}

/**
 * Holiday year (ferieår) for `dato`, e.g. `{ fra: 2026, til: 2027 }` from
 * 1/9-2026 to 31/8-2027 (ferieloven § 3).
 */
export function ferieaarFor(dato: Date = satsDato()): { fra: number; til: number } {
  const { aar, maaned } = danskDato(dato);
  const fra = maaned >= 9 ? aar : aar - 1;
  return { fra, til: fra + 1 };
}

/** Rate year in force today (from 1 January). */
export const AKTIVT_SATS_AAR: SatsAar = satsAarFor("skat");
/** Rates in force today. */
export const AKTIVE_SATSER: DanskeSatser = satserFor(AKTIVT_SATS_AAR);
/** Rate year in force today for barselsdagpenge (from the first Monday in January). */
export const AKTIVT_BARSEL_AAR: SatsAar = satsAarFor("barsel");
/** Year shown in titles and as the default in the year selector (from 1 December). */
export const VIST_SATS_AAR: SatsAar = visningsAarFor();
/** Rates for the shown year. */
export const VISTE_SATSER: DanskeSatser = satserFor(VIST_SATS_AAR);

/**
 * Years offered in the year selector on `dato`: last, this and next calendar
 * year, limited to the years that have a rate file. In 2026 and 2027 that is
 * "2026 / 2027".
 */
export function valgbareAar(dato: Date = satsDato()): SatsAar[] {
  const { aar } = danskDato(dato);
  return SATS_AAR.filter((a) => a >= aar - 1 && a <= aar + 1);
}

/**
 * Provisional marker for `sti` in `aar`, or `undefined` when the value is
 * final. A group path (`boligstoette.maximumMonthly`) matches provisional
 * fields inside it, and a field inside a provisional group matches too.
 */
export function foreloebigFelt(aar: number, sti: string): ForeloebigFelt | undefined {
  return satserFor(aar).foreloebige.find(
    (f) => f.sti === sti || sti.startsWith(`${f.sti}.`) || f.sti.startsWith(`${sti}.`)
  );
}

export function erForeloebig(aar: number, sti: string): boolean {
  return foreloebigFelt(aar, sti) !== undefined;
}

/** Marker that page copy, meta descriptions and schema put after a provisional amount. */
export const FORELOEBIG_TEKST = "(foreløbig sats)";

/**
 * ` (foreløbig sats)` when any of `stier` is provisional in `aar`, otherwise
 * an empty string. Append it right after the amount in titles, FAQ and
 * schema text, which have no room for the `ForeloebigSats` notice.
 */
export function foreloebigMarkering(aar: number, ...stier: string[]): string {
  return stier.some((sti) => erForeloebig(aar, sti)) ? ` ${FORELOEBIG_TEKST}` : "";
}

/** Read a dotted path such as `barsel.maxWeeklyRate`. */
export function vaerdiVedSti(satser: DanskeSatser, sti: string): unknown {
  let node: unknown = satser;
  for (const del of sti.split(".")) {
    if (node === null || typeof node !== "object" || !(del in node)) return undefined;
    node = (node as Record<string, unknown>)[del];
  }
  return node;
}
