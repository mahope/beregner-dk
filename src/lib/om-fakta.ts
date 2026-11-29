/**
 * Facts for the Danish /om page, derived from the rate modules and the
 * calculator list so the page never states a number that the code does not
 * back up.
 *
 * A "source" is a distinct https URL stored as data (not in a comment) in one
 * of the Danish rate modules below. A verification date is an ISO date stored
 * under a key whose name contains "verifi" (`verifiedAt`, `sourcesVerifiedAt`,
 * `EFTERLOEN_ALDER_VERIFICERET` …).
 */
import * as aldersopsparing from "./aldersopsparing";
import * as barnetilskud from "./barnetilskud";
import * as boernebidrag from "./boernebidrag";
import * as borneungeydelse from "./borneungeydelse";
import { categories, getBeregnereByCategoryName } from "./categories";
import * as dagpengeSatser from "./dagpenge-satser";
import * as efterloen from "./efterloen";
import * as folkepension from "./folkepension";
import { getHomeCalculatorCount } from "./home-data";
import * as kommuner from "./kommuner";
import * as pensionsalder from "./pensionsalder";
import * as satser2026 from "./satser-2026";
import * as sygedagpenge from "./sygedagpenge";

/** The rate modules behind the tax, wage and benefit calculators. */
export const SATS_MODULER: Readonly<Record<string, unknown>> = {
  aldersopsparing,
  barnetilskud,
  boernebidrag,
  borneungeydelse,
  dagpengeSatser,
  efterloen,
  folkepension,
  kommuner,
  pensionsalder,
  satser2026,
  sygedagpenge,
};

export interface KildeOversigt {
  /** Distinct source URLs. */
  urls: string[];
  /** Registrable domains (no `www.`, `info.skat.dk` counts as `skat.dk`), most used first. */
  domaener: string[];
  /** All verification dates found, ISO, sorted ascending. */
  datoer: string[];
}

const URL_START = /^https:\/\/[^\s"'«»]+/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const VERIFY_KEY = /verifi/i;

function registrableDomain(url: string): string {
  const host = new URL(url).hostname.toLowerCase();
  return host.split(".").slice(-2).join(".");
}

/** Walks plain data (objects, arrays, strings) and collects source URLs and verification dates. */
export function samlKilder(data: unknown): KildeOversigt {
  const urls = new Set<string>();
  const datoer = new Set<string>();
  const seen = new Set<object>();

  const visit = (value: unknown, key: string) => {
    if (typeof value === "string") {
      const url = value.match(URL_START)?.[0];
      if (url) urls.add(url);
      if (VERIFY_KEY.test(key) && ISO_DATE.test(value)) datoer.add(value);
      return;
    }
    if (value === null || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
      for (const item of value) visit(item, key);
      return;
    }
    for (const [k, v] of Object.entries(value)) visit(v, k);
  };
  visit(data, "");

  const antalPrDomaene = new Map<string, number>();
  for (const url of urls) {
    const d = registrableDomain(url);
    antalPrDomaene.set(d, (antalPrDomaene.get(d) ?? 0) + 1);
  }
  const domaener = [...antalPrDomaene.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([d]) => d);

  return { urls: [...urls].sort(), domaener, datoer: [...datoer].sort() };
}

export interface KategoriIndgang {
  slug: string;
  name: string;
  antal: number;
}

/** The categories with the most Danish calculators, largest first. */
export function stoersteKategorier(limit: number): KategoriIndgang[] {
  return categories
    .map((c) => ({ slug: c.slug, name: c.name, antal: getBeregnereByCategoryName(c.name, "da").length }))
    .filter((c) => c.antal > 0)
    .sort((a, b) => b.antal - a.antal || a.name.localeCompare(b.name, "da"))
    .slice(0, limit);
}

export interface OmFakta {
  beregnere: number;
  kilder: number;
  domaener: string[];
  /** The oldest verification date, ISO. */
  foersteKontrol: string;
  /** The most recent verification date, ISO. */
  senestKontrolleret: string;
  kategorier: KategoriIndgang[];
}

export function getOmFakta(): OmFakta {
  const { urls, domaener, datoer } = samlKilder(SATS_MODULER);
  return {
    beregnere: getHomeCalculatorCount("da"),
    kilder: urls.length,
    domaener,
    foersteKontrol: datoer[0] ?? "",
    senestKontrolleret: datoer[datoer.length - 1] ?? "",
    kategorier: stoersteKategorier(5),
  };
}
