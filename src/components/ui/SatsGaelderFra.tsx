import { satsStarterSenere, type Ydelse } from "@/lib/satser";

const MAANEDER = [
  "januar",
  "februar",
  "marts",
  "april",
  "maj",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "december",
];

export interface SatsGaelderFraProps {
  /** Benefit whose effective date applies (see `Ydelse` in `@/lib/satser`). */
  ydelse: Ydelse;
  /** Rate year the calculation uses. */
  aar: number;
}

/**
 * Says when the selected year's rates take effect, while that date is still
 * ahead (e.g. barselsdagpenge 2027 from Monday 4 January 2027).
 */
export function SatsGaelderFra({ ydelse, aar }: SatsGaelderFraProps) {
  const start = satsStarterSenere(ydelse, aar);
  if (!start) return null;
  return (
    <p className="mb-4 text-sm text-gray-600 dark:text-gray-300" data-testid="sats-gaelder-fra">
      Satserne for {aar} gælder fra {start.dag}. {MAANEDER[start.maaned - 1]} {start.aar}.
    </p>
  );
}
