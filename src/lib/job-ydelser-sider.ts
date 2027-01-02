/**
 * Page data (titles, descriptions, FAQ, schema) for the job and benefit pages:
 * /opsigelsesvarsel, /fratraedelsesgodtgoerelse, /fleksjob, /foertidspension
 * and /tidlig-pension. Spread into the Danish pages in `page-data.ts`.
 *
 * Every amount is read from the rate files for the requested year,
 * and provisional amounts carry `foreloebigMarkering`.
 */
import { AKTIVT_AAR } from "./aktivt-aar";
import { fleksTilskudBortfaldVed } from "./fleksjob";
import { foertidspensionBortfald } from "./foertidspension";
import { OPSIGELSESVARSEL_TABEL } from "./opsigelse";
import type { PageData } from "./page-data";
import { foreloebigMarkering, satserFor } from "./satser";
import { anciennitetsKrav } from "./tidlig-pension";

const kr = (n: number) => Math.round(n).toLocaleString("da-DK");
const pct = (andel: number) => `${Math.round(andel * 100)} %`;

/** Values the pages and the page data share, for the year the site shows. */
export function jobYdelserTal(aar: number = AKTIVT_AAR) {
  const s = satserFor(aar);
  const fp = s.foertidspension;
  const tp = s.tidligPension;
  const fj = s.fleksjob;
  const krav = (foedt: string) => anciennitetsKrav(foedt)!.krav;
  return {
    aar,
    fp,
    tp,
    fj,
    fr: s.fratraedelse,
    fpEnligMaaned: fp.fuldEnlig / 12,
    fpSamlevendeMaaned: fp.fuldSamlevende / 12,
    fpBortfaldEnlig: foertidspensionBortfald(fp, "enlig"),
    fpBortfaldPartnerPensionist: foertidspensionBortfald(fp, "partnerPensionist"),
    fpBortfaldPartnerIkkePensionist: foertidspensionBortfald(fp, "partnerIkkePensionist"),
    fjBortfald: fleksTilskudBortfaldVed(fj),
    fjMarkering: foreloebigMarkering(aar, "fleksjob.loenindtaegtsGraense"),
    kravLaveste: krav("1960-06-15"),
    kravFireAar: krav("1964-06-15"),
    amBidrag: s.skat.amBidrag,
  };
}

const VARSEL_MAX = OPSIGELSESVARSEL_TABEL[OPSIGELSESVARSEL_TABEL.length - 1].varsel;

const side = (o: Omit<PageData, "category" | "breadcrumbCategory" | "breadcrumbCategoryHref" | "schemaCategory">): PageData => ({
  ...o,
  category: "Økonomi",
  breadcrumbCategory: "Økonomi",
  breadcrumbCategoryHref: "/kategori/oekonomi",
  schemaCategory: "FinanceApplication",
});

