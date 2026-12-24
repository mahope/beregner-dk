/**
 * Pure logic for /elpris-i-dag: parsing Energi Data Service's DayAheadPrices
 * (15-minute resolution since 1/10-2025), consumer prices with and without
 * taxes, the cheapest contiguous windows and the "tomorrow at 13" status.
 *
 * Time is handled as UTC instants (TimeUTC) and only labelled in Danish
 * time, so the 23-hour spring day and the 25-hour autumn day (where 02:00
 * occurs twice in TimeDK) come out right. Nothing here reads the clock: the
 * caller passes "now", so server and browser render the same HTML.
 */
import { dkNu, type PriceArea } from "./elpriser";
import { ELPRIS_SATSER } from "./elpris-satser";

// ─── Intervals ────────────────────────────────────────────────────────────

export type DkTid = { dato: string; time: number; minut: number };

export type Interval = DkTid & {
  /** ISO instant with Z, e.g. "2026-11-29T23:00:00Z". */
  startUtc: string;
  slutUtc: string;
  /** Spot price, kr/kWh excl. VAT. */
  spot: number;
};

function normaliserUtc(s: string): string | null {
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`;
  const t = Date.parse(iso);
  return Number.isNaN(t) ? null : new Date(t).toISOString().replace(".000Z", "Z");
}

function plusMinutter(iso: string, min: number): string {
  return new Date(Date.parse(iso) + min * 60_000).toISOString().replace(".000Z", "Z");
}

/** Danish date, hour and minute for an instant. */
export function dkTid(iso: string): DkTid {
  const n = dkNu(new Date(iso));
  return { dato: n.date, time: n.hour, minut: n.minute };
}

function fraTimeDk(timeDk: unknown): DkTid | null {
  if (typeof timeDk !== "string") return null;
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(timeDk);
  return m ? { dato: m[1], time: Number(m[2]), minut: Number(m[3]) } : null;
}

/**
 * Parse a DayAheadPrices response for one price area. Rows without a valid
 * TimeUTC or price are skipped; a body without `records` throws, so the
 * caller can fall back to the last good prices. The resolution (15 or 60
 * minutes) is read from the data, not assumed.
 */
export function parseDayAheadIntervaller(json: unknown, area: PriceArea): Interval[] {
  const records = (json as { records?: unknown })?.records;
  if (!Array.isArray(records)) throw new Error("DayAheadPrices: missing records");
  const byStart = new Map<string, { dk: DkTid; spot: number }>();
  for (const r of records as Record<string, unknown>[]) {
    if (r?.PriceArea !== area || typeof r.TimeUTC !== "string") continue;
    const price = r.DayAheadPriceDKK;
    if (typeof price !== "number" || !Number.isFinite(price)) continue;
    const start = normaliserUtc(r.TimeUTC);
    if (!start || byStart.has(start)) continue;
    byStart.set(start, { dk: fraTimeDk(r.TimeDK) ?? dkTid(start), spot: price / 1000 });
  }
  const starts = [...byStart.keys()].sort();
  let oploesning = 60;
  for (let i = 1; i < starts.length; i++) {
    const diff = (Date.parse(starts[i]) - Date.parse(starts[i - 1])) / 60_000;
    if (diff > 0 && diff < oploesning) oploesning = diff;
  }
  return starts.map((startUtc) => {
    const { dk, spot } = byStart.get(startUtc)!;
    return { ...dk, startUtc, slutUtc: plusMinutter(startUtc, oploesning), spot };
  });
}

/** Length of one interval in minutes (15 for quarter-hour data). */
export function oploesningMinutter(intervaller: Interval[]): number {
  if (intervaller.length === 0) return 60;
  return (Date.parse(intervaller[0].slutUtc) - Date.parse(intervaller[0].startUtc)) / 60_000;
}

/**
 * Average quarter-hours into hours. Grouped by UTC hour, so the repeated
 * 02:00 on the autumn DST day stays two separate hours.
 */
export function tilTimer(intervaller: Interval[]): Interval[] {
  const grupper = new Map<string, Interval[]>();
  for (const iv of intervaller) {
    const key = iv.startUtc.slice(0, 13);
    const g = grupper.get(key) ?? [];
    g.push(iv);
    grupper.set(key, g);
  }
  return [...grupper.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, g]) => {
      const startUtc = `${key}:00:00Z`;
      return {
        dato: g[0].dato,
        time: g[0].time,
        minut: 0,
        startUtc,
        slutUtc: plusMinutter(startUtc, 60),
        spot: g.reduce((s, x) => s + x.spot, 0) / g.length,
      };
    });
}

/** Intervals that start on a given Danish date. */
export function forDato<T extends DkTid>(intervaller: T[], dato: string): T[] {
  return intervaller.filter((iv) => iv.dato === dato);
}

// ─── Prices ───────────────────────────────────────────────────────────────

export type PrisValg = {
  /** false = the bare spot price excl. VAT. */
  medAfgifter: boolean;
  /** Include the net company's tariff (only with taxes). */
  medNettarif: boolean;
};

/** Everything except the spot price that goes into the consumer price on one date. */
export type AfgiftsGrundlag = {
  dato: string;
  elafgift: number;
  transmission: number;
  system: number;
  /** Net tariff per Danish hour (index 0 = 00-01), kr/kWh excl. VAT. */
  nettarif: number[];
  netselskab: string;
  /** "live" = DatahubPricelist; "standard" = the typical C customer in the rate file. */
  tarifKilde: "live" | "standard";
  moms: number;
};

export type Pris = {
  spot: number;
  nettarif: number;
  energinet: number;
  elafgift: number;
  moms: number;
  total: number;
};

/**
 * Consumer price for one interval. With taxes:
 * (spot + net tariff + Energinet's tariffs + elafgift) × (1 + VAT).
 * Without: the spot price alone, excl. VAT.
 */
export function beregnPris(spot: number, time: number, g: AfgiftsGrundlag, valg: PrisValg): Pris {
  if (!valg.medAfgifter) return { spot, nettarif: 0, energinet: 0, elafgift: 0, moms: 0, total: spot };
  const nettarif = valg.medNettarif ? (g.nettarif[time] ?? g.nettarif[0] ?? 0) : 0;
  const energinet = g.transmission + g.system;
  const exMoms = spot + nettarif + energinet + g.elafgift;
  const moms = exMoms * g.moms;
  return { spot, nettarif, energinet, elafgift: g.elafgift, moms, total: exMoms + moms };
}

export type PrisInterval = Interval & { pris: Pris };

/** Price every interval with the rates for its own date (tariffs change on 1/1 and 1/10). */
export function prisAlle(
  intervaller: Interval[],
  grundlag: (dato: string) => AfgiftsGrundlag,
  valg: PrisValg,
): PrisInterval[] {
  return intervaller.map((iv) => ({ ...iv, pris: beregnPris(iv.spot, iv.time, grundlag(iv.dato), valg) }));
}

// ─── Now, levels and summaries ────────────────────────────────────────────

/** The interval running at `nuUtc`, if any. */
export function aktuelt<T extends Interval>(intervaller: T[], nuUtc: string): T | null {
  const t = Date.parse(nuUtc);
  return intervaller.find((iv) => Date.parse(iv.startUtc) <= t && t < Date.parse(iv.slutUtc)) ?? null;
}

export type Niveau = "billig" | "middel" | "dyr";

/** Where a price sits within a day: lowest third, middle or highest third. */
export function prisNiveau(pris: number, dagensPriser: number[]): Niveau {
  if (dagensPriser.length === 0) return "middel";
  const s = [...dagensPriser].sort((a, b) => a - b);
  const q = (p: number) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  if (pris <= q(1 / 3) && pris < q(2 / 3)) return "billig";
  if (pris >= q(2 / 3) && pris > q(1 / 3)) return "dyr";
  return "middel";
}

export type DagsOversigt = { min: PrisInterval; max: PrisInterval; gennemsnit: number };

/** Cheapest, dearest and time-weighted average for a set of intervals. */
export function dagsOversigt(intervaller: PrisInterval[]): DagsOversigt | null {
  if (intervaller.length === 0) return null;
  let min = intervaller[0];
  let max = intervaller[0];
  let sum = 0;
  let minutter = 0;
  for (const iv of intervaller) {
    if (iv.pris.total < min.pris.total) min = iv;
    if (iv.pris.total > max.pris.total) max = iv;
    const m = (Date.parse(iv.slutUtc) - Date.parse(iv.startUtc)) / 60_000;
    sum += iv.pris.total * m;
    minutter += m;
  }
  return { min, max, gennemsnit: sum / minutter };
}

// ─── Cheapest contiguous window ───────────────────────────────────────────

export type Vindue = {
  startUtc: string;
  slutUtc: string;
  start: DkTid;
  slut: DkTid;
  /** Time-weighted average total price in the window. */
  gennemsnit: number;
  /** True if the window starts in the interval running now. */
  starterNu: boolean;
};

/**
 * The cheapest run of `varighedMin` minutes made of back-to-back intervals
 * that have not ended yet at `fraUtc`. Windows may cross midnight into
 * tomorrow. A gap in the data breaks a run. Ties go to the earliest start.
 */
export function billigsteVindue(intervaller: PrisInterval[], varighedMin: number, fraUtc: string): Vindue | null {
  if (varighedMin <= 0) return null;
  const fra = Date.parse(fraUtc);
  const kandidater = intervaller
    .filter((iv) => Date.parse(iv.slutUtc) > fra)
    .sort((a, b) => a.startUtc.localeCompare(b.startUtc));
  let bedst: { i: number; j: number; gns: number } | null = null;
  for (let i = 0; i < kandidater.length; i++) {
    let minutter = 0;
    let sum = 0;
    for (let j = i; j < kandidater.length; j++) {
      if (j > i && kandidater[j].startUtc !== kandidater[j - 1].slutUtc) break;
      const m = (Date.parse(kandidater[j].slutUtc) - Date.parse(kandidater[j].startUtc)) / 60_000;
      minutter += m;
      sum += kandidater[j].pris.total * m;
      if (minutter >= varighedMin) {
        if (minutter === varighedMin) {
          const gns = sum / minutter;
          if (!bedst || gns < bedst.gns - 1e-12) bedst = { i, j, gns };
        }
        break;
      }
    }
  }
  if (!bedst) return null;
  const first = kandidater[bedst.i];
  const last = kandidater[bedst.j];
  return {
    startUtc: first.startUtc,
    slutUtc: last.slutUtc,
    start: { dato: first.dato, time: first.time, minut: first.minut },
    slut: dkTid(last.slutUtc),
    gennemsnit: bedst.gns,
    starterNu: Date.parse(first.startUtc) <= fra,
  };
}

// ─── Tomorrow's prices and caching ────────────────────────────────────────

export type MorgendagStatus = "klar" | "venter" | "forsinket";

/** Tomorrow's prices are published around 13:00. Before that we say so; after it they are late. */
export function morgendagStatus(harMorgendag: boolean, nu: { hour: number }): MorgendagStatus {
  if (harMorgendag) return "klar";
  return nu.hour < ELPRIS_SATSER.offentliggoerelseTime ? "venter" : "forsinket";
}

/**
 * Cache key bucket. Prices are cached ~15 minutes, but around publication
 * (12:45-15:00) the key changes every 5 minutes so tomorrow's prices show up
 * quickly, and the afternoon gets a fresh key so it never serves a morning
 * entry without tomorrow.
 */
export function cacheSpand(nu: { date: string; hour: number; minute: number }): string {
  const min = nu.hour * 60 + nu.minute;
  const fra = (ELPRIS_SATSER.offentliggoerelseTime - 1) * 60 + 45;
  const til = (ELPRIS_SATSER.offentliggoerelseTime + 2) * 60;
  if (min < fra) return `${nu.date}-formiddag`;
  if (min >= til) return `${nu.date}-eftermiddag`;
  return `${nu.date}-${String(nu.hour).padStart(2, "0")}${String(Math.floor(nu.minute / 5) * 5).padStart(2, "0")}`;
}

// ─── Formatting ───────────────────────────────────────────────────────────

export const krKwh = (n: number) =>
  n.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const klokken = (t: { time: number; minut: number }) =>
  `${String(t.time).padStart(2, "0")}:${String(t.minut).padStart(2, "0")}`;

/** "i dag", "i morgen" or "i går" relative to `idag`, else the date. */
export function dagOrd(dato: string, idag: string): string {
  const d = (Date.parse(`${dato}T12:00:00Z`) - Date.parse(`${idag}T12:00:00Z`)) / 86_400_000;
  if (d === 0) return "i dag";
  if (d === 1) return "i morgen";
  if (d === -1) return "i går";
  return new Intl.DateTimeFormat("da-DK", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${dato}T12:00:00Z`),
  );
}

/** "i morgen kl. 02:00-05:00", "fra nu til kl. 15:00" or "i dag kl. 23:00 til i morgen kl. 01:00". */
export function vindueTekst(v: Vindue, idag: string): string {
  const slut = klokken(v.slut);
  // A window ending at 00:00 belongs to the day it started.
  const endsAtMidnight = v.slut.time === 0 && v.slut.minut === 0;
  const sammeDag = v.slut.dato === v.start.dato || endsAtMidnight;
  if (v.starterNu) return sammeDag ? `fra nu til kl. ${slut}` : `fra nu til ${dagOrd(v.slut.dato, idag)} kl. ${slut}`;
  const start = `${dagOrd(v.start.dato, idag)} kl. ${klokken(v.start)}`;
  if (v.slut.dato === v.start.dato || endsAtMidnight) return `${start}-${slut}`;
  return `${start} til ${dagOrd(v.slut.dato, idag)} kl. ${slut}`;
}
