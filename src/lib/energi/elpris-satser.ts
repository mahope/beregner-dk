/**
 * Rates used by /elpris-i-dag: VAT, elafgift and Energinet's tariffs per
 * period, with sources and the date they were last checked.
 *
 * All amounts are kr/kWh excl. VAT. Periods are half-open [fra, til) in
 * Danish dates (YYYY-MM-DD). Energinet's tariffs and the net companies'
 * tariffs are fetched live from DatahubPricelist; the values here are the
 * fallback when that dataset cannot be reached. Elafgift always comes from
 * here, because it is set by law, not by a dataset.
 *
 * When a rate changes, add a new period here. Prose on the page reads these
 * objects, so no number has to be edited anywhere else.
 */

export type SatsPeriode<T> = { fra: string; til: string } & T;

/** Season of a C-tariff period. */
export type Saeson = "sommer" | "vinter";
export type NettarifCPeriode = SatsPeriode<{ saeson: Saeson; lav: number; hoej: number; spids: number }>;

export const ELPRIS_SATSER = {
  verifiedAt: "2026-12-24",
  moms: 0.25,
  /**
   * Elafgift, temporarily lowered to the EU minimum of 0,8 øre/kWh for
   * 2026 and 2027 (lov nr. 1775 af 29/12-2025).
   */
  elafgift: [{ fra: "2026-01-01", til: "2028-01-01", krPrKwh: 0.008 }] as SatsPeriode<{ krPrKwh: number }>[],
  /** Elafgift before the reduction, for the "why is it so low" explanation. */
  elafgiftFoerNedsaettelse: { aar: 2025, krPrKwh: 0.72 },
  /** Energinet transmission (net) tariff and system tariff, DatahubPricelist codes 40000 and 41000. */
  energinet: [
    { fra: "2026-01-01", til: "2027-01-01", transmission: 0.043, system: 0.072 },
    { fra: "2027-01-01", til: "2028-01-01", transmission: 0.056, system: 0.049 },
  ] as SatsPeriode<{ transmission: number; system: number }>[],
  /**
   * Typical C customer (household on a time-of-use tariff): N1 in DK1 and
   * Radius in DK2 (DatahubPricelist, codes CD and DT_C_01). Both companies
   * charge a lower summer tariff and a winter tariff the rest of the year. In
   * 2027 N1's published April row still has the winter levels. Hours: lav 00-06, høj 06-17 and 21-24, spids 17-21.
   */
  nettarifC: {
    DK1: {
      netselskab: "N1",
      perioder: [
        { fra: "2026-01-01", til: "2026-04-01", saeson: "vinter", lav: 0.087854, hoej: 0.263563, spids: 0.79069 },
        { fra: "2026-04-01", til: "2026-10-01", saeson: "sommer", lav: 0.087854, hoej: 0.131782, spids: 0.342632 },
        { fra: "2026-10-01", til: "2027-01-01", saeson: "vinter", lav: 0.087854, hoej: 0.263563, spids: 0.79069 },
        { fra: "2027-01-01", til: "2027-05-01", saeson: "vinter", lav: 0.098327, hoej: 0.29498, spids: 0.884941 },
        { fra: "2027-05-01", til: "2027-11-01", saeson: "sommer", lav: 0.098327, hoej: 0.14749, spids: 0.383474 },
        { fra: "2027-11-01", til: "2028-03-01", saeson: "vinter", lav: 0.098327, hoej: 0.29498, spids: 0.884941 },
      ],
    },
    DK2: {
      netselskab: "Radius",
      perioder: [
        { fra: "2026-04-01", til: "2026-10-01", saeson: "sommer", lav: 0.106175, hoej: 0.159262, spids: 0.414082 },
        { fra: "2026-10-01", til: "2027-01-01", saeson: "vinter", lav: 0.106175, hoej: 0.318524, spids: 0.955573 },
        { fra: "2027-01-01", til: "2027-04-01", saeson: "vinter", lav: 0.115933, hoej: 0.3478, spids: 1.043399 },
        { fra: "2027-04-01", til: "2027-10-01", saeson: "sommer", lav: 0.115933, hoej: 0.1739, spids: 0.452139 },
      ],
    },
  } as Record<"DK1" | "DK2", { netselskab: string; perioder: NettarifCPeriode[] }>,
  /** Hours of the C tariff levels (Danish time): lav [lavFra, lavTil), spids [spidsFra, spidsTil), høj the rest. */
  tarifTimer: { lavFra: 0, lavTil: 6, spidsFra: 17, spidsTil: 21 },
  /** Day-ahead prices for the next day are published around this Danish hour. */
  offentliggoerelseTime: 13,
  /** First delivery day with 15-minute day-ahead prices (before: hourly Elspotprices). */
  kvarterpriserFra: "2025-10-01",
  kilder: {
    dayAhead: "https://www.energidataservice.dk/tso-electricity/DayAheadPrices",
    elspotUdfaset: "https://www.energidataservice.dk/tso-electricity/Elspotprices",
    datahubPricelist: "https://www.energidataservice.dk/tso-electricity/DatahubPricelist",
    elafgift:
      "https://skat.dk/erhverv/afgifter-paa-varer-og-ydelser-punktafgifter/nyhedsbrev-afgifter/midlertidig-nedsaettelse-af-elafgiften-i-2026-og-2027",
    energinetTariffer: "https://energinet.dk/el/elmarkedet/tariffer/aktuelle-tariffer/",
  },
} as const;

