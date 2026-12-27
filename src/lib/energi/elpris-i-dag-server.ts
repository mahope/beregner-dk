/**
 * Cached server entry point for /elpris-i-dag. Prices are fetched on the
 * server only (never from the browser), cached ~15 minutes, and refreshed
 * every 5 minutes around the 13:00 publication of tomorrow's prices. If
 * Energi Data Service fails, the last good fetch in this process is shown.
 */
import { unstable_cache } from "next/cache";
import { dkNu } from "./elpriser";
import { cacheSpand } from "./elpris-i-dag";
import { type ElprisIDagResultat, hentElprisIDag, medSidsteGode } from "./elpris-i-dag-hent";
import { fetchJson } from "./server";

const hent = medSidsteGode((idag) => {
  const spand = cacheSpand(dkNu());
  return unstable_cache(() => hentElprisIDag(idag, fetchJson, new Date().toISOString()), ["elpris-i-dag-v1", idag, spand], {
    revalidate: 900,
    tags: ["energi-elpriser"],
  })();
});

/**
 * A page takes the shortest `revalidate` of the cached calls it makes. Without
 * prices this one replaces the page's own 300 seconds, so an empty page, for
 * example from a build where the source did not answer, is soon rebuilt.
 */
const kortLevetid = unstable_cache(async () => null, ["elpris-i-dag-tom"], { revalidate: 20 });

export async function getElprisIDag(idag: string): Promise<ElprisIDagResultat> {
  const resultat = await hent(idag);
  // Only a hint about the lifetime, so it must never take the page down.
  if (!resultat.data) await kortLevetid().catch(() => null);
  return resultat;
}
