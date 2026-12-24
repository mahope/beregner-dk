/**
 * The Umami event taxonomy for the Danish site (docs/analytics.md).
 *
 * Every event and every property is declared here with a kind. `cleanEventData`
 * drops whatever does not fit: unknown events, unknown properties and any
 * value of the wrong kind. That is the guarantee that no raw number a visitor
 * typed and no free text ever reaches Umami: numbers only pass as small counts
 * we produce ourselves or as interval strings from the bucket helpers below.
 *
 * Kinds are one letter to keep the browser bundle small:
 * - `i` id: short identifier from our own code (calculator, partner, field).
 *   Never number-like, never 5+ digits in a row, never an e-mail.
 * - `p` path: without query or hash; digit runs of 5+ masked as "_".
 * - `h` host: a host name with at least one letter and no 5+ digit run.
 * - `b` bucket: an interval string from a bucket helper ("300000-399999", "2000000+"),
 *   low end below the high end.
 * - `c` count: an integer we produce ourselves, 0..20; larger becomes "20+".
 * - `l` list: comma separated ids, each with at least one letter.
 * - an array: one of the listed values.
 *
 * Every event may also carry `side` (the page path, kind `p`).
 */
type Kind = "i" | "p" | "h" | "b" | "c" | "l" | readonly (string | number)[];

export const EVENT_SCHEMA = {
  // Existing names (kept so older Umami reports still work).
  beregning_udført: { calculator: "i", felter: "c", felt_liste: "l", tid_s: "b", loen_spand: "b", alder_spand: "b" },
  resultat_kopieret: { calculator: "i" },
  del_klikket: { calculator: "i", platform: ["open", "link", "qr", "twitter", "facebook", "email"] },
  ad_clicked: { calculator: "i", destination: "h", partner: "i", placering: "i" },
  bbr_opslag: { calculator: "i", result: ["fundet", "ikke_fundet", "uden_areal", "utilgaengelig"] },
  scroll_depth: { page: "i", depth: [25, 50, 75, 100] },
  "404": { path: "p" },
  // New in the Umami-only setup.
  beregning_opsummering: { genberegninger: "c" },
  foerste_interaktion: { felt: "i", tid_s: "b" },
  felt_fejl: { felt: "i" },
  nulstil: {},
  naeste_beregning: { fra: "p", til: "p" },
  intern_link: { fra: "p", til: "p", zone: "i" },
  udgaaende_link: { domaene: "h", zone: "i" },
  fold_ud: { afsnit: "i" },
  sticky_resultat: {},
  tema_skiftet: { tema: ["light", "dark", "system"] },
  mobilmenu_aabnet: {},
  annoncer_skjult: { kilde: ["menu", "sidefod", "annonceplads"] },
  annoncer_vist: { kilde: ["menu", "sidefod", "annonceplads"] },
  soegning: { soeg: "i", match: ["ja", "nej"], resultater: "c", laengde: "c" },
  soegeresultat_valgt: { til: "p", position: "c" },
  embed_visning: { vaert: "h" },
  print: {},
} as const satisfies Record<string, Record<string, Kind>>;

export type AnalyticsEvent = keyof typeof EVENT_SCHEMA;
export type EventData = Record<string, string | number | boolean | undefined>;

/** Looks like a number (also "523.417", "12,5", "4 000"): never an id. */
const NUMERIC = /^[\d\s.,:+-]*\d[\d\s.,:+-]*$/;
const ID = /^[\wæøå-]{1,40}$/i;
const LETTER = /[a-zæøå]/i;
/** Five or more digits in a row: a typed amount (or CPR, phone) inside an id. */
const RAW_DIGITS = /\d{5,}/;

function cleanValue(kind: Kind, v: unknown): string | number | undefined {
  if (typeof kind !== "string") return kind.includes(v as never) ? (v as string | number) : undefined;
  if (kind === "c") return v === "20+" || (Number.isInteger(v) && (v as number) >= 0) ? ((v as number) > 20 ? "20+" : (v as number)) : undefined;
  if (typeof v !== "string") return undefined;
  if (kind === "b") {
    const m = /^(\d+)(?:-(\d+)|\+)$/.exec(v);
    return m && (m[2] === undefined || Number(m[1]) < Number(m[2])) ? v : undefined;
  }
  if (kind === "p") return cleanPath(v);
  if (kind === "h") return /^[a-z0-9.-]{1,100}$/i.test(v) && LETTER.test(v) && !RAW_DIGITS.test(v) ? v.toLowerCase() : undefined;
  if (kind === "l") return v.length <= 200 && v.split(",").every((i) => ID.test(i) && LETTER.test(i) && !RAW_DIGITS.test(i)) ? v : undefined;
  const id = v.trim().slice(0, 80);
  return id && !NUMERIC.test(id) && !RAW_DIGITS.test(id) && !id.includes("@") ? id : undefined;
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
export function cleanEventData(event: string, data?: Record<string, unknown>): Record<string, string | number> | null {
  const schema: Record<string, Kind> | undefined = (EVENT_SCHEMA as Record<string, Record<string, Kind>>)[event];
  if (!schema) return null;
  const out: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(data ?? {})) {
    const kind = key === "side" ? "p" : Object.hasOwn(schema, key) ? schema[key] : undefined;
    const clean = kind && cleanValue(kind, value);
    if (clean !== undefined && clean !== "") out[key] = clean;
  }
  return out;
}

/** True when the payload would pass `cleanEventData` unchanged. */
export function isCleanEvent(event: string, data: Record<string, unknown> = {}): boolean {
  const clean = cleanEventData(event, data);
  return clean !== null && Object.keys(data).every((k) => clean[k] === data[k]);
}

