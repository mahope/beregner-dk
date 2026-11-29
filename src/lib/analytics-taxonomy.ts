/**
 * The Umami event taxonomy for the Danish site (docs/analytics.md).
 *
 * Every event and every property is declared here with a kind. `cleanEventData`
 * drops whatever does not fit: unknown events, unknown properties and any
 * value of the wrong kind. That is the guarantee that no raw number a visitor
 * typed and no free text ever reaches Umami: numbers only pass as small counts
 * we produce ourselves or as interval strings from the bucket helpers below.
 */

/** Value kinds. */
type Kind =
  /** Short identifier from our own code, e.g. a calculator or partner name. */
  | "id"
  /** A path without query or hash. Long digit runs are masked. */
  | "path"
  /** A host name, nothing else. */
  | "host"
  /** An interval string from a bucket helper: "300000-399999" or "1000000+". */
  | "bucket"
  /** A count we produce ourselves (0..20); larger counts become "20+". */
  | "count"
  /** Comma separated field identifiers. */
  | "list"
  | readonly (string | number)[];

const SIDE = { side: "path" } as const;
const CALC = { calculator: "id", side: "path" } as const;

export const EVENT_SCHEMA = {
  // Existing names (kept so older Umami reports still work).
  beregning_udført: {
    ...CALC,
    interaktion: ["ja", "nej"],
    felter: "count",
    felt_liste: "list",
    tid_s: "bucket",
    loen_spand: "bucket",
    alder_spand: "bucket",
  },
  resultat_kopieret: CALC,
  del_klikket: { ...CALC, platform: ["open", "link", "qr", "twitter", "facebook", "email"] },
  ad_clicked: { ...CALC, destination: "host", partner: "id", placering: "id" },
  bbr_opslag: { ...CALC, result: ["fundet", "ikke_fundet", "uden_areal", "utilgaengelig"] },
  scroll_depth: { page: "id", ...SIDE, depth: [25, 50, 75, 100] },
  "404": { path: "path" },
  // New in the Umami-only setup.
  beregning_opsummering: { ...SIDE, genberegninger: "count" },
  foerste_interaktion: { ...SIDE, felt: "id", tid_s: "bucket" },
  felt_fejl: { ...SIDE, felt: "id" },
  nulstil: SIDE,
  naeste_beregning: { fra: "path", til: "path" },
  intern_link: { fra: "path", til: "path", zone: "id" },
  udgaaende_link: { ...SIDE, domaene: "host", zone: "id" },
  fold_ud: { ...SIDE, afsnit: "id" },
  sticky_resultat: SIDE,
  tema_skiftet: { ...SIDE, tema: ["light", "dark", "system"] },
  mobilmenu_aabnet: SIDE,
  soegning: { ...SIDE, soeg: "id", match: ["ja", "nej"], resultater: "count", laengde: "count" },
  soegeresultat_valgt: { ...SIDE, til: "path", position: "count" },
  embed_visning: { ...SIDE, vaert: "host" },
  print: SIDE,
} as const satisfies Record<string, Record<string, Kind>>;

export type AnalyticsEvent = keyof typeof EVENT_SCHEMA;
export type EventData = Record<string, string | number | boolean | undefined>;

const COUNT_CAP = 20;
const BUCKET = /^\d+-\d+$|^\d+\+$/;
/** Looks like a number (also "523.417", "12,5", "4 000"): never an id. */
const NUMERIC = /^[\d\s.,:+-]*\d[\d\s.,:+-]*$/;

function cleanValue(kind: Kind, value: unknown): string | number | undefined {
  if (Array.isArray(kind)) return kind.includes(value as never) ? (value as string | number) : undefined;
  if (kind === "count") {
    if (typeof value === "string") return value === `${COUNT_CAP}+` ? value : undefined;
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return undefined;
    return value > COUNT_CAP ? `${COUNT_CAP}+` : value;
  }
  if (typeof value !== "string") return undefined;
  if (kind === "bucket") return BUCKET.test(value) ? value : undefined;
  if (kind === "path") return cleanPath(value);
  // A host needs a letter: IP addresses and bare numbers are not sent.
  if (kind === "host") return /^[a-z0-9.-]{1,100}$/i.test(value) && /[a-z]/i.test(value) ? value.toLowerCase() : undefined;
  if (kind === "list") {
    // Every item an identifier with at least one letter, never a bare number.
    const items = value.split(",");
    return value.length <= 200 && items.every((i) => /^[\wæøå-]{1,40}$/i.test(i) && /[a-zæøå]/i.test(i)) ? value : undefined;
  }
  // id: short, no digits-only value, no e-mail.
  const v = value.trim().slice(0, 80);
  return v && !NUMERIC.test(v) && !v.includes("@") ? v : undefined;
}

/** Path only: no query, no hash, digit runs of 5+ masked as "_" (could be CPR or phone). */
export function cleanPath(value: string): string | undefined {
  const path = value.split(/[?#]/)[0].replace(/\d{5,}/g, "_").slice(0, 100);
  return path.startsWith("/") ? path : undefined;
}

/**
 * Keep only the declared properties with values of the declared kind.
 * Returns null for events outside the taxonomy.
 */
export function cleanEventData(event: string, data?: EventData | Record<string, unknown>): Record<string, string | number> | null {
  const schema = (EVENT_SCHEMA as Record<string, Record<string, Kind>>)[event];
  if (!schema) return null;
  const out: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(data ?? {})) {
    const kind = Object.hasOwn(schema, key) ? schema[key] : undefined;
    const clean = kind === undefined ? undefined : cleanValue(kind, value);
    if (clean !== undefined) out[key] = clean;
  }
  return out;
}

/** True when the payload would pass `cleanEventData` unchanged. */
export function isCleanEvent(event: string, data: Record<string, unknown> = {}): boolean {
  const clean = cleanEventData(event, data);
  return clean !== null && Object.keys(data).every((k) => clean[k] === data[k]);
}

/**
 * An amount in steps, e.g. bucketAmount(523417, 100000) -> "500000-599999".
 * Amounts at or above `cap` become "<cap>+". Negative and invalid -> undefined.
 */
export function bucketAmount(value: number, step: number, cap = step * 20): string | undefined {
  if (!Number.isFinite(value) || value < 0) return undefined;
  if (value >= cap) return `${cap}+`;
  const lo = Math.floor(value / step) * step;
  return `${lo}-${lo + step - 1}`;
}

/** Age in 10-year buckets: 34 -> "30-39", 95 -> "90+". */
export function bucketAge(age: number): string | undefined {
  return bucketAmount(age, 10, 90);
}

const SECOND_EDGES = [5, 10, 30, 60, 120, 300];

/** Seconds in coarse intervals: 0-4, 5-9, 10-29, 30-59, 60-119, 120-299, 300+. */
export function bucketSeconds(ms: number): string {
  const s = Math.max(0, ms) / 1000;
  let lo = 0;
  for (const edge of SECOND_EDGES) {
    if (s < edge) return `${lo}-${edge - 1}`;
    lo = edge;
  }
  return `${lo}+`;
}
