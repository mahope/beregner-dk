import { NextRequest, NextResponse } from "next/server";
import { AKTIVE_SATSER, AKTIVT_SATS_AAR } from "@/lib/satser";
import { beregnSkat } from "@/lib/skattefordeling";

// Standardværdier i procent, som API'et altid har taget dem. Afledt af
// satserne for det gældende år (skifter 1. januar), så API'et og sitet følges ad.
const SATSER = AKTIVE_SATSER.skat;
const LOEN_API_STANDARD = {
  kommuneskatPct: Math.round(SATSER.kommuneskatSnit * 100 * 1000) / 1000,
  // Kirkeskat for medlemmer af folkekirken (gennemsnit).
  kirkeskatPct: Math.round(SATSER.kirkeskatSnitMedlemmer * 100 * 1000) / 1000,
} as const;

/**
 * Offentlig kontrakt: svarets form (nøgler og typer) må ikke ændres.
 * Tallene kommer fra den fælles skattemotor `beregnSkat`.
 * `skat.topskat` indeholder også toptopskatten (5 % over toptopskattegrænsen),
 * så `skat.total` altid er summen af delbeløbene.
 */
const MAKS_AARSLOEN = 1_000_000_000;
const gyldigPct = (pct: number) => pct >= 0 && pct <= 100;

// Et tal, der ikke er endeligt (fx "Infinity"), eller 0 giver standardværdien.
const endeligEllers = (raa: string | null, standard: number): number => {
  const n = Number(raa);
  return Number.isFinite(n) && n !== 0 ? n : standard;
};

/**
 * Afrunder delbeløb til hele kroner, så de summerer præcist til `total`
 * (største-rest-metoden). Ligger `total` mellem summen af floor og summen af
 * ceil, ender hvert delbeløb på floor eller ceil af sin værdi.
 */
function fordelAfrundet(vaerdier: number[], total: number): number[] {
  const ud = vaerdier.map(Math.floor);
  let rest = total - ud.reduce((a, b) => a + b, 0);
  const orden = vaerdier
    .map((v, i) => ({ i, brok: v - ud[i] }))
    .sort((a, b) => b.brok - a.brok);
  // Højst én justering pr. delbeløb: resten ligger altid mellem -n og n, når
  // total er en afrundet sum af værdierne. Loftet holder løkken endelig, også
  // hvis meget store tal har mistet præcision.
  for (let k = 0; rest > 0 && k < orden.length; k++, rest--) ud[orden[k].i] += 1;
  for (let k = orden.length - 1; rest < 0 && k >= 0; k--, rest++) ud[orden[k].i] -= 1;
  return ud;
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const brutto = Number(searchParams.get("brutto"));
  const kommuneskat = endeligEllers(searchParams.get("kommuneskat"), LOEN_API_STANDARD.kommuneskatPct);
  const kirkeskat = searchParams.get("kirkeskat") === "true";
  const kirkeskatPct = endeligEllers(searchParams.get("kirkeskat_pct"), LOEN_API_STANDARD.kirkeskatPct);
  const periode = searchParams.get("periode") || "aar"; // aar | maaned

  const fejl = () =>
    NextResponse.json(
      {
        error: `Angiv ?brutto=500000 (årlig bruttoløn). Valgfrit: &kommuneskat=${LOEN_API_STANDARD.kommuneskatPct}&kirkeskat=true&periode=maaned`,
      },
      { status: 400 }
    );

  if (!Number.isFinite(brutto) || brutto <= 0) return fejl();

  const aarlig = periode === "maaned" ? brutto * 12 : brutto;
  // Over 1 mia. kr. om året er ikke en løn, og satser uden for 0-100 % er ikke
  // skattesatser. Grænserne holder alle beløb langt under Number.MAX_SAFE_INTEGER.
  if (aarlig > MAKS_AARSLOEN) return fejl();
  if (!gyldigPct(kommuneskat) || !gyldigPct(kirkeskatPct)) return fejl();
  // Motoren giver null for en ikke-endelig årsløn (fx 1e308 × 12).
  const s = beregnSkat({
    bruttoloen: aarlig,
    kommuneskat: kommuneskat / 100,
    kirkeskat: kirkeskat ? kirkeskatPct / 100 : 0,
  }, SATSER);
  if (!s) return fejl();

  // Afrundede tal, der hænger sammen: netto er sitets afrundede netto, total er
  // løn efter AM minus netto, og delbeløbene fordeles efter største rest, så de
  // summerer præcist til total.
  const loenEfterAm = Math.round(s.indkomstEfterAm);
  const nettoAarlig = Math.round(s.nettoAar);
  const totalSkat = loenEfterAm - nettoAarlig;
  const [bundSkat, kommuneSkat, kirkeSkat, mellemSkat, topSkat] = fordelAfrundet(
    [s.bundSkat, s.kommuneSkat, s.kirkeSkat, s.mellemSkat, s.topSkat + s.topTopSkat],
    totalSkat
  );

  return NextResponse.json({
    input: {
      brutto_aarlig: aarlig,
      kommuneskat_pct: kommuneskat,
      kirkeskat,
    },
    am_bidrag: Math.round(s.amBidrag),
    loen_efter_am: loenEfterAm,
    beskaeftigelsesfradrag: Math.round(s.beskFradrag),
    // Grundlaget for kommuneskat: efter beskæftigelses-, job- og personfradrag.
    skattepligtig_indkomst: Math.round(s.skattepligtig),
    skat: {
      bundskat: bundSkat,
      kommuneskat: kommuneSkat,
      kirkeskat: kirkeSkat,
      mellemskat: mellemSkat,
      topskat: topSkat,
      total: totalSkat,
    },
    netto_aarlig: nettoAarlig,
    netto_maanedlig: Math.round(s.nettoAar / 12),
    effektiv_skatteprocent: Math.round((s.samletSkat / aarlig) * 1000) / 10,
    satser_aar: AKTIVT_SATS_AAR,
  });
}