/** The period covering `dato`, or the latest earlier one if none covers it (rates not yet published). */
export function satsFor<T extends { fra: string; til: string }>(perioder: readonly T[], dato: string): T {
  const sorted = [...perioder].sort((a, b) => a.fra.localeCompare(b.fra));
  const covering = sorted.find((p) => p.fra <= dato && dato < p.til);
  if (covering) return covering;
  const earlier = sorted.filter((p) => p.fra <= dato);
  return earlier.at(-1) ?? sorted[0];
}

export function elafgiftFor(dato: string): number {
  return satsFor(ELPRIS_SATSER.elafgift, dato).krPrKwh;
}

export function energinetFor(dato: string): { transmission: number; system: number } {
  const p = satsFor(ELPRIS_SATSER.energinet, dato);
  return { transmission: p.transmission, system: p.system };
}

// ─── Text helpers for prose that quotes these rates ────────────────────────

/** 0.25 → "25 %". */
export const procentTekst = (n: number) => `${(Math.round(n * 10000) / 100).toLocaleString("da-DK")} %`;

/** kr/kWh as øre: 0.008 → "0,8", 0.72 → "72". */
export const oereTekst = (krPrKwh: number) => (Math.round(krPrKwh * 1000) / 10).toLocaleString("da-DK");

/** "2025-10-01" → "1. oktober 2025". */
export function datoTekst(iso: string): string {
  return new Intl.DateTimeFormat("da-DK", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T12:00:00Z`),
  );
}

/** April-September is summer for the C tariffs; the rest of the year is winter. */
export function saesonFor(dato: string): Saeson {
  const m = Number(dato.slice(5, 7));
  return m >= 4 && m <= 9 ? "sommer" : "vinter";
}

/**
 * The C-tariff period for `area` on `dato`. When no published period covers
 * the date, use the latest period of the same season, so a summer day is
 * never priced with winter peak tariffs (or the other way round).
 */
export function nettarifCFor(area: "DK1" | "DK2", dato: string): NettarifCPeriode {
  const perioder = ELPRIS_SATSER.nettarifC[area].perioder;
  const covering = perioder.find((p) => p.fra <= dato && dato < p.til);
  if (covering) return covering;
  const sammeSaeson = perioder.filter((p) => p.saeson === saesonFor(dato));
  return sammeSaeson.filter((p) => p.fra <= dato).at(-1) ?? sammeSaeson.at(0) ?? satsFor(perioder, dato);
}

/** 24 hourly C-customer net tariffs (index = Danish hour) on `dato` from the lav/høj/spids levels. */
export function nettarifCTimer(area: "DK1" | "DK2", dato: string): number[] {
  const t = nettarifCFor(area, dato);
  const { lavFra, lavTil, spidsFra, spidsTil } = ELPRIS_SATSER.tarifTimer;
  return Array.from({ length: 24 }, (_, h) => (h >= lavFra && h < lavTil ? t.lav : h >= spidsFra && h < spidsTil ? t.spids : t.hoej));
}
