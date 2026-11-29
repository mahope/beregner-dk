/**
 * Skoleferier. Kun sommerferiens start står i loven (folkeskoleloven § 14 a,
 * den sidste lørdag i juni); resten fastsætter hver kommune. Ugerne her er de
 * typiske, og siderne skriver det ved hver ferie.
 *
 * Eget modul, fordi både `dage-til.ts` (tekster) og `kalender.ts` (datoer)
 * læser det, og `kalender.ts` importerer allerede `dage-til.ts`.
 */
export const SKOLEFERIE_SATS = {
  source: "https://www.retsinformation.dk/eli/lta/2025/1100",
  sourceLabel: "Folkeskoleloven (LBK nr. 1100 af 2025), § 14 a",
  verifiedAt: "2026-11-28",
  /** De fleste kommuner holder vinterferie i uge 7, nogle i uge 8. */
  vinterferieUge: 7,
  vinterferieAlternativUge: 8,
  efteraarsferieUge: 42,
} as const;
