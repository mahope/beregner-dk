import { naermesteSatsAar, SATS_AAR, satserFor } from "./satser";

// Kommuneskattesatser og kirkeskattesatser 2026 for alle 98 kommuner.
// 2027 og senere: `kommunerFor(aar)` lægger ændringslisterne i sats-filerne oveni.
// Tallene er genindlæst 28/11-2026 fra Skatte- og Vækstministeriets regneark
// (svmn.dk, tidligere skm.dk), kolonnerne "Skatte pct." og "Kirke pct.".
export const KOMMUNER_KILDE = {
  source:
    "https://svmn.dk/tal-og-metode/satser/statistik-i-kommunerne/kommuneskatteprocenter-siden-1977",
  file: "https://svmn.dk/media/0oia30i5/kommuneskattesatser_2026.xlsx",
  verifiedAt: "2026-11-28",
} as const;

export interface Kommune {
  navn: string;
  kommuneskat: number; // procent
  kirkeskat: number; // procent
}

export const KOMMUNER: Kommune[] = [
  { navn: "Albertslund", kommuneskat: 25.60, kirkeskat: 0.80 },
  { navn: "Allerød", kommuneskat: 25.30, kirkeskat: 0.58 },
  { navn: "Assens", kommuneskat: 26.10, kirkeskat: 0.98 },
  { navn: "Ballerup", kommuneskat: 25.50, kirkeskat: 0.75 },
  { navn: "Billund", kommuneskat: 24.00, kirkeskat: 0.89 },
  { navn: "Bornholm", kommuneskat: 26.20, kirkeskat: 0.93 },
  { navn: "Brøndby", kommuneskat: 24.30, kirkeskat: 0.80 },
  { navn: "Brønderslev", kommuneskat: 26.30, kirkeskat: 1.06 },
  { navn: "Dragør", kommuneskat: 24.80, kirkeskat: 0.61 },
  { navn: "Egedal", kommuneskat: 25.70, kirkeskat: 0.76 },
  { navn: "Esbjerg", kommuneskat: 26.10, kirkeskat: 0.81 },
  { navn: "Fanø", kommuneskat: 26.10, kirkeskat: 1.14 },
  { navn: "Favrskov", kommuneskat: 25.70, kirkeskat: 0.96 },
  { navn: "Faxe", kommuneskat: 25.80, kirkeskat: 1.08 },
  { navn: "Fredensborg", kommuneskat: 25.30, kirkeskat: 0.64 },
  { navn: "Fredericia", kommuneskat: 25.50, kirkeskat: 0.88 },
  { navn: "Frederiksberg", kommuneskat: 24.50, kirkeskat: 0.50 },
  { navn: "Frederikshavn", kommuneskat: 26.20, kirkeskat: 1.03 },
  { navn: "Frederikssund", kommuneskat: 25.60, kirkeskat: 0.96 },
  { navn: "Furesø", kommuneskat: 24.88, kirkeskat: 0.70 },
  { navn: "Faaborg-Midtfyn", kommuneskat: 26.10, kirkeskat: 1.05 },
  { navn: "Gentofte", kommuneskat: 24.14, kirkeskat: 0.38 },
  { navn: "Gladsaxe", kommuneskat: 23.60, kirkeskat: 0.75 },
  { navn: "Glostrup", kommuneskat: 24.60, kirkeskat: 0.80 },
  { navn: "Greve", kommuneskat: 24.59, kirkeskat: 0.81 },
  { navn: "Gribskov", kommuneskat: 25.40, kirkeskat: 0.85 },
  { navn: "Guldborgsund", kommuneskat: 25.80, kirkeskat: 1.16 },
  { navn: "Haderslev", kommuneskat: 26.30, kirkeskat: 0.95 },
  { navn: "Halsnæs", kommuneskat: 25.70, kirkeskat: 0.85 },
  { navn: "Hedensted", kommuneskat: 25.52, kirkeskat: 0.98 },
  { navn: "Helsingør", kommuneskat: 25.82, kirkeskat: 0.63 },
  { navn: "Herlev", kommuneskat: 23.70, kirkeskat: 0.80 },
  { navn: "Herning", kommuneskat: 25.40, kirkeskat: 0.99 },
  { navn: "Hillerød", kommuneskat: 25.60, kirkeskat: 0.69 },
  { navn: "Hjørring", kommuneskat: 26.21, kirkeskat: 1.19 },
  { navn: "Holbæk", kommuneskat: 25.30, kirkeskat: 0.96 },
  { navn: "Holstebro", kommuneskat: 25.50, kirkeskat: 1.08 },
  { navn: "Horsens", kommuneskat: 25.69, kirkeskat: 0.79 },
  { navn: "Hvidovre", kommuneskat: 25.40, kirkeskat: 0.72 },
  { navn: "Høje-Taastrup", kommuneskat: 24.60, kirkeskat: 0.80 },
  { navn: "Hørsholm", kommuneskat: 23.70, kirkeskat: 0.62 },
  { navn: "Ikast-Brande", kommuneskat: 25.10, kirkeskat: 0.97 },
  { navn: "Ishøj", kommuneskat: 25.00, kirkeskat: 0.90 },
  { navn: "Jammerbugt", kommuneskat: 25.70, kirkeskat: 1.20 },
  { navn: "Kalundborg", kommuneskat: 24.20, kirkeskat: 1.01 },
  { navn: "Kerteminde", kommuneskat: 26.10, kirkeskat: 0.98 },
  { navn: "Kolding", kommuneskat: 25.50, kirkeskat: 0.92 },
  { navn: "København", kommuneskat: 23.39, kirkeskat: 0.80 },
  { navn: "Køge", kommuneskat: 25.26, kirkeskat: 0.87 },
  { navn: "Langeland", kommuneskat: 26.30, kirkeskat: 1.14 },
  { navn: "Lejre", kommuneskat: 25.31, kirkeskat: 1.05 },
  { navn: "Lemvig", kommuneskat: 25.70, kirkeskat: 1.27 },
  { navn: "Lolland", kommuneskat: 26.30, kirkeskat: 1.23 },
  { navn: "Lyngby-Taarbæk", kommuneskat: 24.38, kirkeskat: 0.60 },
  { navn: "Læsø", kommuneskat: 26.30, kirkeskat: 1.30 },
  { navn: "Mariagerfjord", kommuneskat: 25.90, kirkeskat: 1.15 },
  { navn: "Middelfart", kommuneskat: 25.80, kirkeskat: 0.90 },
  { navn: "Morsø", kommuneskat: 25.80, kirkeskat: 1.20 },
  { navn: "Norddjurs", kommuneskat: 26.00, kirkeskat: 1.00 },
  { navn: "Nordfyns", kommuneskat: 26.00, kirkeskat: 1.04 },
  { navn: "Nyborg", kommuneskat: 26.30, kirkeskat: 1.00 },
  { navn: "Næstved", kommuneskat: 25.00, kirkeskat: 0.98 },
  { navn: "Odder", kommuneskat: 25.10, kirkeskat: 0.95 },
  { navn: "Odense", kommuneskat: 25.50, kirkeskat: 0.68 },
  { navn: "Odsherred", kommuneskat: 26.30, kirkeskat: 0.98 },
  { navn: "Randers", kommuneskat: 26.00, kirkeskat: 0.89 },
  { navn: "Rebild", kommuneskat: 25.83, kirkeskat: 1.20 },
  { navn: "Ringkøbing-Skjern", kommuneskat: 25.00, kirkeskat: 1.05 },
  { navn: "Ringsted", kommuneskat: 26.10, kirkeskat: 0.95 },
  { navn: "Roskilde", kommuneskat: 25.20, kirkeskat: 0.84 },
  { navn: "Rudersdal", kommuneskat: 23.47, kirkeskat: 0.57 },
  { navn: "Rødovre", kommuneskat: 25.70, kirkeskat: 0.72 },
  { navn: "Samsø", kommuneskat: 25.90, kirkeskat: 1.20 },
  { navn: "Silkeborg", kommuneskat: 25.50, kirkeskat: 0.94 },
  { navn: "Skanderborg", kommuneskat: 26.00, kirkeskat: 0.86 },
  { navn: "Skive", kommuneskat: 25.50, kirkeskat: 1.09 },
  { navn: "Slagelse", kommuneskat: 26.10, kirkeskat: 0.96 },
  { navn: "Solrød", kommuneskat: 24.99, kirkeskat: 0.84 },
  { navn: "Sorø", kommuneskat: 26.30, kirkeskat: 0.95 },
  { navn: "Stevns", kommuneskat: 26.00, kirkeskat: 1.10 },
  { navn: "Struer", kommuneskat: 25.30, kirkeskat: 1.20 },
  { navn: "Svendborg", kommuneskat: 26.30, kirkeskat: 1.02 },
  { navn: "Syddjurs", kommuneskat: 25.90, kirkeskat: 0.98 },
  { navn: "Sønderborg", kommuneskat: 25.70, kirkeskat: 0.91 },
  { navn: "Thisted", kommuneskat: 25.50, kirkeskat: 1.27 },
  { navn: "Tønder", kommuneskat: 25.30, kirkeskat: 1.16 },
  { navn: "Tårnby", kommuneskat: 24.10, kirkeskat: 0.61 },
  { navn: "Vallensbæk", kommuneskat: 25.60, kirkeskat: 0.80 },
  { navn: "Varde", kommuneskat: 25.10, kirkeskat: 0.95 },
  { navn: "Vejen", kommuneskat: 25.80, kirkeskat: 1.06 },
  { navn: "Vejle", kommuneskat: 23.40, kirkeskat: 0.89 },
  { navn: "Vesthimmerlands", kommuneskat: 26.30, kirkeskat: 1.18 },
  { navn: "Viborg", kommuneskat: 25.50, kirkeskat: 0.93 },
  { navn: "Vordingborg", kommuneskat: 26.30, kirkeskat: 1.02 },
  { navn: "Ærø", kommuneskat: 26.10, kirkeskat: 1.07 },
  { navn: "Aabenraa", kommuneskat: 25.60, kirkeskat: 0.95 },
  { navn: "Aalborg", kommuneskat: 25.60, kirkeskat: 0.98 },
  { navn: "Aarhus", kommuneskat: 24.52, kirkeskat: 0.74 },
];

