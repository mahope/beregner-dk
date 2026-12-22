import { AKTIVT_AAR } from "./aktivt-aar";
import { satsDato } from "./satser";

/**
 * Year text for titles in the turn of the year. People still search for the
 * old year in December and early January ("su beregner 2026"), so until 15
 * January of `aar` the titles name both years: "2026 og 2027". After that it
 * is just the shown year. Like `AKTIVT_AAR` it is fixed at build time.
 *
 * Kept out of `aktivt-aar.ts` because many tests mock that module with only
 * `AKTIVT_AAR`.
 */
export function aarstalOvergang(
  dato: Date = satsDato(),
  aar: number = AKTIVT_AAR,
): string {
  return dato.getTime() < Date.UTC(aar, 0, 16) ? `${aar - 1} og ${aar}` : String(aar);
}

export const AARSTAL_OVERGANG: string = aarstalOvergang();
