/**
 * Danish 2026 rates under their old names.
 *
 * The numbers live in `src/lib/satser/2026.ts` (one file per year, same
 * `DanskeSatser` type). These exports are thin aliases so existing callers
 * keep working. New code should call `satserFor(aar)` from `@/lib/satser`,
 * so a calculator can switch between 2026 and 2027.
 *
 * Rates are decimals (0.08 = 8 %); amounts are DKK per year unless noted;
 * bracket thresholds are measured AFTER AM-bidrag.
 */
import { SATSER_2026_DATA } from "./satser/2026";

/**
 * Skat, fradrag, aktie-, arve-, gave- og kørselssatser 2026. Kørselssatserne
 * deles med `/befordringsfradrag` og `/skattefradrag`.
 */
export const SATSER_2026 = SATSER_2026_DATA.skat;

/** Kilder for de felter, som skattemotoren (`skattefordeling.ts`) bruger. */
export const SATSER_2026_KILDER = SATSER_2026_DATA.skatKilder;

export const BARSEL_2026 = SATSER_2026_DATA.barsel;

export const SU_2026 = SATSER_2026_DATA.su;

export const BOLIGSTOETTE_2026 = SATSER_2026_DATA.boligstoette;

/**
 * Rentefradragets fradragsværdi.
 *
 * Renteudgifter er negativ kapitalindkomst. De sparer kommune- og kirkeskat,
 * og de første 50.000 kr. (100.000 kr. for ægtepar) giver desuden en
 * kompensation på 8 % (PSL § 11). `highRate` og `lowRate` er sitets
 * gennemsnitssatser.
 * TODO(usikker): 33,6 % og 25,6 % er afrundede gennemsnit uden en direkte
 * myndighedskilde. Med svmn.dk's gennemsnit bliver de 25,7 % og 33,7 %.
 */
export const RENTEFRADRAG_2026 = SATSER_2026_DATA.rentefradrag;

/**
 * Skattefradrag: beløbsloft og fradragsværdi. `haandvaerkerMax` gælder grønne
 * og energibesparende arbejder, `servicefradragMax` private serviceydelser.
 * `boligfradragSkattevaerdi` (26 %) er et vejledende gennemsnit, ikke en
 * myndighedssats.
 */
export const SKATTEFRADRAG_2026 = SATSER_2026_DATA.skattefradrag;

/**
 * Dagpenge 2026: de seks satser fra Beskæftigelsesministeriets "Satser for
 * 2026" plus G-dag, beskæftigelsestillæg, indkomstkrav og efterlønspræmie.
 * Deltidssatsen er 2/3 af fuldtid, dimittendsatserne 82 % og 71,5 % af
 * fuldtidsmax (bruges kun som konsistensvagt i `dagpenge.test.ts`).
 */
export const DAGPENGE_2026 = SATSER_2026_DATA.dagpenge;

export type Barsel2026 = typeof BARSEL_2026;
export type Su2026 = typeof SU_2026;
export type Satser2026 = typeof SATSER_2026;
export type Dagpenge2026 = typeof DAGPENGE_2026;
