/**
 * Rough, clearly "vejledende" net-income estimate for one month.
 *
 * The month is annualised (x12) so personfradrag, beskæftigelsesfradrag and
 * the mellem-/topskat thresholds apply at a realistic level. It uses the
 * site-wide 2026 rates from satser-2026.ts and the average municipal tax.
 *
 * - Salary (also salary paid by the employer during leave) carries AM-bidrag
 *   and earns beskæftigelsesfradrag.
 * - Public benefits (barselsdagpenge, a-dagpenge, SU) carry no AM-bidrag and
 *   earn no beskæftigelsesfradrag, but are taxed as personal income.
 *
 * The tax itself comes from the shared engine in skattefordeling.ts.
 */

import { SATSER_2026 } from "../satser-2026";
import { beregnSkat } from "../skattefordeling";

export interface NettoInput {
  /** Salary for the month (AM-bidrag applies). */
  loen: number;
  /** Public benefits for the month (no AM-bidrag). */
  ydelse: number;
  /** Municipal tax rate as a decimal; defaults to the 2026 average. */
  kommuneskat?: number;
  /** Include the average church tax for members of the folkekirke. */
  kirkeskat?: boolean;
}

export interface NettoResult {
  brutto: number;
  amBidrag: number;
  skat: number;
  netto: number;
}


export function estimerNettoMaaned(input: NettoInput): NettoResult {
  const loen = Math.max(0, input.loen || 0);
  const ydelse = Math.max(0, input.ydelse || 0);
  const brutto = loen + ydelse;
  const skat = beregnSkat({
    bruttoloen: loen * 12,
    ydelser: ydelse * 12,
    kommuneskat: input.kommuneskat ?? SATSER_2026.kommuneskatSnit,
    kirkeskat: input.kirkeskat ? SATSER_2026.kirkeskatSnitMedlemmer : 0,
  });
  if (!skat) return { brutto, amBidrag: 0, skat: 0, netto: brutto };

  const amMaaned = skat.amBidrag / 12;
  const skatMaaned = (skat.samletSkat - skat.amBidrag) / 12;
  return {
    brutto,
    amBidrag: amMaaned,
    skat: skatMaaned,
    netto: Math.max(0, brutto - amMaaned - skatMaaned),
  };
}
