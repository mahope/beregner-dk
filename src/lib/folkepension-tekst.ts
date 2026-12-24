/**
 * Copy for /folkepension and /aeldrecheck: titles, descriptions, FAQ and the
 * worked examples. Every amount is read from `satserFor(aar)` and the
 * calculations in `folkepension.ts` / `aeldrecheck.ts`, so the text cannot
 * drift from the calculator. Nothing here hardcodes a rate.
 */
import { beregnAeldrecheck, personligTillaegsprocent } from "./aeldrecheck";
import { beregnFolkepension, beregnSamletFolkepension } from "./folkepension";
import { foreloebigMarkering, satserFor } from "./satser";

const kr = (n: number) => Math.round(n).toLocaleString("da-DK");
const pct = (n: number) => `${(Math.round(n * 1000) / 10).toLocaleString("da-DK")} %`;

/** Rate groups behind the folkepension and ældrecheck amounts (not helbredstillæg). */
const PENSION_STIER = ["folkepension", "pensionstillaeg.tillaegsprocent", "pensionstillaeg.aeldrecheck"] as const;

/** Provisional marker for any folkepension or ældrecheck rate in `aar`. */
export function folkepensionForeloebig(aar: number): string {
  return foreloebigMarkering(aar, ...PENSION_STIER);
}

/** Provisional marker for the helbredstillæg wealth limit in `aar`. */
export function helbredstillaegForeloebig(aar: number): string {
  return foreloebigMarkering(aar, "pensionstillaeg.helbredstillaeg");
}

/** Example income for the worked example: ATP plus a labour-market pension. */
export const FOLKEPENSION_EKSEMPEL_INDKOMST = 150000;

/**
 * The worked example on the page: a single pensioner with
 * `FOLKEPENSION_EKSEMPEL_INDKOMST` kr. a year besides the folkepension.
 */
export function folkepensionEksempel(aar: number) {
  const s = satserFor(aar);
  const fp = beregnFolkepension(
    { samliv: "enlig", aarligIndkomst: FOLKEPENSION_EKSEMPEL_INDKOMST, samleverErPensionist: false },
    s.folkepension,
  );
  return {
    ...fp,
    indkomst: FOLKEPENSION_EKSEMPEL_INDKOMST,
    over: FOLKEPENSION_EKSEMPEL_INDKOMST - fp.graense.nedsaetningOver,
  };
}

/** Ældrecheck example: a couple with `indkomst` kr. together besides their pensions. */
export function aeldrecheckEksempel(aar: number, indkomst = 105000) {
  const s = satserFor(aar).pensionstillaeg;
  const tp = personligTillaegsprocent({ samliv: "samlevende", egenAndenIndkomst: indkomst }, s);
  const ae = beregnAeldrecheck({ samliv: "samlevende", egenAndenIndkomst: indkomst, formue: 0 }, s);
  return { indkomst, tp, beloeb: ae.beloeb, maks: s.aeldrecheck.maksBeloeb };
}

/** Change from the previous year, monthly, for "hvor meget stiger folkepensionen". */
export function folkepensionStigning(aar: number) {
  const nu = satserFor(aar);
  const foer = satserFor(aar - 1);
  if (foer.aar === nu.aar) return null;
  return {
    fra: foer.aar,
    enlig: nu.folkepension.iAlt.enlig - foer.folkepension.iAlt.enlig,
    samlevende: nu.folkepension.iAlt.samlevende - foer.folkepension.iAlt.samlevende,
    aeldrecheck: nu.pensionstillaeg.aeldrecheck.maksBeloeb - foer.pensionstillaeg.aeldrecheck.maksBeloeb,
  };
}

interface Faq {
  question: string;
  answer: string;
}

export interface FolkepensionSideTekst {
  title: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  schemaName: string;
  schemaDescription: string;
  faqItems: Faq[];
}

