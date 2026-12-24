/**
 * Fratrædelsesgodtgørelse efter funktionærlovens § 2 a og skatten af den.
 *
 * - Godtgørelsen er 1 måneds løn efter 12 års og 3 måneders løn efter 17 års
 *   uafbrudt ansættelse, når arbejdsgiveren opsiger (eller bortviser
 *   uberettiget). Siger du selv op, er der ingen godtgørelse efter loven.
 * - Ligningslovens § 7 U: de første 8.000 kr. pr. indkomstår er skattefri
 *   (beløbet reguleres ikke, Den juridiske vejledning C.A.3.5.1). Resten er
 *   personlig indkomst med AM-bidrag og A-skat.
 *
 * Skatten er et skøn: den ekstra skat er forskellen på skatten af årslønnen
 * med og uden den skattepligtige del, regnet med den fælles skattemotor og
 * gennemsnitlig kommuneskat for året.
 */
import { godtgoerelseMaanederFor, type OpsigendePart } from "./opsigelse";
import { satserFor } from "./satser";
import { beregnSkat } from "./skattefordeling";

export interface FratraedelseInput {
  /** Månedsløn inkl. faste tillæg og pensionsbidrag. */
  maanedsloen: number;
  /** Hele års uafbrudt ansættelse på fratrædelsesdagen. */
  ansaettelsesAar: number;
  /** Hvem der opsiger. Kun arbejdsgiverens opsigelse udløser § 2 a. */
  part?: OpsigendePart;
  /** Den øvrige løn i udbetalingsåret, før AM-bidrag. Bruges kun til skatten. */
  aarsloen?: number;
  /** Rate year. */
  aar: number;
  /** Kommuneskat som brøk; standard er årets landsgennemsnit. */
  kommuneskat?: number;
}

export interface FratraedelseResultat {
  maaneder: number;
  godtgoerelse: number;
  skattefri: number;
  skattepligtig: number;
  amBidrag: number;
  /** Skønnet indkomstskat af den skattepligtige del efter AM-bidrag. */
  skat: number;
  /** Godtgørelsen efter AM-bidrag og skønnet skat. */
  udbetalt: number;
  /** Antal år til næste trin (12 eller 17 år), eller `null` efter 17 år. */
  aarTilNaesteTrin: number | null;
}

export function beregnFratraedelse(input: FratraedelseInput): FratraedelseResultat | null {
  const { maanedsloen, ansaettelsesAar } = input;
  if (!Number.isFinite(maanedsloen) || maanedsloen < 0) return null;
  if (!Number.isFinite(ansaettelsesAar) || ansaettelsesAar < 0) return null;

  const heleAar = Math.floor(ansaettelsesAar);
  const maaneder = input.part === "medarbejder" ? 0 : godtgoerelseMaanederFor(heleAar);
  const godtgoerelse = maanedsloen * maaneder;
  const satser = satserFor(input.aar);
  const skattefri = Math.min(godtgoerelse, satser.fratraedelse.skattefriBundgraense);
  const skattepligtig = godtgoerelse - skattefri;
  const amBidrag = skattepligtig * satser.skat.amBidrag;

  const kommuneskat = input.kommuneskat ?? satser.skat.kommuneskatSnit;
  const aarsloen = Math.max(0, input.aarsloen ?? 0);
  const skatAf = (ekstra: number) =>
    beregnSkat({ bruttoloen: aarsloen, ydelser: ekstra, kommuneskat }, satser.skat)?.samletSkat ?? 0;
  // The taxable part is already reduced by its own AM-bidrag, so it enters as
  // personal income without a second AM-bidrag and without beskæftigelsesfradrag.
  const skat = Math.max(0, skatAf(skattepligtig - amBidrag) - skatAf(0));

  const aarTilNaesteTrin = heleAar >= 17 ? null : (heleAar >= 12 ? 17 : 12) - heleAar;
  return {
    maaneder,
    godtgoerelse,
    skattefri,
    skattepligtig,
    amBidrag,
    skat,
    udbetalt: godtgoerelse - amBidrag - skat,
    aarTilNaesteTrin,
  };
}
