/**
 * Løn i fleksjob: arbejdsgiverens løn for de præsterede timer plus
 * kommunens fleksløntilskud.
 *
 * Lov om en aktiv beskæftigelsesindsats § 123 og Vejledning om fleksløntilskud
 * (VEJ nr. 9258 af 24/4-2024, afsnit 2.2.1):
 *
 * 1. Tilskuddet regnes fra 98 % af den højeste dagpengesats (`maksTilskudMaaned`).
 * 2. Det nedsættes med 30 % af lønnen inkl. pensionsbidrag op til
 *    lønindtægtsgrænsen og 55 % af lønnen over grænsen. Vejledningens eksempel
 *    afrunder hver del til hele kroner.
 * 3. Tilskud og løn kan tilsammen højst udgøre fuldtidslønnen i stillingen
 *    (lønloftet).
 * 4. Af tilskuddet trækkes et forhøjet ATP-bidrag på 5 %, højst 500 kr.
 * 5. Månedsindkomsten er tilskuddet efter ATP plus lønnen uden pension.
 */
import type { FleksjobSatser } from "./satser";

export interface FleksjobInput {
  /** Månedsløn fra arbejdsgiveren uden pensionsbidrag. */
  loen: number;
  /** Samlet pensionsbidrag (arbejdsgiver og egen andel) i procent af lønnen, fx 12. */
  pensionPct?: number;
  /** Fuldtidsløn i stillingen pr. måned inkl. pension (lønloftet). Udelades, hvis den ikke kendes. */
  fuldtidsloen?: number | null;
  satser: Pick<
    FleksjobSatser,
    "maksTilskudMaaned" | "loenindtaegtsGraense" | "nedsaettelseLav" | "nedsaettelseHoej" | "atpPct" | "atpMaks"
  >;
}

export interface FleksjobResultat {
  loenInklPension: number;
  pension: number;
  maksTilskud: number;
  fradragLav: number;
  fradragHoej: number;
  /** Tilskuddet efter fradrag for løn, før lønloft og ATP. */
  tilskudFoerLoft: number;
  /** Nedsættelse, fordi løn og tilskud ville overstige fuldtidslønnen. */
  loftNedsaettelse: number;
  tilskud: number;
  atp: number;
  tilskudEfterAtp: number;
  /** Løn uden pension plus tilskud efter ATP: samlet månedsindkomst før skat. */
  samletIndkomst: number;
}

export function beregnFleksjob(input: FleksjobInput): FleksjobResultat | null {
  const { loen, satser } = input;
  if (!Number.isFinite(loen) || loen < 0) return null;
  const pensionPct = Math.max(0, input.pensionPct ?? 0);
  const pension = Math.round((loen * pensionPct) / 100);
  const loenInklPension = loen + pension;

  const graense = satser.loenindtaegtsGraense;
  const fradragLav = Math.round(Math.min(loenInklPension, graense) * satser.nedsaettelseLav);
  const fradragHoej = Math.round(Math.max(0, loenInklPension - graense) * satser.nedsaettelseHoej);
  const maksTilskud = satser.maksTilskudMaaned;
  const tilskudFoerLoft = Math.max(0, maksTilskud - fradragLav - fradragHoej);

  const loft = input.fuldtidsloen ?? null;
  const loftNedsaettelse =
    loft !== null && Number.isFinite(loft) && loft > 0
      ? Math.min(tilskudFoerLoft, Math.max(0, tilskudFoerLoft + loenInklPension - loft))
      : 0;
  const tilskud = tilskudFoerLoft - loftNedsaettelse;
  const atp = Math.min(satser.atpMaks, Math.round(tilskud * satser.atpPct));
  const tilskudEfterAtp = tilskud - atp;

  return {
    loenInklPension,
    pension,
    maksTilskud,
    fradragLav,
    fradragHoej,
    tilskudFoerLoft,
    loftNedsaettelse,
    tilskud,
    atp,
    tilskudEfterAtp,
    samletIndkomst: tilskudEfterAtp + loen,
  };
}

/** Løn inkl. pension, hvor tilskuddet er brugt op (0 kr.). */
export function fleksTilskudBortfaldVed(satser: FleksjobInput["satser"]): number {
  const lav = satser.loenindtaegtsGraense * satser.nedsaettelseLav;
  if (lav >= satser.maksTilskudMaaned) return satser.maksTilskudMaaned / satser.nedsaettelseLav;
  return satser.loenindtaegtsGraense + (satser.maksTilskudMaaned - lav) / satser.nedsaettelseHoej;
}

/** Månedsløn ud fra timeløn og timer om ugen (52 uger ÷ 12 måneder). */
export function maanedsloenFraTimer(timeloen: number, timerPrUge: number): number {
  return Math.round((timeloen * timerPrUge * 52) / 12);
}
