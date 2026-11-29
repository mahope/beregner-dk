/**
 * Interval helpers for analytics (docs/analytics.md). A number a visitor typed
 * is only ever sent as one of these interval strings, never as it is.
 * Kept apart from the taxonomy so calculators can import them for a few bytes.
 */

/** Yearly salary is sent in intervals of this size (the policies quote it). */
export const LOEN_SPAND_KR = 100_000;

/** "100.000": the interval as the Danish policies print it. */
export const LOEN_SPAND_TEKST = LOEN_SPAND_KR.toLocaleString("da-DK");

/**
 * An amount in steps, e.g. bucketAmount(523417, 100000) -> "500000-599999".
 * Amounts at or above `cap` become "<cap>+". Negative and invalid -> undefined.
 */
export function bucketAmount(value: number, step: number, cap = step * 20): string | undefined {
  if (!(value >= 0) || !Number.isFinite(value)) return undefined;
  if (value >= cap) return `${cap}+`;
  const lo = Math.floor(value / step) * step;
  return `${lo}-${lo + step - 1}`;
}

/** Age in 10-year buckets: 34 -> "30-39", 95 -> "90+". */
export function bucketAge(age: number): string | undefined {
  return bucketAmount(age, 10, 90);
}

/** Seconds in coarse intervals: 0-4, 5-9, 10-29, 30-59, 60-119, 120-299, 300+. */
export function bucketSeconds(ms: number): string {
  const s = ms / 1000;
  let lo = 0;
  for (const edge of [5, 10, 30, 60, 120, 300]) {
    if (s < edge) return `${lo}-${edge - 1}`;
    lo = edge;
  }
  return `${lo}+`;
}
