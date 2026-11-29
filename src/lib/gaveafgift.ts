import { satserFor } from "./satser";

/**
 * Gaveafgift: hvor meget man må give skattefrit, og hvad afgiften bliver af
 * resten.
 *
 * Satserne kommer fra Skattestyrelsens egen oversigt «Gaver: Så meget må du
 * give» (skat.dk/borger/gaver-gevinster-og-legater/gaver-saa-meget-maa-du-give).
 * Der er tre gavemodtager-grupper i 2026:
 *
 *   - nær familie:            80.600 kr afgiftsfrit, 15 % af resten
 *   - bedsteforældre/stedforældre: 80.600 kr afgiftsfrit, 36,25 % af resten
 *   - svigerbørn:             28.200 kr afgiftsfrit, 15 % af resten
 *
 * Fra 1. januar 2027 kommer søskende ind i den nærmeste personkreds (BAL § 22,
 * stk. 1): samme bundfradrag og sats som nær familie. Til og med 2026 er en gave
 * til en søskende personlig indkomst for modtageren og derfor ikke omfattet af
 * gaveafgiften.
 *
 * Tallene ligger i sats-filerne under `src/lib/satser/`, så de har én ejer
 * ligesom arveafgiften. Modulet her er den regning, siden og værktøjet hævder,
 * og de officielle regneeksempler fra skat.dk står i `gaveafgift.test.ts` som port.
 */

export type GaveRelation = "naer" | "bedsteforaeldre" | "svigerboern" | "soeskende";

export interface GaveRelationRegel {
  /** Det afgiftsfrie beløb pr. gavemodtager pr. kalenderår. */
  bundfradrag: number;
  /** Afgiften af beløbet over bundfradraget. */
  sats: number;
}

/**
 * Reglerne pr. relation for ét år. `soeskende` findes kun i år, hvor søskende
 * hører til den nærmeste familie (fra 2027); før da er en gave til en søskende
 * personlig indkomst og ikke en gave med gaveafgift.
 */
export interface GaveRelationer {
  naer: GaveRelationRegel;
  bedsteforaeldre: GaveRelationRegel;
  svigerboern: GaveRelationRegel;
  soeskende?: GaveRelationRegel;
}

/** Bundfradrag og sats pr. relation for `aar` (sats-filerne i `src/lib/satser/`). */
export function gaveRelationerFor(aar: number): GaveRelationer {
  const s = satserFor(aar).skat;
  const relationer: GaveRelationer = {
    naer: { bundfradrag: s.gaveBundfradragNaer, sats: s.gaveafgift },
    bedsteforaeldre: { bundfradrag: s.gaveBundfradragNaer, sats: s.gaveafgiftBedsteforaeldre },
    svigerboern: { bundfradrag: s.gaveBundfradragSvigerboern, sats: s.gaveafgift },
  };
  if (s.soeskendeNaerKreds) {
    relationer.soeskende = { bundfradrag: s.gaveBundfradragNaer, sats: s.gaveafgift };
  }
  return relationer;
}

/** Om `relation` har gaveafgift i `aar`. */
export function gaveRelationFindes(relation: GaveRelation, aar: number): boolean {
  return gaveRelationerFor(aar)[relation] !== undefined;
}

/** 2026-reglerne. */
export const GAVE_RELATIONER: GaveRelationer = gaveRelationerFor(2026);

export interface GaveResultat {
  /** Gaven, i kroner. */
  beloeb: number;
  /** Det afgiftsfrie beløb for relationen. */
  bundfradrag: number;
  /** Beløbet over bundfradraget, afgiftens grundlag. */
  grundlag: number;
  /** Afgiftssatsen for relationen, 0-1. */
  sats: number;
  /** Gaveafgiften. */
  afgift: number;
  /** Det gavemodtageren står tilbage med efter afgift. */
  modtager: number;
}

/**
 * Regner gaveafgiften for én gave. `null` for et beløb der ikke er et positivt
 * tal, så et tomt felt ikke giver «0 kr» som et svar, og for en relation uden
 * gaveafgift det år (søskende før 2027).
 */
export function beregnGaveafgift(
  beloeb: number,
  relation: GaveRelation,
  aar = 2026
): GaveResultat | null {
  if (typeof beloeb !== "number" || !Number.isFinite(beloeb) || beloeb <= 0) {
    return null;
  }
  const regel = gaveRelationerFor(aar)[relation];
  if (!regel) return null;
  const grundlag = Math.max(0, beloeb - regel.bundfradrag);
  const afgift = grundlag * regel.sats;
  return {
    beloeb,
    bundfradrag: regel.bundfradrag,
    grundlag,
    sats: regel.sats,
    afgift,
    modtager: beloeb - afgift,
  };
}

/** Én række i eksempeltabellen på siden. */
export interface GaveEksempel {
  beloeb: number;
  relation: GaveRelation;
  resultat: GaveResultat;
}

/**
 * Eksempeltabellen for `aar`: det afgiftsfrie beløb for nær familie, tre runde
 * beløb til nær familie og 100.000 kr til et svigerbarn. I 2026 er det de samme
 * beløb som Skattestyrelsens egne eksempler (80.600 / 100.000 / 500.000 /
 * 1.000.000). Alle er regnet af {@link beregnGaveafgift}, så tabellen ikke kan
 * glide fra værktøjet.
 */
export function gaveEksemplerFor(aar: number): GaveEksempel[] {
  const graense = gaveRelationerFor(aar).naer.bundfradrag;
  return (
    [
      { beloeb: graense, relation: "naer" },
      { beloeb: 100_000, relation: "naer" },
      { beloeb: 500_000, relation: "naer" },
      { beloeb: 1_000_000, relation: "naer" },
      { beloeb: 100_000, relation: "svigerboern" },
    ] as { beloeb: number; relation: GaveRelation }[]
  ).map(({ beloeb, relation }) => ({
    beloeb,
    relation,
    resultat: beregnGaveafgift(beloeb, relation, aar)!,
  }));
}

/** 2026-eksemplerne. */
export const GAVE_EKSEMPLER: GaveEksempel[] = gaveEksemplerFor(2026);
