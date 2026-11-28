/**
 * Danish copy for the currency pair pages, built from the rate data so no
 * rate is ever typed into the text. Kept apart from `valuta.ts` (the maths)
 * so the wording can change without touching the calculation tests.
 */
import {
  findValuta,
  formatBeloeb,
  formatKurs,
  formatKursDato,
  KURS_FAKTA,
  kursMellem,
  type KursData,
  type ValutaPar,
} from "./valuta";

const navn = (kode: string) => findValuta(kode)?.kortNavn ?? kode;

export function kildeKort(kilde: KursData["kilde"]): string {
  return kilde === "nationalbanken" ? "Nationalbanken" : kilde === "ecb" ? "ECB" : "vejledende kurs";
}

/** Static metadata: no rate in it, so the title does not change every day. */
export function parMetadata(par: ValutaPar): { title: string; description: string; h1: string } {
  const fra = navn(par.fra);
  const til = navn(par.til);
  return {
    title: `${par.fra} til ${par.til}: dagens kurs og omregner`,
    description: `Omregn ${fra} til ${til} med Nationalbankens kurs. Se typiske beløb i en tabel og kursen de seneste 30 dage.`,
    h1: `${par.fra} til ${par.til}`,
  };
}

/** "Hvad er 100 SEK i DKK?": the amount that makes sense for the pair. */
export function eksempelBeloeb(par: ValutaPar, kursData: KursData): number {
  const k = kursMellem(par.fra, "DKK", kursData.kurser) ?? 1;
  return k >= 2 ? 100 : 1000;
}

/**
 * The particular thing worth knowing about each currency. Facts only (how
 * the rate is set), no rates; the rates come from the data.
 */
const VALUTA_NOTE: Record<string, string> = {
  EUR: `Kronen er bundet til euroen gennem fastkurspolitikken. Nationalbanken holder kursen tæt på centralkursen på ${formatKurs(KURS_FAKTA.centralkursEur)} kr. pr. euro, så kursen flytter sig kun i små decimaler fra dag til dag.`,
  SEK: "Den svenske krone flyder frit over for både euro og dansk krone. Kursen kan derfor flytte sig flere procent på en måned, og en tur over Øresund kan blive billigere eller dyrere alt efter hvornår du veksler.",
  NOK: "Den norske krone flyder frit og følger ofte olieprisen og renten i Norge. Kursen kan svinge flere procent på få uger.",
  USD: "Dollaren flyder frit over for euroen og dermed også over for kronen. Kursen bevæger sig med renten i USA og uroen på de finansielle markeder.",
  GBP: "Det britiske pund flyder frit over for euroen og kronen og bevæger sig med Bank of Englands rente og nyheder om britisk økonomi.",
};

export function valutaNote(par: ValutaPar): string | null {
  const fremmed = par.fra === "DKK" ? par.til : par.fra;
  return VALUTA_NOTE[fremmed] ?? null;
}

export function parFaq(par: ValutaPar, kursData: KursData): Array<{ question: string; answer: string }> {
  const kurs = kursMellem(par.fra, par.til, kursData.kurser);
  const omvendt = kursMellem(par.til, par.fra, kursData.kurser);
  if (kurs === null || omvendt === null) return [];
  const b = eksempelBeloeb(par, kursData);
  const dato = formatKursDato(kursData.dato);
  const kilde = kildeKort(kursData.kilde);
  const fra = navn(par.fra);
  const til = navn(par.til);
  return [
    {
      question: `Hvad er ${b.toLocaleString("da-DK")} ${par.fra} i ${par.til}?`,
      answer: `${b.toLocaleString("da-DK")} ${par.fra} svarer til ${formatBeloeb(b * kurs)} ${par.til} med kursen fra ${kilde} den ${dato}. Banker og kortudstedere lægger typisk et gebyr eller en kursmargin oveni.`,
    },
    {
      question: `Hvordan regner jeg ${fra} om til ${til}?`,
      answer: `Gang beløbet i ${par.fra} med kursen ${formatKurs(kurs)}. Skal du den anden vej, dividerer du med kursen, eller ganger med ${formatKurs(omvendt)}.`,
    },
    {
      question: "Hvor kommer kursen fra?",
      answer: `Vi bruger Danmarks Nationalbanks officielle kurser. De fastsættes hver bankdag kl. ${KURS_FAKTA.fastsaettesKl} og offentliggøres omkring kl. ${KURS_FAKTA.offentliggoeresKl}. Kurshistorikken er Den Europæiske Centralbanks referencekurser (ECB), som fastsættes på samme telekonference. Svarer Nationalbanken ikke, bruger vi også ECB's kurs for i dag.`,
    },
    {
      question: "Er det den kurs, jeg får i banken?",
      answer: "Nej. Det er midtkursen mellem køb og salg. Når du veksler kontanter eller betaler med kort i udlandet, lægger banken et tillæg til. Vælg altid at betale i den lokale valuta, når terminalen spørger, for omregning i kroner på stedet er næsten altid dyrere.",
    },
  ];
}
