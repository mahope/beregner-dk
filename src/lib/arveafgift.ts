import { satserFor } from "./satser";

/**
 * Arveafgift / boafgift: de tal brødteksten på `/arveafgift` regner med.
 *
 * Satserne er ikke her: de ligger i sats-filerne under `src/lib/satser/` med
 * kildeangivelse (skm.dk), og beregneren `ArveafgiftBeregner` læser dem derfra.
 * Det, der lå i siden, var *regnestykkerne om* satserne, fx «(1.000.000 − 392.300)
 * × 15 % = 91.155 kr». Det var rigtigt i 2026 og ville være stående i 2027, hvor
 * bundfradraget stiger.
 *
 * Modulet er derfor ikke en kopi af satserne, men den regning brødteksten
 * hævder: den effektive marginale sats og de to arveeksempler, pr. år.
 *
 * Søskende: til og med 2026 betaler de 15 % boafgift plus 25 % tillægsafgift.
 * Fra 1. januar 2027 hører de til den nærmeste familie og betaler kun boafgift
 * (`soeskendeNaerKreds`, Skatteministeriets faktaark om boafgift).
 */

/** Satserne for arveafgift i ét år. */
export interface ArveSatser {
  aar: number;
  /** Bundfradraget pr. bo. Ægtefæller er fritaget og bruger det ikke. */
  bundfradrag: number;
  /** Boafgiften for nærmeste familie. */
  boafgift: number;
  /**
   * Tillægsafgiften for andre end nærmeste familie. Den beregnes af arven
   * *efter* boafgift, ikke af bundfradraget.
   */
  tillaegsboafgift: number;
  /** Om søskende hører til nærmeste familie (ingen tillægsafgift). */
  soeskendeNaerKreds: boolean;
  /** 15 % boafgift plus tillægsafgift af de resterende 85 %: 36,25 %. */
  effektivMarginalSats: number;
}

export function arveSatserFor(aar: number): ArveSatser {
  const s = satserFor(aar).skat;
  return {
    aar,
    bundfradrag: s.arveBundfradrag,
    boafgift: s.boafgift,
    tillaegsboafgift: s.tillaegsboafgift,
    soeskendeNaerKreds: s.soeskendeNaerKreds,
    effektivMarginalSats: s.boafgift + (1 - s.boafgift) * s.tillaegsboafgift,
  };
}

/** Whether a relation group pays the supplementary tax in `aar`. */
export type ArveGruppe = "naerme" | "soeskende" | "andre";

/** Om gruppen betaler tillægsafgift i `aar`. */
export function harTillaegsafgift(gruppe: ArveGruppe, aar: number): boolean {
  if (gruppe === "andre") return true;
  if (gruppe === "soeskende") return !arveSatserFor(aar).soeskendeNaerKreds;
  return false;
}

// 2026-aliaser (de gamle eksporter).

/** Bundfradraget pr. bo i 2026. */
export const BUNDFRADRAG = arveSatserFor(2026).bundfradrag;

/** Boafgiften for nærmeste familie i 2026. */
export const BOAFGIFT_SATS = arveSatserFor(2026).boafgift;

/** Tillægsafgiften for søskende og andre i 2026. */
export const TILLAEGSBOAFGIFT_SATS = arveSatserFor(2026).tillaegsboafgift;

/**
 * Den effektive marginale sats for dem, der betaler tillægsafgift: 15 % boafgift
 * plus 25 % tillægsafgift af de resterende 85 %, altså præcis 36,25 % for en
 * vilkårligt stor arv. Satsen er afledt, ikke håndskrevet.
 */
export const EFFEKTIV_MARGINAL_SATS = arveSatserFor(2026).effektivMarginalSats;

/** Ét regnet eksempel, så brødteksten ikke skal regne det selv. */
export interface ArveEksempel {
  /** Arv efter afdøde, i kroner. */
  arv: number;
  /** Beløbet over bundfradraget, boafgiftens grundlag. */
  grundlag: number;
  /** Boafgiften. */
  boafgift: number;
  /** Tillægsafgiften, 0 for grupper uden tillægsafgift. */
  tillaeg: number;
  /** Boafgift + tillægsafgift. */
  iAlt: number;
  /** Det arven efter afgifter bliver hos arvingen. */
  modtager: number;
}

/**
 * Regner ét eksempel med de samme regler som `ArveafgiftBeregner`: bundfradraget
 * trækkes fra først, boafgiften betales af resten, og tillægsafgiften af arven
 * *efter* boafgift.
 *
 * `gruppe` er `"naerme"`, `"soeskende"` (tillæg kun i år uden
 * `soeskendeNaerKreds`) eller `"andre"`. Et boolsk argument bevares: `true` er
 * tillægsafgift uanset år, `false` er nærmeste familie.
 */
export function beregnArveafgift(
  arv: number,
  gruppe: ArveGruppe | boolean = false,
  aar = 2026
): ArveEksempel {
  const satser = arveSatserFor(aar);
  const medTillaeg =
    typeof gruppe === "boolean" ? gruppe : harTillaegsafgift(gruppe, aar);
  const grundlag = Math.max(0, arv - satser.bundfradrag);
  const boafgift = grundlag * satser.boafgift;
  const tillaeg = medTillaeg ? (arv - boafgift) * satser.tillaegsboafgift : 0;
  const iAlt = boafgift + tillaeg;
  return { arv, grundlag, boafgift, tillaeg, iAlt, modtager: arv - iAlt };
}

/**
 * Arbejdseksemplet under «Bundfradraget» på `/arveafgift`: et barn arver
 * 1.000.000 kr, bundfradraget trækkes fra, og de 15 % rammer resten.
 *
 * Arvbeløbet er et valg, men **afgiften er** regnet her, så den ikke kan blive
 * stående ved et nyt bundfradrag.
 */
export function eksempelBarnFor(aar: number): ArveEksempel {
  return beregnArveafgift(1_000_000, "naerme", aar);
}

/** 2026-eksemplet. */
export const EKSEMPEL_BARN = eksempelBarnFor(2026);

/**
 * De to fulde regneeksempler `/blog/arveafgift-regler-og-satser` gennemgår, som
 * `/arveafgift`s guideboks navngiver: 1.500.000 kr til børn og 800.000 kr til en
 * søskende. Indlægget er skrevet med 2026-tal, så eksemplerne er 2026.
 *
 * De to beløb skal have samme ejer som indlægget, ellers kan siden love en
 * regning, indlægget ikke viser.
 */
export const EKSEMPLER_GUIDE = {
  barn: beregnArveafgift(1_500_000, "naerme", 2026),
  soeskende: beregnArveafgift(800_000, "soeskende", 2026),
};
