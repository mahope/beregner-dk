/**
 * Fetching for /elpris-i-dag, kept free of Next.js imports so it can be
 * tested with fixtures. The cached server entry point is
 * `elpris-i-dag-server.ts`.
 */
import { addDays, ENERGINET_CODES, ENERGINET_GLN, findRow, NETSELSKABER, PRICE_AREAS, type PriceArea } from "./elpriser";
import { type AfgiftsGrundlag, type Interval, forDato, parseDayAheadIntervaller } from "./elpris-i-dag";
import { ELPRIS_SATSER, elafgiftFor, energinetFor, nettarifCTimer } from "./elpris-satser";

export type FetchJson = (url: string, timeoutMs: number) => Promise<unknown>;

export type ElprisIDagOmraade = {
  intervaller: Interval[];
  /** Rates for today and (if known) tomorrow, keyed by Danish date. */
  grundlag: Record<string, AfgiftsGrundlag>;
};

export type ElprisIDagData = {
  /** ISO instant of the API fetch. */
  hentet: string;
  /** The Danish date the fetch was made for. */
  idag: string;
  omraader: Record<PriceArea, ElprisIDagOmraade>;
};

const EDS = "https://api.energidataservice.dk/dataset";

function edsUrl(dataset: string, params: Record<string, string>): string {
  return `${EDS}/${dataset}?${new URLSearchParams(params).toString()}`;
}

/** DayAheadPrices for today and tomorrow. `start`/`end` are Danish dates in this API. */
export function dayAheadUrl(idag: string): string {
  return edsUrl("DayAheadPrices", {
    start: idag,
    end: addDays(idag, 2),
    filter: JSON.stringify({ PriceArea: PRICE_AREAS }),
    columns: "TimeUTC,TimeDK,PriceArea,DayAheadPriceDKK",
    sort: "TimeUTC asc",
    limit: "0",
  });
}

export function pricelistUrl(idag: string): string {
  return edsUrl("DatahubPricelist", {
    start: addDays(idag, -400),
    filter: JSON.stringify({
      GLN_Number: [...PRICE_AREAS.map((a) => NETSELSKABER[a].gln), ENERGINET_GLN],
      ChargeTypeCode: [...PRICE_AREAS.map((a) => NETSELSKABER[a].code), ...Object.values(ENERGINET_CODES)],
    }),
    limit: "0",
  });
}

/**
 * Rates for one area and date. Net tariff and Energinet's tariffs come from
 * DatahubPricelist when it has a row valid on the date, else from the rate
 * file. Elafgift and VAT always come from the rate file.
 */
export function afgiftsGrundlag(pricelist: unknown, area: PriceArea, dato: string): AfgiftsGrundlag {
  const rows = (pricelist as { records?: unknown })?.records;
  const list = Array.isArray(rows) ? (rows as Record<string, unknown>[]) : [];
  const net = NETSELSKABER[area];
  const netRow = findRow(list, net.gln, net.code, dato, true);
  const tr = findRow(list, ENERGINET_GLN, ENERGINET_CODES.transmission, dato, false);
  const sys = findRow(list, ENERGINET_GLN, ENERGINET_CODES.system, dato, false);
  const standardEnerginet = energinetFor(dato);

  let nettarif = nettarifCTimer(area, dato);
  let tarifKilde: AfgiftsGrundlag["tarifKilde"] = "standard";
  if (netRow) {
    const p1 = netRow.Price1 as number;
    nettarif = Array.from({ length: 24 }, (_, i) => {
      const v = netRow[`Price${i + 1}`];
      return typeof v === "number" && Number.isFinite(v) ? v : p1;
    });
    tarifKilde = "live";
  }
  return {
    dato,
    elafgift: elafgiftFor(dato),
    transmission: tr ? (tr.Price1 as number) : standardEnerginet.transmission,
    system: sys ? (sys.Price1 as number) : standardEnerginet.system,
    nettarif,
    netselskab: netRow ? net.name : ELPRIS_SATSER.nettarifC[area].netselskab,
    tarifKilde,
    moms: ELPRIS_SATSER.moms,
  };
}

/**
 * Fetch today's and tomorrow's prices for DK1 and DK2. Throws if the spot
 * prices cannot be fetched or today's prices are missing; a failing tariff
 * fetch only means the rate file's typical tariffs are used.
 */
export async function hentElprisIDag(idag: string, fetchJson: FetchJson, hentet: string): Promise<ElprisIDagData> {
  const imorgen = addDays(idag, 1);
  const [spotJson, pricelist] = await Promise.all([
    fetchJson(dayAheadUrl(idag), 5000),
    fetchJson(pricelistUrl(idag), 5000).catch((err) => {
      console.warn("[elpris-i-dag] DatahubPricelist failed, using standard tariffs:", String(err));
      return null;
    }),
  ]);
  const omraader = {} as Record<PriceArea, ElprisIDagOmraade>;
  for (const area of PRICE_AREAS) {
    const intervaller = parseDayAheadIntervaller(spotJson, area).filter((iv) => iv.dato === idag || iv.dato === imorgen);
    if (forDato(intervaller, idag).length === 0) throw new Error(`No day-ahead prices for ${area} ${idag}`);
    const grundlag: Record<string, AfgiftsGrundlag> = { [idag]: afgiftsGrundlag(pricelist, area, idag) };
    if (forDato(intervaller, imorgen).length > 0) grundlag[imorgen] = afgiftsGrundlag(pricelist, area, imorgen);
    omraader[area] = { intervaller, grundlag };
  }
  return { hentet, idag, omraader };
}

export type ElprisIDagResultat = {
  data: ElprisIDagData | null;
  /** True when the source failed and `data` is the last good fetch (or null). */
  fraFallback: boolean;
};

/**
 * Wrap a fetcher so a failure returns the last good result instead of
 * throwing. The page then shows those prices with their fetch time, and
 * never a 500.
 */
export function medSidsteGode(hent: (idag: string) => Promise<ElprisIDagData>) {
  let sidste: ElprisIDagData | null = null;
  return async (idag: string): Promise<ElprisIDagResultat> => {
    try {
      const data = await hent(idag);
      sidste = data;
      return { data, fraFallback: false };
    } catch (err) {
      console.warn("[elpris-i-dag] day-ahead prices unavailable, showing last good fetch:", String(err));
      return { data: sidste, fraFallback: true };
    }
  };
}

/** Rates for a date, falling back to today's when the date has none (e.g. a stale fetch). */
export function grundlagFor(omraade: ElprisIDagOmraade, dato: string): AfgiftsGrundlag {
  return omraade.grundlag[dato] ?? Object.values(omraade.grundlag)[0];
}
