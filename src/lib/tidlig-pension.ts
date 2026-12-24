/**
 * Tidlig pension ("Arne-pension"): hvor mange år før folkepensionsalderen du
 * kan gå, og hvad du får.
 *
 * Lov om social pension (LBK nr. 970 af 6/11-2026), ændret ved L 98 (vedtaget
 * 18/12-2026, i kraft 1/1-2027; borger.dk, "Tidlig pension for dig, der er
 * født i 1963, 1964 eller 1965", hentet 24/12-2026):
 *
 * - § 26 g: op til 3 år før folkepensionsalderen. Årgang 1963-1965 kan få op
 *   til 4 år (fra 64 år) med 41/42/43/44 års anciennitet, opgjort ved 61 år.
 * - § 26 h, stk. 1-2: ancienniteten tælles fra du fylder 16, til du er 6 år
 *   fra folkepensionsalderen (7 år for årgangene 1963-1965, 1967 og 1968).
 * - § 26 h, stk. 3-5: krav for 1, 2 og 3 år: 42/43/44 år (født 1/7-1955 til
 *   1962), 43/44/45 (1966-1968), 44/45/46 (1969-1970). For 1971 og senere
 *   følger kravet pensionsalderen (stk. 6); tallet her er derfor foreløbigt.
 * - § 26 r: du kan søge, når du er 6 år (7 år) eller mindre fra folkepensionsalderen.
 * - § 32 e: arbejdsindkomst over bundfradraget nedsætter med 64 %.
 * - § 32 h: 5 % af pensionsdepoter og 80 % af livsvarige pensioner regnes som
 *   en årlig ydelse; det, der ligger over bundfradraget, trækkes fra.
 * - § 48 a og VEJ om satsregulering: månedsbeløbet.
 *
 * Folkepensionsalderen kommer fra `pensionsalder.ts` (borger.dk's skema).
 */
import { addMonths, isIsoDate, parseIso, toIso } from "./barsel/dato";
import { beregnPensionsalder } from "./pensionsalder";
import type { TidligPensionSatser } from "./satser";

/** Årgange, hvor ancienniteten gøres op 7 år før folkepensionsalderen (§ 26 h, stk. 2). */
const SYV_AAR_FOER: ReadonlySet<number> = new Set([1963, 1964, 1965, 1967, 1968]);

/** Årgange med ret til op til fire år fra 2027. */
const FIRE_AAR: ReadonlySet<number> = new Set([1963, 1964, 1965]);

export interface AnciennitetsKrav {
  /** Krav i hele år for 1, 2 og 3 års tidlig pension (og 4 år for årgang 1963-1965). */
  krav: readonly number[];
  /** Alder, hvor ancienniteten gøres op og du kan søge. */
  opgoerelsesalder: number;
  /** Født 1971 eller senere: kravet følger en pensionsalder, der kan stige. */
  foreloebig: boolean;
}

/** `null` for årgange før 1/7-1955, som ordningen ikke dækker. */
export function anciennitetsKrav(foedselsdato: string): AnciennitetsKrav | null {
  if (!isIsoDate(foedselsdato) || foedselsdato < "1955-07-01") return null;
  const aar = Number(foedselsdato.slice(0, 4));
  const { alderHelAar } = beregnPensionsalder(lokalDato(foedselsdato));
  const opgoerelsesalder = alderHelAar - (SYV_AAR_FOER.has(aar) ? 7 : 6);
  if (FIRE_AAR.has(aar)) return { krav: [41, 42, 43, 44], opgoerelsesalder, foreloebig: false };
  let foerste: number;
  if (aar <= 1962) foerste = 42;
  else if (aar <= 1968) foerste = 43;
  else if (aar <= 1970) foerste = 44;
  else foerste = opgoerelsesalder - 16 - 3; // § 26 h, stk. 6: følger pensionsalderen.
  return { krav: [foerste, foerste + 1, foerste + 2], opgoerelsesalder, foreloebig: aar >= 1971 };
}

