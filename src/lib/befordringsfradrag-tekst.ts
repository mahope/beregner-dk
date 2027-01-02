/**
 * Texts for /befordringsfradrag, generated from the rate files so the page,
 * FAQ and schema can never promise last year's kilometre rate.
 */
import { krTekst, oereTekst, pctTekst } from "./sats-tekst";
import { satserFor } from "./satser";

export interface KoerselsTal {
  aar: number;
  lav: string;
  hoej: string;
  yder: string;
  ekstraMax: string;
  ekstraGraense: string;
  aftrapningFra: string;
  ekstraPct: string;
  broStorebaelt: string;
  broStorebaeltOff: string;
  broOeresund: string;
  broOeresundOff: string;
}

export function koerselsTal(aar: number): KoerselsTal {
  const s = satserFor(aar).skat;
  return {
    aar: satserFor(aar).aar,
    lav: oereTekst(s.koerselSatsLav),
    hoej: oereTekst(s.koerselSatsHoej),
    yder: oereTekst(s.koerselYderkommuneSats),
    ekstraMax: krTekst(s.koerselEkstraFradragMax),
    ekstraGraense: krTekst(s.koerselEkstraIndkomstGraense),
    aftrapningFra: krTekst(s.koerselEkstraAftrapningFra),
    ekstraPct: pctTekst(s.koerselEkstraPct),
    broStorebaelt: krTekst(s.koerselBroStorebaelt),
    broStorebaeltOff: krTekst(s.koerselBroStorebaeltOff),
    broOeresund: krTekst(s.koerselBroOeresund),
    broOeresundOff: krTekst(s.koerselBroOeresundOff),
  };
}

/** One sentence on how the rates change from `aar - 1` to `aar`, or `null` if they don't. */
export function koerselsAendring(aar: number): string | null {
  const nu = koerselsTal(aar);
  const foer = koerselsTal(aar - 1);
  if (nu.aar === foer.aar || (nu.lav === foer.lav && nu.ekstraMax === foer.ekstraMax)) return null;
  return (
    `Fra ${nu.aar} falder satserne til ${nu.lav} kr./km for 25-120 km og ${nu.hoej} kr./km over 120 km ` +
    `(${foer.lav} og ${foer.hoej} kr. i ${foer.aar}), fordi den midlertidige forhøjelse i ${foer.aar} er udløbet. ` +
    `Yderkommunesatsen falder fra ${foer.yder} til ${nu.yder} kr./km, og i ${nu.aar} er det ekstra fradrag højst ${nu.ekstraMax} kr. ` +
    `(${foer.ekstraMax} kr. i ${foer.aar}).`
  );
}

/** FAQ for /befordringsfradrag. `aar` is the shown year; the previous year is described too. */
export function befordringsfradragFaq(aar: number): { question: string; answer: string }[] {
  const t = koerselsTal(aar);
  const f = koerselsTal(aar - 1);
  const aendring = koerselsAendring(aar);
  const naeste = koerselsTal(aar + 1);
  const naesteAendring = koerselsAendring(aar + 1);
  return [
    {
      question: "Hvad er befordringsfradrag?",
      answer: `Befordringsfradrag (også kaldet kørselsfradrag) er et skattefradrag for transport mellem hjem og arbejde. Du kan få fradrag for kørsel over 24 km dagligt (12 km hver vej), uanset om du kører bil, cykel eller bruger offentlig transport. Satsen i ${t.aar} er ${t.lav} kr./km for 25-120 km og ${t.hoej} kr./km over 120 km.`,
    },
    {
      question: "Hvordan beregnes befordringsfradrag?",
      answer: `Fradraget beregnes som antal kørte km pr. dag over bundgrænsen på 24 km, ganget med satsen (${t.lav} kr. for 25-120 km, ${t.hoej} kr. over 120 km i ${t.aar}) og ganget med antal arbejdsdage. Der kan også lægges brofradrag til (Storebælt: ${t.broStorebaelt} kr./tur, Øresund: ${t.broOeresund} kr./tur). Ved indkomst under ${t.ekstraGraense} kr. gives desuden et ekstra fradrag på ${t.ekstraPct} % af kørselsfradraget, dog højst ${t.ekstraMax} kr.`,
    },
    {
      question: `Hvad er satsen for befordringsfradrag i ${t.aar}?`,
      answer: `I ${t.aar} er satserne ${t.lav} kr./km for 25-120 km dagligt og ${t.hoej} kr./km over 120 km. I yderkommuner og visse småøer er satsen ${t.yder} kr./km. Bundgrænsen er 24 km pr. dag (12 km hver vej). Kilde: Skatterådets satser (retsinformation.dk) og skat.dk.`,
    },
    ...(aendring && f.aar !== t.aar
      ? [
          {
            question: `Falder kørselsfradraget i ${t.aar}?`,
            answer: `Ja. ${aendring} Vælg ${f.aar} i beregneren for at se dit fradrag efter ${f.aar}-satserne.`,
          },
        ]
      : []),
    ...(naeste && naeste.aar !== t.aar && naesteAendring
      ? [
          {
            question: `Hvad bliver kørselsfradraget i ${naeste.aar}?`,
            answer: `${naesteAendring} Vælg ${naeste.aar} i beregneren for at se dit fradrag efter de nye satser.`,
          },
        ]
      : []),
    {
      question: "Hvad er ekstra befordringsfradrag?",
      answer: `Hvis din årlige indkomst før AM-bidrag er under ${t.ekstraGraense} kr. (${t.aar}), får du et ekstra fradrag på ${t.ekstraPct} % af dit almindelige kørselsfradrag, dog højst ${t.ekstraMax} kr. Over ${t.aftrapningFra} kr. nedtrappes det gradvist, og ved ${t.ekstraGraense} kr. er det væk. Skat beregner det automatisk på årsopgørelsen.`,
    },
    {
      question: "Hvordan får jeg befordringsfradraget?",
      answer:
        "Befordringsfradraget indberetter du i forskudsopgørelsen hos Skattestyrelsen, så det bliver trukket fra din skat løbende hen over året. Du kan også rette det på årsopgørelsen året efter. Brug beregneren til at finde dit præcise fradrag, og indtast beløbet i din forskudsopgørelse.",
    },
    {
      question: "Kan jeg få brofradrag?",
      answer: `Ja, hvis du krydser Storebæltsbroen eller Øresundsbroen på vej til arbejde, kan du få et ekstra fradrag pr. passage. I ${t.aar} er det ${t.broStorebaelt} kr. pr. Storebæltspassage i bil og ${t.broOeresund} kr. pr. Øresundspassage i bil. Bruger du offentlig transport, er satserne lavere (hhv. ${t.broStorebaeltOff} kr. og ${t.broOeresundOff} kr.).`,
    },
    {
      question: "Kan beregneren finde afstanden mellem hjem og arbejde?",
      answer:
        "Ja. Skriv din hjemadresse og arbejdsadresse, så finder beregneren den korteste køretur via OpenStreetMap og udfylder km tur/retur. Skat bruger den normale transportvej, som typisk er den korteste, men kan vurdere ruten anderledes, og du kan altid rette tallet. Adresser og koordinater gemmes ikke.",
    },
  ];
}
