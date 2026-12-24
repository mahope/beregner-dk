/**
 * Førtidspension (tilkendt efter 1/1-2003) og modregning af indkomst.
 *
 * Lov om social pension (LBK nr. 970 af 6/11-2026):
 *
 * - § 32 a, stk. 1: indtægtsgrundlaget er din og en ægtefælles/samlevers
 *   samlede indtægt, men partnerens indtægt ved personligt arbejde tæller
 *   ikke (nr. 6). Social pension tæller heller ikke (stk. 3).
 * - § 32 a, stk. 4-5: er partneren ikke pensionist, trækkes et fradragsbeløb
 *   fra partnerens indtægt, og partnerens bidrag er under alle omstændigheder
 *   loftet (to forskellige lofter).
 * - § 32 a, stk. 6-7: summen rundes ned til hele 100 kr., og så trækkes
 *   fradraget for enlige eller gifte/samlevende fra.
 * - § 32 c: pensionen nedsættes med 30 % af resten, eller 15 %, hvis partneren
 *   også har ret til social pension.
 *
 * Alle beløb er kr. om året før skat. Satserne står i `satserFor(aar).foertidspension`.
 */
import type { FoertidspensionSatser } from "./satser";

export type Civilstand = "enlig" | "samlevende";

export interface FoertidspensionInput {
  civilstand: Civilstand;
  /** Er partneren selv pensionist (har ret til social pension)? */
  partnerPensionist?: boolean;
  /** Din egen indkomst om året: løn, pension, positiv kapitalindkomst m.m. */
  egenIndkomst: number;
  /** Partnerens indkomst om året, der ikke er løn (fx privat pension, kapitalindkomst). */
  partnerIndkomst?: number;
  satser: FoertidspensionSatser;
}

export interface FoertidspensionResultat {
  fuldPension: number;
  /** Partnerens indkomst, som tæller med efter fradrag og loft. */
  partnerMedregnet: number;
  /** Samlet indkomst rundet ned til 100 kr. */
  samletIndkomst: number;
  fradrag: number;
  /** Indtægtsgrundlaget efter fradraget (§ 32 a, stk. 7). */
  indtaegtsgrundlag: number;
  nedsaettelsePct: number;
  nedsaettelse: number;
  pensionAar: number;
  pensionMaaned: number;
  /** Din egen indkomst, hvor pensionen er helt væk, ved den indtastede partnerindkomst. */
  bortfaldVedEgenIndkomst: number;
}

const tal = (n: number | undefined) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0);

function partnerBidrag(input: FoertidspensionInput): number {
  if (input.civilstand === "enlig") return 0;
  const s = input.satser;
  const indkomst = tal(input.partnerIndkomst);
  if (input.partnerPensionist) return Math.min(indkomst, s.maksPartnerPensionist);
  return Math.min(Math.max(0, indkomst - s.fradragPartnerIkkePensionist), s.maksPartnerIkkePensionist);
}

export function beregnFoertidspension(input: FoertidspensionInput): FoertidspensionResultat | null {
  if (!Number.isFinite(input.egenIndkomst) || input.egenIndkomst < 0) return null;
  const s = input.satser;
  const samlevende = input.civilstand === "samlevende";
  const fuldPension = samlevende ? s.fuldSamlevende : s.fuldEnlig;
  const fradrag = samlevende ? s.fradragSamlevende : s.fradragEnlig;
  const nedsaettelsePct =
    samlevende && input.partnerPensionist ? s.nedsaettelsePctPartnerPension : s.nedsaettelsePct;

  const partnerMedregnet = partnerBidrag(input);
  const samletIndkomst = Math.floor((tal(input.egenIndkomst) + partnerMedregnet) / 100) * 100;
  const indtaegtsgrundlag = Math.max(0, samletIndkomst - fradrag);
  const nedsaettelse = Math.min(fuldPension, indtaegtsgrundlag * nedsaettelsePct);
  const pensionAar = Math.round(fuldPension - nedsaettelse);

  // Smallest income (in whole 100 kr.) where the reduction reaches the full pension.
  const graenseGrundlag = Math.ceil(fuldPension / nedsaettelsePct / 100 - 1e-9) * 100;
  const bortfaldVedEgenIndkomst = Math.max(0, graenseGrundlag + fradrag - partnerMedregnet);

  return {
    fuldPension,
    partnerMedregnet,
    samletIndkomst,
    fradrag,
    indtaegtsgrundlag,
    nedsaettelsePct,
    nedsaettelse,
    pensionAar,
    pensionMaaned: Math.round(pensionAar / 12),
    bortfaldVedEgenIndkomst,
  };
}

/** Samlet indkomst, hvor pensionen bortfalder (borger.dk's "kan ikke få førtidspension over"). */
export function foertidspensionBortfald(
  satser: FoertidspensionSatser,
  type: "enlig" | "partnerPensionist" | "partnerIkkePensionist"
): number {
  const enlig = type === "enlig";
  const fuld = enlig ? satser.fuldEnlig : satser.fuldSamlevende;
  const pct = type === "partnerPensionist" ? satser.nedsaettelsePctPartnerPension : satser.nedsaettelsePct;
  const fradrag = enlig ? satser.fradragEnlig : satser.fradragSamlevende;
  return Math.ceil(fuld / pct / 100 - 1e-9) * 100 + fradrag;
}