/** Antallet af kommuner i tabellen ovenfor, så copy ikke kan sige et andet. */
export const KOMMUNER_ANTAL = KOMMUNER.length;

/**
 * Uvægtet middeltal af kommunalskatterne i `KOMMUNER` (målt 1/10: 98 rækker,
 * 25,626 %).
 *
 * Bevidst **ikke** `SATSER_2026.kommuneskatSnit` (svmn.dk's 2026-gennemsnit,
 * 25,049 %), som er beregnerens forudindstillede sats. Vi ved ikke hvordan
 * svmn.dk's gennemsnit er dannet, så de to tal kan afvige — og en
 * side der viser **tabellen** skal derfor skrive sit gennemsnit med denne værdi.
 * Ellers står der i samme afsnit to tal om de samme kommuner, der ikke kan begge
 * være sande (fundet af review 29/9).
 */
export const KOMMUNER_SNIT =
  KOMMUNER.reduce((sum, k) => sum + k.kommuneskat, 0) / KOMMUNER.length;

const toDecimaler = (n: number) => Math.round(n * 100) / 100;

/**
 * Kommune- og kirkeskat for `aar`: 2026-tabellen ovenfor plus hvert års
 * ændringsliste fra sats-filerne (`kommuneAendringer`), lagt oven i hinanden.
 */
export function kommunerFor(aar: number): Kommune[] {
  const slut = naermesteSatsAar(aar);
  let raekker: Kommune[] = KOMMUNER;
  for (const satsAar of SATS_AAR) {
    if (satsAar > slut) break;
    const { aendringer } = satserFor(satsAar).kommuneAendringer;
    raekker = raekker.map((k) => {
      const aendring = aendringer[k.navn];
      if (!aendring) return k;
      return {
        navn: k.navn,
        kommuneskat: toDecimaler(k.kommuneskat + (aendring.kommuneskat ?? 0)),
        kirkeskat: toDecimaler(k.kirkeskat + (aendring.kirkeskat ?? 0)),
      };
    });
  }
  return raekker;
}

/**
 * Unweighted mean of the municipal tax in `kommunerFor(aar)`, so a page that
 * shows that year's table states the mean of the same rows. `KOMMUNER_SNIT`
 * is the 2026 table's mean.
 */
export function kommunerSnitFor(aar: number): number {
  const raekker = kommunerFor(aar);
  return raekker.reduce((sum, k) => sum + k.kommuneskat, 0) / raekker.length;
}