export function folkepensionSideTekst(aar: number): FolkepensionSideTekst {
  const s = satserFor(aar);
  const fp = s.folkepension;
  const ae = s.pensionstillaeg.aeldrecheck;
  const fl = folkepensionForeloebig(aar);
  const ek = folkepensionEksempel(aar);
  const fuld = beregnSamletFolkepension(
    { samliv: "enlig", samleverErPensionist: false, egenAndenIndkomst: 0, formue: 0 },
    aar,
  );
  const stigning = folkepensionStigning(aar);
  const g = fp.indkomstgraenser;
  return {
    title: `Folkepension ${aar}: beregn hvad du får`,
    description: `Se hvad du får i folkepension ${aar} før skat: grundbeløb, pensionstillæg efter din og din partners indkomst, og ældrecheck.`,
    metaTitle: `Folkepension ${aar}: beregn grundbeløb, tillæg og ældrecheck`,
    metaDescription: `Folkepension ${aar}: enlige får op til ${kr(fp.iAlt.enlig)} kr. og samlevende ${kr(fp.iAlt.samlevende)} kr. om måneden før skat${fl}. Beregn tillæg og ældrecheck.`,
    keywords: [
      "folkepension",
      `folkepension ${aar}`,
      "min pension",
      "hvad får jeg i folkepension",
      "pensionstillæg",
      `pensionstillæg ${aar}`,
      "grundbeløb folkepension",
      "folkepension beregner",
      "folkepension gift",
      `ældrecheck ${aar}`,
    ],
    ogTitle: `Folkepension ${aar}: hvad får du?`,
    ogDescription: `Beregn din folkepension ${aar}: grundbeløb, pensionstillæg og ældrecheck ud fra indkomst, samliv og formue.`,
    schemaName: `Folkepension ${aar} beregner`,
    schemaDescription: `Beregn folkepension ${aar} før skat: grundbeløb, pensionstillæg modregnet efter egen og partners indkomst, personlig tillægsprocent og ældrecheck.`,
    faqItems: [
      {
        question: `Hvad får jeg i folkepension ${aar}?`,
        answer: `Uden andre indkomster end løn får du ${kr(fp.iAlt.enlig)} kr. om måneden før skat som enlig og ${kr(fp.iAlt.samlevende)} kr. som gift eller samlevende i ${aar}${fl}. Det er grundbeløbet på ${kr(fp.grundbeloeb)} kr. plus pensionstillægget på ${kr(fp.tillaeg.enlig)} kr. (enlig) eller ${kr(fp.tillaeg.samlevende)} kr. (samlevende). Med fuld ældrecheck på ${kr(ae.maksBeloeb)} kr. får en enlig ${kr(fuld.aarligIAlt)} kr. for hele året.`,
      },
      {
        question: "Hvad sætter pensionstillægget ned?",
        answer: `Indkomster ud over løn: ATP, udbetalinger fra arbejdsmarkeds- og privat pension, renter og aktieindkomst, og en eventuel ægtefælles eller samlevers indkomst. Som enlig sættes tillægget ned med ${pct(g.enlig.pct)} af indkomsten over ${kr(g.enlig.nedsaetningOver)} kr. om året, og det forsvinder helt over ${kr(g.enlig.bortfaldOver)} kr. Grundbeløbet bliver aldrig sat ned af indkomst. Et eksempel: med ${kr(ek.indkomst)} kr. i pension ud over folkepensionen får en enlig ${kr(ek.iAlt)} kr. om måneden før skat.`,
      },
      {
        question: "Bliver min folkepension sat ned, hvis jeg arbejder?",
        answer: `Nej. Løn og anden arbejdsindkomst påvirker hverken grundbeløbet eller pensionstillægget. Lønnen over ${kr(s.pensionstillaeg.tillaegsprocent.arbejdsindkomstBundfradrag)} kr. om året tæller dog med i den personlige tillægsprocent, som afgør ældrecheck, helbredstillæg og varmetillæg.`,
      },
      {
        question: "Hvad betyder min ægtefælles indkomst?",
        answer: `Er I begge pensionister, lægges jeres indkomster sammen, og tillægget nedsættes med ${pct(g.samlevendeMedPensionist.pct)} over ${kr(g.samlevendeMedPensionist.nedsaetningOver)} kr. Er din ægtefælle eller samlever ikke pensionist, tæller kun ${pct(fp.samleverAndelMedRegel)} af hans eller hendes indkomst ud over løn med, men nedsættelsen er ${pct(g.samlevendeUdenPensionist.pct)}, og tillægget forsvinder over ${kr(g.samlevendeUdenPensionist.bortfaldOver)} kr.`,
      },
      {
        question: "Hvor meget stiger folkepensionen?",
        answer: stigning
          ? `Fra ${stigning.fra} til ${aar} stiger den fulde folkepension med ${kr(stigning.enlig)} kr. om måneden for enlige og ${kr(stigning.samlevende)} kr. for samlevende. Ældrechecken stiger med ${kr(stigning.aeldrecheck)} kr. Satserne reguleres hvert år 1. januar.`
          : `Satserne reguleres hvert år 1. januar. For ${aar} er den fulde folkepension ${kr(fp.iAlt.enlig)} kr. om måneden for enlige.`,
      },
      {
        question: "Hvornår bliver folkepensionen udbetalt?",
        answer: `Folkepension udbetales den sidste hverdag i måneden. Ældrechecken kommer én gang om året sammen med folkepensionen den sidste hverdag i januar.`,
      },
      {
        question: "Hvor kan jeg se min pension?",
        answer: "Din egen folkepension, dit pensionstillæg og din tillægsprocent står i brevet fra Udbetaling Danmark og i selvbetjeningen på borger.dk med MitID. Dine øvrige pensioner fra arbejdsmarkeds- og privat pension ser du samlet på PensionsInfo.dk.",
      },
      {
        question: "Skal jeg betale skat af folkepension?",
        answer: "Ja. Folkepension og ældrecheck er skattepligtig personlig indkomst, men der betales ikke AM-bidrag. Skatten trækkes efter dit skattekort, så beløbene på denne side er før skat.",
      },
    ],
  };
}

