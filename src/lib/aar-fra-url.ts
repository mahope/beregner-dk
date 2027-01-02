/** URL parameter that preselects a rate year, e.g. `/su?aar=2027` from a blog article. */
export const AAR_PARAMETER = "aar";

/**
 * The year in `search` (`?aar=2027`) when it is one of `valg`, otherwise
 * `undefined`. Anything else (a year without a rate file, text, a partial
 * number) is ignored, so a stale link falls back to the page's own default.
 */
export function aarFraSoegning(search: string, valg: readonly number[]): number | undefined {
  const raa = new URLSearchParams(search).get(AAR_PARAMETER);
  if (raa === null || !/^\d{4}$/.test(raa)) return undefined;
  const aar = Number(raa);
  return valg.includes(aar) ? aar : undefined;
}

/** `/su` + 2027 → `/su?aar=2027`. */
export function stiMedAar(sti: string, aar: number): string {
  return `${sti}?${AAR_PARAMETER}=${aar}`;
}

/**
 * `url` (path + query + hash) with the chosen year in `?aar=`. The page's own
 * default year has no parameter, so the plain address stays the shared one.
 */
export function urlMedValgtAar(url: URL, aar: number, standardAar: number): string {
  const ny = new URL(url);
  if (aar === standardAar) ny.searchParams.delete(AAR_PARAMETER);
  else ny.searchParams.set(AAR_PARAMETER, String(aar));
  return `${ny.pathname}${ny.search}${ny.hash}`;
}
