import { SATSER_2026 } from "./satser-2026";

/**
 * Sygedagpenge 2026 for lønmodtagere og selvstændige.
 *
 * Sygedagpengene svarer til timefortjenesten EFTER arbejdsmarkedsbidrag gange
 * de sædvanlige timer, dog højst ugesatsen (og timesatsen). Der er ingen
 * 90 %-regel; den hører til a-kassens dagpenge.
 */
export const SYGEDAGPENGE_2026 = {
  source:
    "https://www.borger.dk/arbejde-dagpenge-ferie/Dagpenge-kontanthjaelp-og-sygedagpenge/sygedagpenge/Sygedagpenge-hvis-du-er-loenmodtager",
  sourceSatser: "https://bm.dk/satser/satser-for-2026",
  verifiedAt: "2026-11-28",
  maxUgeSats: 5085, // højeste sygedagpengebeløb pr. uge (2026)
  maxTimeSats: 137.43, // højeste beløb pr. time (2026)
  arbejdsgiverperiodeDage: 30, // kalenderdage arbejdsgiveren betaler
  normalArbejdstimer: 37,
  varighedUger: 22, // revurdering efter 22 uger inden for 9 måneder
} as const;

/** Gennemsnitligt antal uger pr. måned (52/12). */
export const UGER_PR_MAANED = 52 / 12;

export interface SygedagpengeUge {
  /** Timeløn før AM-bidrag. */
  timeloen: number;
  /** Timeløn efter AM-bidrag (beregningsgrundlaget). */
  timeloenEfterAm: number;
  /** Beregnet ugesats før loftet. */
  beregnetUgeSats: number;
  /** Udbetalt ugesats efter loftet. */
  ugeSats: number;
  erMaxSats: boolean;
}

/**
 * Ugesatsen for en månedsløn (brutto) og et ugentligt timetal.
 * `null` for tal, der ikke er positive.
 */
export function beregnSygedagpengeUge(
  maanedsloen: number,
  timerPrUge: number
): SygedagpengeUge | null {
  if (!(maanedsloen > 0) || !(timerPrUge > 0) || !Number.isFinite(maanedsloen)) return null;
  const s = SYGEDAGPENGE_2026;
  const timeloen = maanedsloen / (timerPrUge * UGER_PR_MAANED);
  const timeloenEfterAm = timeloen * (1 - SATSER_2026.amBidrag);
  const beregnetUgeSats = timeloenEfterAm * timerPrUge;
  // Timeloftet er ugeloftet delt med 37 timer (137,43 kr. er det afrundede tal).
  const loft = s.maxUgeSats * Math.min(1, timerPrUge / s.normalArbejdstimer);
  const ugeSats = Math.min(beregnetUgeSats, loft);
  return {
    timeloen,
    timeloenEfterAm,
    beregnetUgeSats,
    ugeSats,
    erMaxSats: beregnetUgeSats >= loft,
  };
}