export function aeldrecheckSideTekst(aar: number): FolkepensionSideTekst {
  const s = satserFor(aar).pensionstillaeg;
  const ae = s.aeldrecheck;
  const tp = s.tillaegsprocent;
  const fl = foreloebigMarkering(aar, "pensionstillaeg.tillaegsprocent", "pensionstillaeg.aeldrecheck");
  const ek = aeldrecheckEksempel(aar);
  const stigning = folkepensionStigning(aar);
  return {
    title: `Ældrecheck ${aar}: beregn hvad du får`,
    description: `Beregn din ældrecheck ${aar} ud fra indkomst og formue. Se din personlige tillægsprocent, formuegrænsen og helbredstillægget.`,
    metaTitle: `Ældrecheck ${aar}: op til ${kr(ae.maksBeloeb)} kr. Beregn din ældrecheck`,
    metaDescription: `Ældrechecken ${aar} er op til ${kr(ae.maksBeloeb)} kr. før skat, hvis formuen er under ${kr(ae.formuegraense)} kr.${fl} Beregn din tillægsprocent og dit beløb.`,
    keywords: [
      "ældrecheck",
      `ældrecheck ${aar}`,
      `formuegrænse ældrecheck ${aar}`,
      "personlig tillægsprocent",
      "helbredstillæg",
      "hvornår udbetales ældrecheck",
      "ældrecheck beregner",
      "ældrecheck formue",
    ],
    ogTitle: `Ældrecheck ${aar}: hvor meget får du?`,
    ogDescription: `Beregn ældrecheck ${aar} ud fra din personlige tillægsprocent og din likvide formue 1. januar.`,
    schemaName: `Ældrecheck ${aar} beregner`,
    schemaDescription: `Beregn ældrecheck ${aar} før skat ud fra indkomst, samliv og likvid formue, med personlig tillægsprocent og helbredstillæg.`,
    faqItems: [
      {
        question: `Hvor meget er ældrechecken ${aar}?`,
        answer: `Op til ${kr(ae.maksBeloeb)} kr. før skat${fl}, både for enlige og for gifte og samlevende. Du får det fulde beløb, når din personlige tillægsprocent er 100, og tilsvarende mindre, når den er lavere.${stigning ? ` Det er ${kr(stigning.aeldrecheck)} kr. mere end i ${stigning.fra}.` : ""}`,
      },
      {
        question: `Hvad er formuegrænsen for ældrecheck ${aar}?`,
        answer: `Din og din eventuelle ægtefælles eller samlevers samlede likvide formue må 1. januar ${aar} ikke være over ${kr(ae.formuegraense)} kr.${fl} Grænsen er den samme for enlige og par, og ligger formuen over, får du ingen ældrecheck, uanset indkomst. Friværdi i boligen tæller som udgangspunkt ikke med.`,
      },
      {
        question: "Hvornår bliver ældrechecken udbetalt?",
        answer: `Den sidste hverdag i januar sammen med folkepensionen. Den udbetales automatisk, hvis du har oplyst din formue til Udbetaling Danmark. Har du ikke det, eller har din formue ændret sig, skal du give besked senest 31. juli. Beløb under ${kr(ae.mindsteUdbetaling)} kr. udbetales ikke.`,
      },
      {
        question: "Hvordan beregnes den personlige tillægsprocent?",
        answer: `Som enlig er den 100, hvis du har højst ${kr(tp.enlig.fradrag)} kr. om året ud over folkepensionen, og den falder ét procentpoint for hver ${kr(tp.enlig.kronerPrProcentpoint)} kr. over. For par er grænsen ${kr(tp.samlevende.fradrag)} kr. for jer tilsammen og ${kr(tp.samlevende.kronerPrProcentpoint)} kr. pr. procentpoint. Et eksempel: et par med ${kr(ek.indkomst)} kr. tilsammen ligger ${kr(ek.tp.overFradrag)} kr. over grænsen og får ${ek.tp.procent} %, altså ${kr(ek.beloeb)} kr. i ældrecheck.`,
      },
      {
        question: "Tæller løn med i ældrechecken?",
        answer: `Ja, din egen løn over ${kr(tp.arbejdsindkomstBundfradrag)} kr. om året tæller med i tillægsprocenten, selv om den ikke sætter folkepensionen ned. Din ægtefælles eller samlevers løn tæller ikke.`,
      },
      {
        question: "Hvad er helbredstillæg?",
        answer: `Et tillæg, der dækker op til ${pct(s.helbredstillaeg.maksDaekning)} af din egenbetaling til fx medicin, tandlæge og fysioterapi, ganget med din personlige tillægsprocent. Det kræver en tillægsprocent over 0 og en likvid formue på højst ${kr(s.helbredstillaeg.formuegraense)} kr.${helbredstillaegForeloebig(aar)} Du søger det hos din kommune via borger.dk, og det er skattefrit.`,
      },
      {
        question: "Skal jeg betale skat af ældrechecken?",
        answer: "Ja, ældrechecken er skattepligtig og beskattes sammen med folkepensionen. Beløbet her er før skat.",
      },
    ],
  };
}
