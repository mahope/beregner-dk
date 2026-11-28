import { foreloebigFelt } from "@/lib/satser";

export interface ForeloebigSatsProps {
  /** Rate year the calculation uses. */
  aar: number;
  /**
   * Dotted paths into `DanskeSatser` that this calculation shows, e.g.
   * `barsel.maxWeeklyRate`. The notice appears when any of them is
   * provisional in `aar`.
   */
  felter: readonly string[];
}

/**
 * Notice for a rate the ministry has not published yet. The year file then
 * repeats last year's value, and the user must be told so.
 */
export function ForeloebigSats({ aar, felter }: ForeloebigSatsProps) {
  const fund = felter.map((f) => foreloebigFelt(aar, f)).filter((f) => f !== undefined);
  if (fund.length === 0) return null;
  const grunde = [...new Set(fund.map((f) => f.grund))];
  return (
    <div
      role="note"
      data-foreloebig={fund.map((f) => f.sti).join(" ")}
      className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <p className="font-semibold">
        Foreløbig sats, opdateres når ministeriet offentliggør {aar}-satsen.
      </p>
      {grunde.map((g) => (
        <p key={g} className="mt-1">
          {g}
        </p>
      ))}
    </div>
  );
}
