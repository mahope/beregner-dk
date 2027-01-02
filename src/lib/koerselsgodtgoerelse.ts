import { AKTIVT_AAR } from "./aktivt-aar";
import { KOERSEL_AAR, KOERSELSGODTGOERELSE, koerselSats, type KoerselAar } from "./satser-koerselsgodtgoerelse";

export type Koeretoej = "bil" | "cykel";

export interface KoerselInput {
  aar: KoerselAar;
  koeretoej: Koeretoej;
  /** Business km per trip (the whole trip, out and back if both are business driving). */
  kmPrTur: number;
  /** Trips per month. */
  turePrMaaned: number;
  /** Months with driving in the year (1-12). */
  maaneder: number;
  /** Km already paid at the high rate this year by the same employer. */
  alleredeKoert?: number;
}

export interface KoerselResultat {
  kmPrAar: number;
  kmHoej: number;
  kmLav: number;
  beloebHoej: number;
  beloebLav: number;
  prAar: number;
  /** Average per month over the months with driving. */
  prMaaned: number;
  /** Average per trip. */
  prTur: number;
  /** A trip paid fully at the high rate (bil) or the bicycle rate. */
  prTurHoejSats: number;
  /**
   * The month in which the 20.000 km limit is passed (1-based), 0 when
   * `alleredeKoert` had already passed it before the first month, or null.
   */
  graenseMaaned: number | null;
  sats: { hoej: number; lav: number | null };
}

/**
 * The year the page opens on: the site's active rate year when we have its
 * rates, otherwise the newest year we have. No clock involved.
 */
export function standardAar(aar: number = AKTIVT_AAR): KoerselAar {
  return (KOERSEL_AAR as readonly number[]).includes(aar)
    ? (aar as KoerselAar)
    : KOERSEL_AAR[KOERSEL_AAR.length - 1];
}

/** Godtgørelse for `km` km at the given year's car rates, given km already driven. */
export function bilGodtgoerelse(km: number, aar: KoerselAar, alleredeKoert = 0) {
  const s = koerselSats(aar);
  const tilbage = Math.max(0, KOERSELSGODTGOERELSE.kmGraense - Math.max(0, alleredeKoert));
  const kmHoej = Math.min(km, tilbage);
  const kmLav = Math.max(0, km - kmHoej);
  return { kmHoej, kmLav, beloebHoej: kmHoej * s.bilHoej, beloebLav: kmLav * s.bilLav };
}

const gyldig = (n: number) => Number.isFinite(n) && n >= 0;

export function beregnKoerselsgodtgoerelse(input: KoerselInput): KoerselResultat | null {
  const { aar, koeretoej, kmPrTur, turePrMaaned, maaneder } = input;
  const allerede = input.alleredeKoert ?? 0;
  if (!gyldig(kmPrTur) || !gyldig(turePrMaaned) || !gyldig(allerede)) return null;
  if (!Number.isFinite(maaneder) || maaneder < 1 || maaneder > 12) return null;
  if (kmPrTur === 0 || turePrMaaned === 0) return null;
  const s = koerselSats(aar);
  const kmPrMaaned = kmPrTur * turePrMaaned;
  const kmPrAar = kmPrMaaned * maaneder;
  const antalTure = turePrMaaned * maaneder;

  if (koeretoej === "cykel") {
    const prAar = kmPrAar * s.cykel;
    return {
      kmPrAar,
      kmHoej: kmPrAar,
      kmLav: 0,
      beloebHoej: prAar,
      beloebLav: 0,
      prAar,
      prMaaned: prAar / maaneder,
      prTur: prAar / antalTure,
      prTurHoejSats: kmPrTur * s.cykel,
      graenseMaaned: null,
      sats: { hoej: s.cykel, lav: null },
    };
  }

  const b = bilGodtgoerelse(kmPrAar, aar, allerede);
  const prAar = b.beloebHoej + b.beloebLav;
  const tilbage = Math.max(0, KOERSELSGODTGOERELSE.kmGraense - allerede);
  const graenseMaaned =
    b.kmLav === 0 ? null : tilbage === 0 ? 0 : Math.min(maaneder, Math.floor(tilbage / kmPrMaaned) + 1);
  return {
    kmPrAar,
    ...b,
    prAar,
    prMaaned: prAar / maaneder,
    prTur: prAar / antalTure,
    prTurHoejSats: kmPrTur * s.bilHoej,
    graenseMaaned,
    sats: { hoej: s.bilHoej, lav: s.bilLav },
  };
}

/** Example table for the page: yearly godtgørelse at a few typical yearly km. */
export function eksempelTabel(aar: KoerselAar, kmListe: number[] = [5000, 10000, 15000, 20000, 25000, 30000, 40000]) {
  return kmListe.map((km) => {
    const b = bilGodtgoerelse(km, aar);
    return { km, ...b, iAlt: b.beloebHoej + b.beloebLav };
  });
}
