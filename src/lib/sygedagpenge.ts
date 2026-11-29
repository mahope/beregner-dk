import { SATSER_2026_DATA } from "./satser/2026";
import { satserFor } from "./satser";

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
  maxUgeSats: SATSER_2026_DATA.sygedagpenge.maxUgeSats, // højeste beløb pr. uge (2026)
  maxTimeSats: SATSER_2026_DATA.sygedagpenge.maxTimeSats, // højeste beløb pr. time (2026)
  arbejdsgiverperiodeDage: 30, // kalenderdage arbejdsgiveren betaler
  // Selvstændige uden frivillig forsikring: sygedagpenge fra kommunen først
  // efter 2 ugers sygdom (borger.dk, sourceSelvstaendig).
  selvstaendigEgenperiodeDage: 14,
  sourceSelvstaendig:
    "https://www.borger.dk/arbejde-dagpenge-ferie/Dagpenge-kontanthjaelp-og-sygedagpenge/sygedagpenge/Sygedagpenge-hvis-du-er-selvstaendig",
  normalArbejdstimer: 37,
  varighedUger: 22, // revurdering efter 22 uger inden for 9 måneder
} as const;

export type Ansaettelse = "loenmodtager" | "selvstaendig";

export interface SygedagpengePerioder {
  /** Første periode: arbejdsgiveren betaler (lønmodtager) eller egenperiode uden ydelse (selvstændig). */
  foersteDage: number;
  foersteBetales: boolean;
  /** Kalenderdage kommunen betaler. */
  kommuneDage: number;
  /** Længden af den første periode for ansættelsesformen. */
  foersteperiodeLaengde: number;
}

/**
 * Fordeler sygeperioden. Lønmodtagere får sygedagpenge fra arbejdsgiveren de
 * første 30 kalenderdage og derefter fra kommunen. Selvstændige uden forsikring
 * får intet de første 14 dage og derefter sygedagpenge fra kommunen.
 */
export function fordelSygeperiode(dage: number, ansaettelse: Ansaettelse): SygedagpengePerioder {
  const s = SYGEDAGPENGE_2026;
  const laengde = ansaettelse === "loenmodtager" ? s.arbejdsgiverperiodeDage : s.selvstaendigEgenperiodeDage;
  const d = Math.max(0, Number.isFinite(dage) ? dage : 0);
  return {
    foersteDage: Math.min(d, laengde),
    foersteBetales: ansaettelse === "loenmodtager",
    kommuneDage: Math.max(0, d - laengde),
    foersteperiodeLaengde: laengde,
  };
}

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
  /** Det loft, der gælder for netop dette input, pr. uge. */
  loft: number;
  erMaxSats: boolean;
}

/**
 * Ugesatsen for en månedsløn (brutto) og et ugentligt timetal.
 * `null` for tal, der ikke er positive.
 *
 * Lønmodtager: 100 % af timelønnen efter AM-bidrag gange timerne, højst
 * ugeloftet delt med 37 timer pr. time (sygedagpengeloven § 47 og § 50).
 *
 * Selvstændig: arbejdsfortjenesten ved virksomheden (overskuddet på
 * årsopgørelsen) omregnet til en uge, højst hele ugeloftet. Timetallet
 * nedsætter hverken grundlag eller loft (§ 52, stk. 1, og bekendtgørelse
 * 2025/768 §§ 23-24). Månedsbeløbet er derfor det gennemsnitlige overskud.
 */
export function beregnSygedagpengeUge(
  maanedsloen: number,
  timerPrUge: number,
  ansaettelse: Ansaettelse = "loenmodtager",
  aar = 2026
): SygedagpengeUge | null {
  if (!(maanedsloen > 0) || !(timerPrUge > 0) || !Number.isFinite(maanedsloen)) return null;
  const satser = satserFor(aar);
  const s = { ...SYGEDAGPENGE_2026, ...satser.sygedagpenge };
  const timeloen = maanedsloen / (timerPrUge * UGER_PR_MAANED);
  const timeloenEfterAm = timeloen * (1 - satser.skat.amBidrag);
  if (ansaettelse === "selvstaendig") {
    const beregnetUgeSats = maanedsloen / UGER_PR_MAANED;
    const loft = s.maxUgeSats;
    return {
      timeloen,
      timeloenEfterAm,
      beregnetUgeSats,
      ugeSats: Math.min(beregnetUgeSats, loft),
      loft,
      erMaxSats: beregnetUgeSats >= loft,
    };
  }
  const beregnetUgeSats = timeloenEfterAm * timerPrUge;
  // Timeloftet er ugeloftet delt med 37 timer (137,43 kr. er det afrundede tal).
  const loft = s.maxUgeSats * Math.min(1, timerPrUge / s.normalArbejdstimer);
  const ugeSats = Math.min(beregnetUgeSats, loft);
  return {
    timeloen,
    timeloenEfterAm,
    beregnetUgeSats,
    ugeSats,
    loft,
    erMaxSats: beregnetUgeSats >= loft,
  };
}