/** The job and benefit pages with the amounts of the rate year `aar`. */
export function jobYdelserSiderFor(aar: number = AKTIVT_AAR): Record<string, PageData> {
  const T = jobYdelserTal(aar);
  const A = aar;
  const [K1, K2, K3] = T.kravLaveste;

  return {
  opsigelsesvarsel: side({
    slug: "opsigelsesvarsel",
    title: "Opsigelsesvarsel: beregn din sidste arbejdsdag",
    description:
      "Beregn dit opsigelsesvarsel efter funktionærloven ud fra din ansættelsesdato og opsigelsesdatoen. Se din fratrædelsesdag, og hvornår varslet stiger.",
    metaTitle: "Opsigelsesvarsel: beregn varsel og sidste arbejdsdag",
    metaDescription:
      "Beregn dit opsigelsesvarsel efter funktionærloven: varsel fra arbejdsgiver og medarbejder, sidste arbejdsdag, prøvetid og 120-dages-reglen.",
    keywords: [
      "opsigelsesvarsel",
      "opsigelsesvarsel beregner",
      "opsigelsesvarsel funktionær",
      "opsigelsesvarsel funktionærloven",
      "opsigelse fra arbejdsgiver",
      "opsigelsesvarsel ved egen opsigelse",
      "120-dages-reglen",
      "opsigelse i prøvetid",
    ],
    ogTitle: "Opsigelsesvarsel efter funktionærloven",
    ogDescription: "Se dit varsel og din sidste arbejdsdag ud fra ansættelses- og opsigelsesdato.",
    schemaName: "Opsigelsesvarsel beregner",
    schemaDescription: "Beregn opsigelsesvarsel og fratrædelsesdag efter funktionærlovens § 2.",
    faqItems: [
      {
        question: "Hvad er mit opsigelsesvarsel som funktionær?",
        answer: `Opsiger arbejdsgiveren dig, er varslet 1 måned, hvis du fratræder inden 6 måneders ansættelse, og derefter 3 måneder. Bliver du opsagt efter 5 måneder, kan 1 måneds varsel ikke nå at løbe ud inden 6 måneder, så varslet er allerede 3 måneder. Det stiger med 1 måned for hvert tredje ansættelsesår til højst ${VARSEL_MAX}. Du fratræder altid ved udgangen af en måned.`,
      },
      {
        question: "Hvorfor stiger varslet allerede efter 2 år og 9 måneder?",
        answer:
          "Varslet skal kunne løbe ud inden for den periode, det gælder for. Bliver du opsagt efter 2 år og 9 måneder, ville fratrædelsen med 3 måneders varsel falde efter 3 års ansættelse, og så gælder 4 måneder. Det samme sker ved 5 år og 8 måneder og 8 år og 7 måneder.",
      },
      {
        question: "Hvor langt er varslet, hvis jeg selv siger op?",
        answer:
          "Som funktionær siger du op med 1 måneds varsel til udgangen af en måned, uanset hvor længe du har været ansat. Din kontrakt kan aftale et længere varsel, men så skal arbejdsgiverens varsel forlænges tilsvarende.",
      },
      {
        question: "Hvad er opsigelsesvarslet i prøvetiden?",
        answer:
          "Er det aftalt skriftligt, at du er på prøve i højst 3 måneder, kan arbejdsgiveren opsige dig med 14 dages varsel. Opsigelsen skal gives inden prøvetiden slutter, men fratrædelsen må gerne ligge efter. Opsiger arbejdsgiveren dig senere, gælder det almindelige varsel.",
      },
      {
        question: "Hvad er 120-dages-reglen?",
        answer:
          "Står den i din kontrakt, kan arbejdsgiveren opsige dig med 1 måneds varsel, når du har haft 120 sygedage med løn inden for 12 måneder. Opsigelsen skal ske lige efter den 120. sygedag, mens du stadig er syg.",
      },
      {
        question: "Hvornår skal opsigelsen være givet?",
        answer:
          "Senest den sidste dag i måneden, før varslet begynder. Bliver du opsagt den 15. november med 3 måneders varsel, løber varslet fra 1. december, og din sidste arbejdsdag er 28. eller 29. februar.",
      },
    ],
  }),

  fratraedelsesgodtgoerelse: side({
    slug: "fratraedelsesgodtgoerelse",
    title: `Fratrædelsesgodtgørelse ${A}: beregn beløb og skat`,
    description: `Beregn din fratrædelsesgodtgørelse efter funktionærloven: 1 måneds løn efter 12 år og 3 måneders løn efter 17 år. De første ${kr(T.fr.skattefriBundgraense)} kr. er skattefri.`,
    metaTitle: `Fratrædelsesgodtgørelse ${A}: beregn beløb og skat`,
    metaDescription: `Beregn fratrædelsesgodtgørelse efter funktionærlovens § 2 a: 1 måneds løn efter 12 år, 3 måneder efter 17 år. Se skatten og de ${kr(T.fr.skattefriBundgraense)} kr. skattefrit.`,
    keywords: [
      "fratrædelsesgodtgørelse",
      "fratrædelsesgodtgørelse beregner",
      "fratrædelsesgodtgørelse skat",
      "fratrædelsesgodtgørelse funktionærloven",
      "fratrædelsesgodtgørelse 12 år",
      "fratrædelsesgodtgørelse 17 år",
      `fratrædelsesgodtgørelse ${A}`,
    ],
    ogTitle: `Fratrædelsesgodtgørelse ${A}`,
    ogDescription: "Se om du har ret til godtgørelse efter 12 eller 17 år, og hvad du får efter skat.",
    schemaName: "Fratrædelsesgodtgørelse beregner",
    schemaDescription: "Beregn fratrædelsesgodtgørelse efter funktionærlovens § 2 a og skatten efter ligningslovens § 7 U.",
    faqItems: [
      {
        question: "Hvornår har jeg ret til fratrædelsesgodtgørelse?",
        answer:
          "Når du er funktionær og bliver opsagt efter 12 eller 17 års uafbrudt ansættelse i samme virksomhed. Du får 1 måneds løn efter 12 år og 3 måneders løn efter 17 år. Det samme gælder ved en uberettiget bortvisning.",
      },
      {
        question: "Tæller ancienniteten ved opsigelsen eller ved fratrædelsen?",
        answer:
          "Ved fratrædelsen. Har du 11 år og 10 måneder, når du bliver opsagt, kan opsigelsesvarslet bringe dig over 12 år, og så har du ret til godtgørelsen.",
      },
      {
        question: "Får jeg fratrædelsesgodtgørelse, hvis jeg selv siger op?",
        answer:
          "Nej, ikke efter funktionærloven. Godtgørelsen gælder kun, når arbejdsgiveren opsiger dig eller bortviser dig uberettiget. En overenskomst eller en fratrædelsesaftale kan give mere.",
      },
      {
        question: "Mister jeg godtgørelsen, hvis jeg går på pension?",
        answer:
          "Nej. Tidligere bortfaldt godtgørelsen, hvis du ved fratrædelsen gik på alderspension fra arbejdsgiverens pensionsordning. Den undtagelse er ophævet, og funktionærlovens § 2 a gælder nu, uanset om du går på folkepension eller alderspension.",
      },
      {
        question: "Hvor meget skat skal jeg betale af fratrædelsesgodtgørelse?",
        answer: `De første ${kr(T.fr.skattefriBundgraense)} kr. om året er skattefri efter ligningslovens § 7 U. Af resten betaler du ${pct(T.amBidrag)} AM-bidrag og almindelig A-skat, så den skattepligtige del beskattes som løn.`,
      },
      {
        question: "Hvad tæller med i månedslønnen?",
        answer:
          "Den løn, du har på fratrædelsestidspunktet, inklusive faste tillæg, arbejdsgiverens pensionsbidrag og værdien af faste personalegoder som fri bil og telefon.",
      },
      {
        question: "Er det det samme som godtgørelse for usaglig opsigelse?",
        answer:
          "Nej. Godtgørelsen for en urimelig opsigelse efter funktionærlovens § 2 b er noget andet og kan komme oveni. Den kræver mindst 1 års ansættelse og fastsættes efter en konkret vurdering.",
      },
    ],
  }),

  fleksjob: side({
    slug: "fleksjob",
    title: `Fleksjob beregner ${A}: løn og fleksløntilskud`,
    description: `Beregn din løn i fleksjob i ${A}: løn fra arbejdsgiveren for de timer, du arbejder, plus fleksløntilskud fra kommunen. Højeste tilskud er ${kr(T.fj.maksTilskudMaaned)} kr. om måneden.`,
    metaTitle: `Fleksjob beregner ${A}: løn og fleksløntilskud`,
    metaDescription: `Beregn løn i fleksjob ${A}: løn fra arbejdsgiveren plus fleksløntilskud på op til ${kr(T.fj.maksTilskudMaaned)} kr. om måneden. Se din samlede indkomst før skat.`,
    keywords: [
      "fleksjob",
      "fleksjob beregner",
      "fleksjob løn",
      "fleksløntilskud",
      `fleksløntilskud ${A}`,
      "beregn fleksjob",
      "fleksjob timer",
      "fleksjob løn efter skat",
    ],
    ogTitle: `Fleksjob beregner ${A}`,
    ogDescription: "Se løn og fleksløntilskud, når du arbejder i fleksjob.",
    schemaName: `Fleksjob beregner ${A}`,
    schemaDescription: "Beregn samlet månedsindkomst i fleksjob: løn for præsterede timer plus fleksløntilskud.",
    faqItems: [
      {
        question: "Hvordan beregnes løn i fleksjob?",
        answer: `Arbejdsgiveren betaler løn for de timer, du arbejder. Kommunen betaler fleksløntilskud oveni. Tilskuddet starter ved ${kr(T.fj.maksTilskudMaaned)} kr. om måneden i ${A} og nedsættes efter din løn.`,
      },
      {
        question: "Hvor meget nedsættes fleksløntilskuddet?",
        answer: `Med ${pct(T.fj.nedsaettelseLav)} af din løn inkl. pension op til ${kr(T.fj.loenindtaegtsGraense)} kr. om måneden${T.fjMarkering} og ${pct(T.fj.nedsaettelseHoej)} af lønnen over grænsen. Løn og tilskud kan tilsammen højst blive den fuldtidsløn, stillingen har.`,
      },
      {
        question: `Hvad er det højeste fleksløntilskud i ${A}?`,
        answer: `${kr(T.fj.maksTilskudMaaned)} kr. om måneden før skat. Det svarer til ${pct(T.fj.maksTilskudAndelAfDagpenge)} af den højeste dagpengesats, og det får du kun, hvis du ikke har nogen løn.`,
      },
      {
        question: "Trækkes der ATP af fleksløntilskuddet?",
        answer: `Ja. Kommunen trækker et ATP-bidrag på ${pct(T.fj.atpPct)} af tilskuddet, dog højst ${kr(T.fj.atpMaks)} kr. om måneden.`,
      },
      {
        question: "Bliver tilskuddet beregnet ud fra lønnen samme måned?",
        answer:
          "Nej. Kommunen beregner tilskuddet ud fra lønnen måneden før og udbetaler bagud. Ændrer din løn sig, reguleres tilskuddet den følgende måned.",
      },
      {
        question: "Kan jeg få fleksløntilskud ved høj løn?",
        answer: `Tilskuddet falder til 0 kr., når lønnen inkl. pension når ca. ${kr(T.fjBortfald)} kr. om måneden${T.fjMarkering}.`,
      },
    ],
  }),

  foertidspension: side({
    slug: "foertidspension",
    title: `Førtidspension ${A}: satser og beregner`,
    description: `Førtidspension ${A}: ${kr(T.fpEnligMaaned)} kr. om måneden for enlige og ${kr(T.fpSamlevendeMaaned)} kr. for gifte og samlevende før skat. Beregn, hvordan din og din partners indkomst modregnes.`,
    metaTitle: `Førtidspension ${A}: satser og beregner`,
    metaDescription: `Førtidspension ${A}: ${kr(T.fpEnligMaaned)} kr. om måneden for enlige og ${kr(T.fpSamlevendeMaaned)} kr. for gifte før skat. Beregn modregning af indkomst.`,
    keywords: [
      "førtidspension",
      `førtidspension ${A}`,
      `førtidspension sats ${A}`,
      "førtidspension beregner",
      "førtidspension modregning",
      "førtidspension gift",
      "førtidspension efter skat",
      "hvor meget får man i førtidspension",
    ],
    ogTitle: `Førtidspension ${A}: satser og beregner`,
    ogDescription: "Se satserne og beregn, hvordan indkomst nedsætter din førtidspension.",
    schemaName: `Førtidspension beregner ${A}`,
    schemaDescription: "Beregn førtidspension efter modregning af egen og partnerens indkomst.",
    faqItems: [
      {
        question: `Hvor meget får man i førtidspension i ${A}?`,
        answer: `Som enlig ${kr(T.fpEnligMaaned)} kr. og som gift eller samlevende ${kr(T.fpSamlevendeMaaned)} kr. om måneden før skat. Det er ${kr(T.fp.fuldEnlig)} og ${kr(T.fp.fuldSamlevende)} kr. om året.`,
      },
      {
        question: "Hvor meget må jeg tjene ved siden af førtidspension?",
        answer: `Som enlig kan du have ${kr(T.fp.fradragEnlig)} kr. om året i indkomst, uden at pensionen bliver sat ned. Derefter nedsættes pensionen med ${kr(T.fp.nedsaettelsePct * 100)} kr. for hver 100 kr., og den er væk ved ${kr(T.fpBortfaldEnlig)} kr.`,
      },
      {
        question: "Hvordan påvirker min ægtefælles indkomst min førtidspension?",
        answer: `Din partners løn tæller ikke. Partnerens anden indkomst tæller, men kun over ${kr(T.fp.fradragPartnerIkkePensionist)} kr. og højst med ${kr(T.fp.maksPartnerIkkePensionist)} kr., når partneren ikke er pensionist. Jeres fælles fradrag er ${kr(T.fp.fradragSamlevende)} kr. om året.`,
      },
      {
        question: "Hvad hvis min partner også er pensionist?",
        answer: `Så nedsættes pensionen kun med ${kr(T.fp.nedsaettelsePctPartnerPension * 100)} kr. for hver 100 kr. over ${kr(T.fp.fradragSamlevende)} kr., og højst ${kr(T.fp.maksPartnerPensionist)} kr. af partnerens indkomst tæller. Pensionen er væk ved en samlet indkomst på ${kr(T.fpBortfaldPartnerPensionist)} kr.`,
      },
      {
        question: "Er førtidspension skattepligtig?",
        answer:
          "Ja. Førtidspension er personlig indkomst, og du betaler almindelig skat af den, men ikke AM-bidrag. Du kan få boligstøtte oveni, hvis du bor til leje.",
      },
      {
        question: "Gælder beregningen også gammel førtidspension fra før 2003?",
        answer:
          "Nej. Førtidspension tilkendt før 1. januar 2003 har andre satser og regler. Beregneren her gælder førtidspension tilkendt fra 2003.",
      },
    ],
  }),

  "tidlig-pension": side({
    slug: "tidlig-pension",
    title: `Tidlig pension (Arne-pension) ${A}: beregner`,
    description: `Se om du kan gå på tidlig pension 1 til 4 år før folkepensionsalderen ud fra din fødselsdato og dine år på arbejdsmarkedet. Beregn, hvornår du kan gå, og hvad du får. Op til ${kr(T.tp.maanedsbeloeb)} kr. om måneden.`,
    metaTitle: `Tidlig pension (Arne-pension) ${A}: beregner`,
    metaDescription: `Kan du gå på Arne-pension? Se kravet til anciennitet, hvornår du kan gå, og hvad du får: op til ${kr(T.tp.maanedsbeloeb)} kr. om måneden før skat i ${A}.`,
    keywords: [
      "tidlig pension",
      "arne pension",
      "arnepension",
      "tidlig pension beregner",
      `tidlig pension ${A}`,
      `tidlig pension sats ${A}`,
      "tidlig pension anciennitet",
      "hvornår kan jeg gå på tidlig pension",
    ],
    ogTitle: `Tidlig pension (Arne-pension) ${A}`,
    ogDescription: "Se om din anciennitet giver ret til tidlig pension, og hvad du får.",
    schemaName: "Tidlig pension beregner",
    schemaDescription: "Beregn ret til tidlig pension (Arne-pension), startdato og udbetaling efter modregning.",
    faqItems: [
      {
        question: "Hvem kan få tidlig pension?",
        answer: `Du skal have været på arbejdsmarkedet længe. Er du født fra 1. juli 1955 til 1962, giver ${K1} år ret til 1 år før folkepensionsalderen, ${K2} år til 2 år og ${K3} år til 3 år. For årgang 1966 og senere er kravet højere.`,
      },
      {
        question: "Hvad gælder, hvis jeg er født i 1963, 1964 eller 1965?",
        answer: `Fra 1. januar 2027 kan du få op til 4 års tidlig pension og gå, når du er 64. Det kræver ${T.kravFireAar[3]} års anciennitet. ${T.kravFireAar[2]} år giver 3 år, ${T.kravFireAar[1]} år giver 2 år, og ${T.kravFireAar[0]} år giver 1 år. Ancienniteten gøres op, når du fylder 61.`,
      },
      {
        question: "Hvad får man i tidlig pension?",
        answer: `Op til ${kr(T.tp.maanedsbeloeb)} kr. om måneden før skat i ${A}. Det nedsættes, hvis du arbejder ved siden af, eller hvis du har en stor pensionsopsparing.`,
      },
      {
        question: "Hvor meget må jeg tjene ved siden af tidlig pension?",
        answer: `${kr(T.tp.bundfradragArbejde)} kr. om året inkl. AM-bidrag, uden at pensionen bliver sat ned. Af det, du tjener derover, trækkes ${pct(T.tp.arbejdeNedsaettelsePct)} fra pensionen.`,
      },
      {
        question: "Hvordan påvirker min pensionsopsparing tidlig pension?",
        answer: `Udbetaling Danmark regner ${pct(T.tp.depotAfkastPct)} af dine pensionsdepoter og ${pct(T.tp.livsvarigAndel)} af livsvarige pensioner som en årlig ydelse. Det, der ligger over ${kr(T.tp.bundfradragPensionsformue)} kr. om året, trækkes fra. Din partners indkomst og formue tæller ikke.`,
      },
      {
        question: "Hvornår kan jeg søge om tidlig pension?",
        answer:
          "Når du er 6 år eller mindre fra folkepensionsalderen. Er du født i 1963, 1964, 1965, 1967 eller 1968, kan du søge 7 år før. Du søger hos Udbetaling Danmark på borger.dk.",
      },
      {
        question: "Hvad tæller som anciennitet?",
        answer:
          "Arbejde som lønmodtager og selvstændig fra du fyldte 16. Perioder på barsel og med visse offentlige ydelser tæller også med. Kun hele år tæller, og Udbetaling Danmark gør ancienniteten op ud fra blandt andet dine ATP-indbetalinger.",
      },
    ],
  }),
};
}

/** The shown year (`AKTIVT_AAR`). */
export const JOB_YDELSER_SIDER: Record<string, PageData> = jobYdelserSiderFor();
