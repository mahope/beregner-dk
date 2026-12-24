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

export async function getElprisIDag(idag: string): Promise<ElprisIDagResultat> {
  return hent(idag);
}
