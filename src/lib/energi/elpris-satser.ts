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

export const ELPRIS_SATSER = {
  verifiedAt: "2026-11-29",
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
   * Radius in DK2, winter tariff from 1/10-2026 (DatahubPricelist, codes CD
   * and DT_C_01). Hours: lav 00-06, høj 06-17 and 21-24, spids 17-21.
   */
  nettarifC: {
    DK1: { netselskab: "N1", gyldigFra: "2026-10-01", lav: 0.087854, hoej: 0.263563, spids: 0.79069 },
    DK2: { netselskab: "Radius", gyldigFra: "2026-10-01", lav: 0.106175, hoej: 0.318524, spids: 0.955573 },
  },
  /** Day-ahead prices for the next day are published around this Danish hour. */
  offentliggoerelseTime: 13,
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

/** 24 hourly C-customer net tariffs (index = Danish hour) from the lav/høj/spids levels. */
export function nettarifCTimer(area: "DK1" | "DK2"): number[] {
  const t = ELPRIS_SATSER.nettarifC[area];
  return Array.from({ length: 24 }, (_, h) => (h < 6 ? t.lav : h >= 17 && h < 21 ? t.spids : t.hoej));
}
