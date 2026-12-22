import { satserFor } from "@/lib/satser";

export interface SatsAarNoteProps {
  /** The year the article's rates are for. */
  aar?: number;
}

/**
 * Notice at the top of a blog article whose rates are for one year. The
 * slugs keep their year (`-2026-`), so the article says plainly which year
 * it describes and that the calculators have the next year's rates.
 */
export function SatsAarNote({ aar = 2026 }: SatsAarNoteProps) {
  const naeste = satserFor(aar + 1).aar === aar + 1 ? aar + 1 : null;
  return (
    <p
      data-sats-aar={aar}
      className="not-prose my-4 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-950 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-100"
    >
      <strong>Satserne gælder for {aar}.</strong>
      {naeste && <> Beregnerne på sitet viser også satserne for {naeste}, hvor du kan vælge år.</>}
    </p>
  );
}
