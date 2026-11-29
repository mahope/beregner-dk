/**
 * Personlig tillægsprocent, ældrecheck and helbredstillæg for folkepensionister.
 *
 * The rates live in `src/lib/satser/<år>.ts` under `pensionstillaeg`; this
 * module only holds the rules borger.dk describes:
 *
 * - The personal supplement percentage is 100 while the income outside the
 *   pension stays under the deduction (`fradrag`), and drops one percentage
 *   point for every `kronerPrProcentpoint` above it. borger.dk's own examples
 *   round to the nearest point (34.400 / 1.282 = 26,8 gives 27), and so does
 *   Ældre Sagen's (14.900 / 635 = 23,5 gives 23).
 * - Your own work income counts above `arbejdsindkomstBundfradrag`; a
 *   partner's work income does not count at all.
 * - Ældrecheck is the full amount times the percentage, but only when the
 *   household's liquid wealth on 1 January does not exceed the wealth limit
 *   (pensionsloven: "ikke overstiger"; borger.dk words it "mindre end"), and
 *   amounts under 200 kr. are not paid. You must be granted folkepension by
 *   1 January.
 * - Helbredstillæg covers up to 85 % of your own expense, scaled by the same
 *   percentage, with the same kind of wealth limit.
 */
import type { PensionstillaegSatser } from "./satser/types";

export type Samliv = "enlig" | "samlevende";

export interface TillaegsprocentInput {
  samliv: Samliv;
  /** Your own yearly income outside the folkepension and work income, kr. (ATP, pensions, capital). */
  egenAndenIndkomst: number;
  /** Your own yearly work income (salary, fees), kr. */
  egenArbejdsindkomst?: number;
  /** Partner's yearly income outside work income and their own social pension, kr. */
  samleverAndenIndkomst?: number;
}

export interface TillaegsprocentResultat {
  /** 0-100. */
  procent: number;
  /** Income the percentage is computed from, kr. per year. */
  indkomstGrundlag: number;
  /** The part of your work income that counted, after the bundfradrag. */
  arbejdsindkomstMedtaget: number;
  /** Income above the deduction, kr. per year. */
  overFradrag: number;
  /** Percentage points taken off. */
  nedsatMed: number;
  fradrag: number;
  kronerPrProcentpoint: number;
  /** Income at which the percentage reaches 0. */
  nulVed: number;
}

export function belobEllerNul(value: number | undefined | null): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
}

/** The personal supplement percentage (personlig tillægsprocent). */
export function personligTillaegsprocent(
  input: TillaegsprocentInput,
  satser: PensionstillaegSatser,
): TillaegsprocentResultat {
  const regel = satser.tillaegsprocent[input.samliv];
  const arbejdsindkomstMedtaget = Math.max(
    0,
    belobEllerNul(input.egenArbejdsindkomst) - satser.tillaegsprocent.arbejdsindkomstBundfradrag,
  );
  const samlever = input.samliv === "samlevende" ? belobEllerNul(input.samleverAndenIndkomst) : 0;
  const indkomstGrundlag = belobEllerNul(input.egenAndenIndkomst) + arbejdsindkomstMedtaget + samlever;
  const overFradrag = Math.max(0, indkomstGrundlag - regel.fradrag);
  const nedsatMed = Math.min(100, Math.round(overFradrag / regel.kronerPrProcentpoint));
  return {
    procent: 100 - nedsatMed,
    indkomstGrundlag,
    arbejdsindkomstMedtaget,
    overFradrag,
    nedsatMed,
    fradrag: regel.fradrag,
    kronerPrProcentpoint: regel.kronerPrProcentpoint,
    nulVed: regel.fradrag + 100 * regel.kronerPrProcentpoint,
  };
}

export interface AeldrecheckInput extends TillaegsprocentInput {
  /** Liquid wealth of you and any partner on 1 January, kr. */
  formue: number;
}

export type AeldrecheckUdenBeloeb = "formue" | "indkomst" | "under-mindste" | null;

export interface AeldrecheckResultat {
  /** Ældrecheck for the year, kr. before tax. 0 when nothing is paid. */
  beloeb: number;
  /** The amount before the wealth test and the 200 kr. minimum. */
  beregnet: number;
  tillaegsprocent: TillaegsprocentResultat;
  formueOk: boolean;
  /** Why the amount is 0, or `null` when something is paid. */
  udenBeloeb: AeldrecheckUdenBeloeb;
  /** Share of your own health expenses covered by helbredstillæg, 0-0.85. */
  helbredstillaegDaekning: number;
  satser: PensionstillaegSatser;
}

/** Ældrecheck (supplerende pensionsydelse) for one folkepensionist. */
export function beregnAeldrecheck(
  input: AeldrecheckInput,
  satser: PensionstillaegSatser,
): AeldrecheckResultat {
  const tillaegsprocent = personligTillaegsprocent(input, satser);
  const formue = belobEllerNul(input.formue);
  const formueOk = formue <= satser.aeldrecheck.formuegraense;
  const beregnet = Math.round((satser.aeldrecheck.maksBeloeb * tillaegsprocent.procent) / 100);

  let udenBeloeb: AeldrecheckUdenBeloeb = null;
  if (!formueOk) udenBeloeb = "formue";
  else if (tillaegsprocent.procent === 0) udenBeloeb = "indkomst";
  else if (beregnet < satser.aeldrecheck.mindsteUdbetaling) udenBeloeb = "under-mindste";

  const helbredFormueOk = formue <= satser.helbredstillaeg.formuegraense;
  const helbredstillaegDaekning = helbredFormueOk
    ? (satser.helbredstillaeg.maksDaekning * tillaegsprocent.procent) / 100
    : 0;

  return {
    beloeb: udenBeloeb === null ? beregnet : 0,
    beregnet,
    tillaegsprocent,
    formueOk,
    udenBeloeb,
    helbredstillaegDaekning,
    satser,
  };
}
