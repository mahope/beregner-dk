// Server-side rate fetching for the Danish currency pages. Order of trust:
// Danmarks Nationalbank (official), then ECB via frankfurter.dev, then the
// static `VEJLEDENDE_KURSER`. A failing source never leaves the page empty.
//
// Caching: every fetch carries `next.revalidate`, so the Next data cache
// serves the same response to all visitors and refreshes it in the
// background. Nationalbanken publishes once per banking day around 16.

import { hentNationalbankKurser } from "./nationalbanken";
import {
  datoMinusDage,
  parseFrankfurterSerie,
  VEJLEDENDE_KURSER,
  type KursData,
  type KursPunkt,
  type Kurser,
} from "./valuta";

const TIMEOUT_MS = 3000;
export const KURS_REVALIDATE_S = 3600;
const FRANKFURTER = "https://api.frankfurter.dev/v1";
const HEADERS = { Accept: "application/json", "User-Agent": "MinBeregner.dk/1.0 (+https://minberegner.dk/valuta)" };

/** frankfurter `latest?base=EUR` → DKK per unit. Exported for tests. */
export function parseFrankfurterLatest(json: unknown): KursData | null {
  if (!json || typeof json !== "object") return null;
  const data = json as { base?: unknown; date?: unknown; rates?: unknown };
  if (data.base !== "EUR" || typeof data.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return null;
  if (!data.rates || typeof data.rates !== "object") return null;
  const rates = data.rates as Record<string, unknown>;
  const dkkPrEur = rates.DKK;
  if (typeof dkkPrEur !== "number" || !(dkkPrEur > 0)) return null;
  const kurser: Kurser = { EUR: dkkPrEur };
  for (const [kode, v] of Object.entries(rates)) {
    if (kode === "DKK" || !/^[A-Z]{3}$/.test(kode)) continue;
    if (typeof v === "number" && v > 0) kurser[kode] = dkkPrEur / v;
  }
  return { dato: data.date, kurser, kilde: "ecb" };
}

async function hentEcbKurser(): Promise<KursData | null> {
  try {
    const res = await fetch(`${FRANKFURTER}/latest?base=EUR`, {
      headers: HEADERS,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: KURS_REVALIDATE_S },
    });
    if (!res.ok) return null;
    return parseFrankfurterLatest(await res.json());
  } catch {
    return null;
  }
}

/** Today's rates. Never throws and never returns nothing. */
export async function hentKurser(): Promise<KursData> {
  const nb = await hentNationalbankKurser();
  if (nb) return { dato: nb.dato, kurser: nb.kurser, kilde: "nationalbanken" };
  return (await hentEcbKurser()) ?? VEJLEDENDE_KURSER;
}

/**
 * The last ~30 days of `fra` → `til` from ECB (Nationalbanken has no free
 * history feed). The window ends at `slutDato`, the date of the current
 * rates, so the server never reads the clock. Null when unavailable.
 */
export async function hentKurshistorik(fra: string, til: string, slutDato: string, dage = 30): Promise<KursPunkt[] | null> {
  const start = datoMinusDage(slutDato, dage);
  if (!start) return null;
  const symbols = [fra, til].filter((k) => k !== "EUR").join(",");
  try {
    const res = await fetch(`${FRANKFURTER}/${start}..${slutDato}?base=EUR&symbols=${symbols}`, {
      headers: HEADERS,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: KURS_REVALIDATE_S },
    });
    if (!res.ok) return null;
    return parseFrankfurterSerie(await res.json(), fra, til);
  } catch {
    return null;
  }
}
