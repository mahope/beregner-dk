/**
 * Skattefri kørselsgodtgørelse (statens takster, "kilometerpenge"), set by
 * Skatterådet per calendar year.
 *
 * Official table on skat.dk ("Satser for skattefri kørselsgodtgørelse",
 * columns 2027 and 2026), read 2026-11-28. Skattestyrelsen's press release of
 * 17-11-2026 announced the 2027 rates. The 2026 rates are also listed in
 * Skatteministeriet's overview of amounts in Ligningsloven (LL § 9 B).
 *
 * The 20.000 km limit is per employer per calendar year: the first 20.000 km
 * use the high rate, every km after that the low rate. The low rate equals
 * the kørselsfradrag rate for 25-120 km, but not the temporarily raised 2026
 * kørselsfradrag (3,17 kr.), which never applied to godtgørelse.
 */

export type KoerselAar = 2026 | 2027;

export interface KoerselsgodtgoerelseSats {
  /** Own car or motorcycle, the first 20.000 km per year (kr. per km). */
  bilHoej: number;
  /** Own car or motorcycle, every km over 20.000 per year (kr. per km). */
  bilLav: number;
  /** Own bicycle, knallert or EU-knallert, no km limit (kr. per km). */
  cykel: number;
}

export const KOERSELSGODTGOERELSE = {
  satser: {
    2026: { bilHoej: 3.94, bilLav: 2.28, cykel: 0.64 },
    2027: { bilHoej: 4.13, bilLav: 2.44, cykel: 0.65 },
  } satisfies Record<KoerselAar, KoerselsgodtgoerelseSats>,
  /** Km per employer per calendar year at the high rate. */
  kmGraense: 20000,
  /** Kørsel mellem hjem og arbejde counts as business driving on at most this many days in 12 months. */
  hjemArbejdeDage: 60,
  hjemArbejdeMaaneder: 12,
  /** skat.dk's table with both years. */
  source:
    "https://skat.dk/erhverv/ansatte-og-loen/koerselsgodtgoerelse/koerselsgodtgoerelse-skattepligtig-og-skattefri",
  sourcePress: "https://sktst.dk/nyheder-og-pressemeddelelser/skatteraadet-fastsaetter-satser-for-koersel-i-2027",
  sourceLaw: "https://skm.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven",
  pressDate: "2026-11-17",
  verifiedAt: "2026-11-28",
} as const;

export const KOERSEL_AAR: readonly KoerselAar[] = [2026, 2027];

export function koerselSats(aar: KoerselAar): KoerselsgodtgoerelseSats {
  return KOERSELSGODTGOERELSE.satser[aar];
}
