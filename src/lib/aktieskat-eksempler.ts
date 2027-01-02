/**
 * De tal `/aktieskat` gentager i sin egen tekst — i metadata, i schema og i fire
 * af sine seks FAQ-svar — plus de fem beløb, sidens brødtekst skriver i
 * `page.tsx`.
 *
 * Svarene var skrevet i hånden, og de håndskrevne tal var ikke bare den normale
 * drift. `AktieskatBeregner` læste allerede `SKAT_VIST`, så **søgeresultatet
 * og beregneren var to uafhængige tal**: ændrede grænsen i `satser-2026.ts`, ville
 * værktøjet vise den nye sats, mens titel, beskrivelse, `FAQPage`-JSON-LD og
 * brødtekst stod med den gamle — og sidens egen port (`regnestykker.test.ts`)
 * kan ikke se det, fordi en streng med et tal er gyldig JSX.
 *
 * Alt læses nu fra {@link SKAT_VIST}, som er det samme modul beregneren
 * bruger, gennem `formatBelob` — så der er én skrivemåde for beløb og én for
 * procenter.
 *
 * Den eneste ændring i dansk tekst er mellemrummet før procenttegnet: siden
 * skrev «27%», «42%» og «17%», mens husets øvrige moduler
 * (`efterloen-eksempler`, `pension-eksempler`, `kvadratmeter-eksempler`) skriver
 * «27 %». Samme forskel som blev rettet på `/efterloen` 3/10.
 *
 * {@link AKTIE_GRAENSE_AEGTEPAR} er **dobbeltgrænsen for ægtepar**, som kun
 * findes i teksten — beregneren regner kun det enkelte depot. Den er derfor
 * afledt af {@link AKTIE_GRAENSE} i stedet for at stå som sit eget håndskrevet
 * tal, så de to ikke kan glide fra hinanden, når grænsen ændrer sig. *Reglen
 * selv* — at grænsen fordobles for ægtepar — har ingen kilde i repoet og er
 * heller ikke slået op her (punkt 11); den er sideens eksisterende påstand og
 * er bevaret uændret, kun tallet er nu afledt.
 */

import { formatBelob, getCurrencySuffix } from "./format";
import { AKTIVT_AAR } from "./aktivt-aar";
import { foreloebigMarkering, satserFor } from "./satser";

const DA = "da" as const;

/** «79.400 kr.» — sidens egen `getCurrencySuffix`, så der sker én skrivemåde. */
export const aktieBelob = (belob: number) =>
  `${formatBelob(belob, DA)} ${getCurrencySuffix(DA)}`;

const kr = aktieBelob;
const pct = (sats: number) => `${formatBelob(sats * 100, DA)} %`;

/** «27/42%» — den korte form, to sætninger bruger. */
const pctKompakt = (sats: number) => `${formatBelob(sats * 100, DA)} %`;