export interface TidligPensionInput {
  foedselsdato: string;
  /** Hele års anciennitet på arbejdsmarkedet ved opgørelsesalderen. */
  anciennitet: number;
  /** Forventet arbejdsindkomst om året inkl. AM-bidrag, mens du er på tidlig pension. */
  arbejdsindkomst?: number;
  /** Samlet pensionsdepot (rate, aldersopsparing, livrente med depot …). */
  pensionsdepot?: number;
  /** Livsvarige pensioner: beregnet årlig ydelse. */
  livsvarigYdelse?: number;
  satser: TidligPensionSatser;
}

export interface TidligPensionResultat {
  pensionsalderTekst: string;
  folkepensionFra: string;
  krav: AnciennitetsKrav;
  /** 0-3 år før folkepensionsalderen, op til 4 for årgang 1963-1965. */
  antalAar: number;
  /** Første udbetalingsmåned (ISO, den 1.), eller `null` uden ret. */
  tidligPensionFra: string | null;
  /** Dagen du kan søge (6 eller 7 år før folkepensionsalderen). */
  kanSoegeFra: string;
  /** Anciennitet der mangler til næste år, eller `null` når du har ret til alle årene. */
  manglerTilNaeste: number | null;
  fuldMaaned: number;
  nedsaettelseArbejde: number;
  nedsaettelsePension: number;
  udbetalingMaaned: number;
  /** Samlede udbetalinger før skat over hele perioden. */
  iAlt: number;
}

function lokalDato(iso: string): Date {
  const d = parseIso(iso);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function isoFraLokal(d: Date): string {
  return toIso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
}

const tal = (n: number | undefined) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0);

export function antalAarTidligPension(anciennitet: number, krav: AnciennitetsKrav["krav"]): number {
  const hele = Math.floor(tal(anciennitet));
  return krav.filter((k) => hele >= k).length;
}

export function beregnTidligPension(input: TidligPensionInput): TidligPensionResultat | null {
  const krav = anciennitetsKrav(input.foedselsdato);
  if (!krav) return null;
  const alder = beregnPensionsalder(lokalDato(input.foedselsdato));
  const folkepensionFra = isoFraLokal(alder.foerstePensionsdag);
  const antalAar = antalAarTidligPension(input.anciennitet, krav.krav);
  const hele = Math.floor(tal(input.anciennitet));
  const s = input.satser;

  const nedsaettelseArbejde = Math.round(
    (Math.max(0, tal(input.arbejdsindkomst) - s.bundfradragArbejde) * s.arbejdeNedsaettelsePct) / 12
  );
  const aarligPension = tal(input.pensionsdepot) * s.depotAfkastPct + tal(input.livsvarigYdelse) * s.livsvarigAndel;
  const nedsaettelsePension = Math.round(Math.max(0, aarligPension - s.bundfradragPensionsformue) / 12);
  const udbetalingMaaned =
    antalAar > 0 ? Math.max(0, s.maanedsbeloeb - nedsaettelseArbejde - nedsaettelsePension) : 0;

  return {
    pensionsalderTekst: alder.alderTekst,
    folkepensionFra,
    krav,
    antalAar,
    tidligPensionFra: antalAar > 0 ? addMonths(folkepensionFra, -12 * antalAar) : null,
    kanSoegeFra: addMonths(isoFraLokal(alder.alderFyldesDato), -12 * (alder.alderHelAar - krav.opgoerelsesalder)),
    manglerTilNaeste: antalAar >= krav.krav.length ? null : krav.krav[antalAar] - hele,
    fuldMaaned: s.maanedsbeloeb,
    nedsaettelseArbejde,
    nedsaettelsePension,
    udbetalingMaaned,
    iAlt: udbetalingMaaned * 12 * antalAar,
  };
}

/** Rækker til skemaet på siden: årgang, opgørelsesalder, pensionsalder og krav. */
export const TIDLIG_PENSION_AARGANGE: ReadonlyArray<{ foedt: string; eksempel: string }> = [
  { foedt: "1. juli 1955 til 1962", eksempel: "1960-06-15" },
  { foedt: "1963 til 1965", eksempel: "1964-06-15" },
  { foedt: "1966", eksempel: "1966-06-15" },
  { foedt: "1967 og 1968", eksempel: "1968-06-15" },
  { foedt: "1969 og 1970", eksempel: "1970-06-15" },
  { foedt: "1971 og senere (foreløbigt)", eksempel: "1975-06-15" },
];