/** Every export of this module that depends on the rate year, built for `aar`. */
export function aktieskatFor(aar: number = AKTIVT_AAR) {
  /** Satserne for det viste år (`AKTIVT_AAR`). */
  const SKAT_VIST = satserFor(aar).skat;

  /** Progressionsgrænsen for aktieindkomst i frit depot (2026). */
  const AKTIE_GRAENSE = SKAT_VIST.aktieProgressionsgraense;

  /** Dobbeltgrænsen for ægtepar — se modulens docblock. */
  const AKTIE_GRAENSE_AEGTEPAR = AKTIE_GRAENSE * 2;

  /** Satsen under grænsen, som brødteksten skriver. */
  const AKTIE_SATS_LAV = pct(SKAT_VIST.aktieSatsLav);

  /** Satsen over grænsen, som brødteksten skriver. */
  const AKTIE_SATS_HOEJ = pct(SKAT_VIST.aktieSatsHoej);

  /** Satsen på en aktiesparekonto. */
  const ASK_SATS = pct(SKAT_VIST.askSats);

  /** Den korte «27/42%»-form af de to frit-depot-satser. */
  const AKTIE_SATS_KOMPAKT = pctKompakt(SKAT_VIST.aktieSatsLav);

  /** Den korte form af satsen over grænsen. */
  const AKTIE_SATS_HOEJ_KOMPAKT = pctKompakt(SKAT_VIST.aktieSatsHoej);

  /** Maksimalt indskud på en aktiesparekonto (2026). */
  const ASK_LOFT = SKAT_VIST.askLoft;

  /** " (foreløbig sats)" while `skat.aktieProgressionsgraense` is provisional in the shown year. */
  const AKTIE_FORELOEBIG = foreloebigMarkering(aar, "skat.aktieProgressionsgraense");

  /** " (foreløbig sats)" while `skat.askLoft` is provisional in the shown year. */
  const ASK_FORELOEBIG = foreloebigMarkering(aar, "skat.askLoft");

  /** Metadata-beskrivelsen, der både `description` og `metaDescription` læser. */
  function aktieskatBeskrivelse(): string {
    const start =
      `Beregn aktieskat ${aar}: ${AKTIE_SATS_LAV} under ${kr(AKTIE_GRAENSE)}${AKTIE_FORELOEBIG}, ` +
      `${AKTIE_SATS_HOEJ} over. Sammenlign frit depot vs. aktiesparekonto ` +
      `(ASK, ${ASK_SATS}). Se din skat og besparelse`;
    // The provisional marker in 2027 pushes the snippet past the 160 characters
    // a search result shows, so that year drops «gratis».
    const fuld = `${start} gratis.`;
    return fuld.length <= 160 ? fuld : `${start}.`;
  }

  /** Kort beskrivelse til Open Graph. */
  function aktieskatOgBeskrivelse(): string {
    return (
      `Beregn din aktieskat gratis. Sammenlign frit depot ` +
      `(${AKTIE_SATS_KOMPAKT}/${AKTIE_SATS_HOEJ_KOMPAKT}) med ` +
      `aktiesparekonto (${ASK_SATS}).`
    );
  }

  /** Schema-beskrivelsen til `CalculatorSchema`. */
  function aktieskatSchemaBeskrivelse(): string {
    return (
      `Beregn skat på aktieindkomst i ${aar}. Sammenlign frit depot ` +
      `(${AKTIE_SATS_KOMPAKT}/${AKTIE_SATS_HOEJ_KOMPAKT}) med ` +
      `aktiesparekonto (${ASK_SATS}).`
    );
  }

  /**
   * De otte beløb og procenter, sidens brødtekst skriver — de fem, `page.tsx`
   * før skrev i hånden, plus de tre, der kun står i sætninger om forskellen.
   */
  function aktieskatFaqItems(): { question: string; answer: string }[] {
    return [
      {
        question: `Hvor meget skat betaler jeg af aktiegevinst i ${aar}?`,
        answer:
          `I ${aar} beskattes aktieindkomst i frit depot med ${AKTIE_SATS_LAV} af de ` +
          `første ${kr(AKTIE_GRAENSE)}${AKTIE_FORELOEBIG} (${kr(AKTIE_GRAENSE_AEGTEPAR)} for ægtepar) ` +
          `og ${AKTIE_SATS_HOEJ} af beløb derover. I en aktiesparekonto (ASK) er ` +
          `satsen kun ${ASK_SATS}.`,
      },
      {
        question: "Hvad er forskellen på frit depot og aktiesparekonto?",
        answer:
          `I frit depot beskattes du ved realisationsbeskatning ` +
          `(${AKTIE_SATS_KOMPAKT}/${AKTIE_SATS_HOEJ_KOMPAKT} når du sælger). I en aktiesparekonto (ASK) beskattes du med ${ASK_SATS} ` +
          `lagerbeskatning (skat af urealiserede gevinster årligt). ASK har max ` +
          `indskud på ${kr(ASK_LOFT)}${ASK_FORELOEBIG} i ${aar}.`,
      },
      {
        question: `Hvad er progressionsgrænsen for aktieskat i ${aar}?`,
        answer:
          `Progressionsgrænsen er ${kr(AKTIE_GRAENSE)}${AKTIE_FORELOEBIG} i ${aar}. Aktieindkomst ` +
          `under denne grænse beskattes med ${AKTIE_SATS_LAV}, og beløb over ` +
          `grænsen beskattes med ${AKTIE_SATS_HOEJ}. For ægtepar er grænsen ` +
          `${kr(AKTIE_GRAENSE_AEGTEPAR)}${AKTIE_FORELOEBIG} samlet.`,
      },
      {
        question: "Kan jeg modregne tab i aktiegevinster?",
        answer:
          "Ja, tab på aktier kan modregnes i gevinster. Har du et nettotab, kan " +
          "det fremføres til modregning i fremtidige aktiegevinster. Tab i frit " +
          "depot kan kun modregnes i gevinster fra frit depot.",
      },
      {
        question: "Hvad er lagerbeskatning?",
        answer:
          `Lagerbeskatning betyder at du betaler skat af årets urealiserede ` +
          `gevinst — altså stigningen i værdi, selv om du ikke har solgt. ` +
          `Aktiesparekontoen bruger lagerbeskatning med en sats på ${ASK_SATS}.`,
      },
      {
        question: "Hvornår skal jeg betale aktieskat?",
        answer:
          "For frit depot betaler du skat i det år du sælger aktierne " +
          "(realisationsbeskatning). For ASK betaler du skat årligt af årets " +
          "værdistigning (lagerbeskatning). Skatten indberettes automatisk af din bank.",
      },
    ];
  }

  return {
    AKTIE_GRAENSE,
    AKTIE_GRAENSE_AEGTEPAR,
    AKTIE_SATS_LAV,
    AKTIE_SATS_HOEJ,
    ASK_SATS,
    AKTIE_SATS_KOMPAKT,
    AKTIE_SATS_HOEJ_KOMPAKT,
    ASK_LOFT,
    aktieskatBeskrivelse,
    aktieskatOgBeskrivelse,
    aktieskatSchemaBeskrivelse,
    aktieskatFaqItems,
  };
}

/** The shown year (`AKTIVT_AAR`). */
export const {
  AKTIE_GRAENSE,
  AKTIE_GRAENSE_AEGTEPAR,
  AKTIE_SATS_LAV,
  AKTIE_SATS_HOEJ,
  ASK_SATS,
  AKTIE_SATS_KOMPAKT,
  AKTIE_SATS_HOEJ_KOMPAKT,
  ASK_LOFT,
  aktieskatBeskrivelse,
  aktieskatOgBeskrivelse,
  aktieskatSchemaBeskrivelse,
  aktieskatFaqItems,
} = aktieskatFor();
