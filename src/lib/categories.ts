import { getCalculatorsByLocale } from "./calculator-list";
import { localizedPath } from "./locale-slugs";
import type { Locale } from "./i18n";
import { AKTIVE_SATSER, AKTIVT_BARSEL_AAR, AKTIVT_SATS_AAR, satserFor, satsStartDato } from "./satser";
import { boerneSatserFor } from "./borneungeydelse";

/**
 * The category copy quotes the year in force, not the shown year (`AKTIVT_AAR`):
 * barselsdagpenge switches later than the rest, on the first Monday in January.
 */
const BOERNE = boerneSatserFor(AKTIVT_SATS_AAR);
const SU = AKTIVE_SATSER.su;
const BARSEL = satserFor(AKTIVT_BARSEL_AAR).barsel;
const BARSEL_SKIFT =
  AKTIVT_BARSEL_AAR < AKTIVT_SATS_AAR
    ? ` Satserne for ${AKTIVT_SATS_AAR} gælder fra ${satsStartDato("barsel", AKTIVT_SATS_AAR).dag}. januar ${AKTIVT_SATS_AAR}.`
    : "";

export interface CategoryData {
  slug: string;
  name: string;
  title: string;
  metaDescription: string;
  description: string;
  keywords: string[];
  faqItems: { question: string; answer: string }[];
}

export interface BeregnerItem {
  title: string;
  description: string;
  href: string;
  category: string;
}

const kr = (value: number) => value.toLocaleString("da-DK");

export const beregnere: BeregnerItem[] = [
  { title: "Løn efter skat", description: "Se hvad du får udbetalt efter skat, AM-bidrag og pension", href: "/loen-efter-skat", category: "Økonomi" },
  { title: "Momsberegner", description: "Tillæg eller fratræk 25 % moms nemt og hurtigt", href: "/moms", category: "Økonomi" },
  { title: "Valutaomregner", description: "Omregn mellem DKK, EUR, USD og andre valutaer med Nationalbankens kurser", href: "/valuta", category: "Økonomi" },
  { title: "Renteberegner", description: "Beregn ydelse, rente og tilbagebetaling på lån", href: "/renteberegner", category: "Økonomi" },
  { title: "Renteprognose", description: "Se hvad et boliglån koster om 5, 10 og 30 år", href: "/renteprognose", category: "Økonomi" },
  { title: "Opsparingsberegner", description: "Beregn renters rente og se din opsparing vokse", href: "/opsparing", category: "Økonomi" },
  { title: "Rådighedsbeløb", description: "Beregn dit månedlige rådighedsbeløb", href: "/budget", category: "Økonomi" },
  { title: "Lønberegner", description: "Omregn mellem timeløn, månedsløn og årsløn", href: "/loen-konverter", category: "Økonomi" },
  { title: "Afkastberegner", description: "Beregn ROI og årligt afkast (CAGR)", href: "/afkast", category: "Økonomi" },
  { title: "Sparemål", description: "Hvor meget skal du spare op om måneden?", href: "/sparemaal", category: "Økonomi" },
  { title: "Lønstigning", description: "Beregn lønstigning i procent og kroner", href: "/loenstigning", category: "Økonomi" },
  { title: "Lön efter skatt", description: "Beräkna din nettolön efter skatt", href: "/lon-efter-skatt", category: "Økonomi" },
  { title: "Feriepenge", description: "Beregn hvor meget du har til gode i feriepenge", href: "/feriepenge", category: "Økonomi" },
  { title: "Dagpengeberegner", description: "Beregn hvad du kan få i dagpenge ved ledighed", href: "/dagpenge", category: "Økonomi" },
  { title: "Sygedagpenge", description: "Beregn sygedagpenge og se arbejdsgiverperiode", href: "/sygedagpenge", category: "Økonomi" },
  { title: "Opsigelsesvarsel", description: "Beregn varsel og sidste arbejdsdag efter funktionærloven", href: "/opsigelsesvarsel", category: "Økonomi" },
  { title: "Fratrædelsesgodtgørelse", description: "Beregn godtgørelse efter 12 og 17 år og skatten af den", href: "/fratraedelsesgodtgoerelse", category: "Økonomi" },
  { title: "Fleksjob", description: "Beregn løn og fleksløntilskud i fleksjob", href: "/fleksjob", category: "Økonomi" },
  { title: "Førtidspension", description: "Se satser og beregn modregning af indkomst", href: "/foertidspension", category: "Økonomi" },
  { title: "Tidlig pension", description: "Se om du kan gå på Arne-pension, og hvad du får", href: "/tidlig-pension", category: "Økonomi" },
  { title: "Pensionsberegner", description: "Beregn din fremtidige pension og folkepension", href: "/pension", category: "Økonomi" },
  { title: "Folkepension", description: "Beregn grundbeløb, pensionstillæg og ældrecheck", href: "/folkepension", category: "Økonomi" },
  { title: "Ældrecheck", description: "Beregn ældrecheck ud fra tillægsprocent og formue", href: "/aeldrecheck", category: "Økonomi" },
  { title: "Folkepensionsalder", description: "Se hvornår du kan gå på folkepension ud fra din fødselsdato", href: "/pensionsalder", category: "Økonomi" },
  { title: "Efterløn", description: "Beregn din efterløn og se hvornår du kan gå", href: "/efterloen", category: "Økonomi" },
  { title: "Rentefradrag", description: "Beregn din skattebesparelse på rentefradrag", href: "/rentefradrag", category: "Økonomi" },
  { title: "Arveafgift", description: "Beregn bo- og tillægsafgift ved arv", href: "/arveafgift", category: "Økonomi" },
  { title: "Gaveafgift", description: "Se hvor meget du må give afgiftsfrit, og beregn gaveafgiften", href: "/gaveafgift", category: "Økonomi" },
  { title: "Aktieskat", description: "Beregn skat på aktiegevinst — frit depot vs. ASK", href: "/aktieskat", category: "Økonomi" },
  { title: "Topskat Beregner", description: "Beregn om du betaler mellemskat eller topskat", href: "/topskat", category: "Økonomi" },
  { title: "Brutto/Netto Beregner", description: "Find bruttoløn ud fra ønsket udbetaling", href: "/brutto-netto", category: "Økonomi" },
  { title: "Boligstøtte", description: "Se standardmaksima og formuegrænser for boligstøtte", href: "/boligstoette", category: "Bolig" },
  { title: "Boligsikring", description: "Beregn boligsikring ud fra husleje og indkomst", href: "/boligsikring", category: "Bolig" },
  { title: "Bolån", description: "Beräkna månadskostnad för bolån", href: "/bolan", category: "Bolig" },
  { title: "Husleje Budget", description: "Find ud af hvad du har råd til i husleje", href: "/husleje", category: "Bolig" },
  { title: "Boliglån", description: "Beregn ydelse og omkostninger på dit boliglån", href: "/boliglaan", category: "Bolig" },
  { title: "Lånekapacitet", description: "Se hvor meget du kan låne til bolig ud fra indkomst og udbetaling", href: "/laanekapacitet", category: "Bolig" },
  { title: "Ejendomsværdiskat", description: `Beregn ejendomsværdiskat og grundskyld ${AKTIVT_SATS_AAR}`, href: "/ejendomsvaerdiskat", category: "Bolig" },
  { title: "Andelsbolig Beregner", description: "Beregn omkostninger ved køb af andelsbolig", href: "/andelsbolig", category: "Bolig" },
  { title: "Solcelle Beregner", description: "Beregn besparelse og tilbagebetalingstid for solceller", href: "/solceller", category: "Bolig" },
  { title: "Elpris i dag", description: "Se elprisen time for time i dag og i morgen og find de billigste timer", href: "/elpris-i-dag", category: "Bolig" },
  { title: "Låneberegner", description: "Beregn ydelse, sammenlign lån og se afdragsplan", href: "/laaneberegner", category: "Lån" },
  { title: "Billån", description: "Beregn månedlig ydelse og rente på billån", href: "/billaan", category: "Lån" },
  { title: "Forbrugslån", description: "Beregn ydelse og ÅOP på forbrugslån", href: "/forbrugslaan", category: "Lån" },
  { title: "Leasing Beregner", description: "Beregn leasingydelse og sammenlign med billån", href: "/leasing", category: "Lån" },
  { title: "Gældsfri Beregner", description: "Beregn din vej ud af gæld med lavine/snebold", href: "/gaeldsfri", category: "Lån" },
  { title: "BMI Beregner for voksne", description: "Beregn BMI for voksne ud fra vægt og højde", href: "/bmi", category: "Sundhed" },
  { title: "Kalorieberegner", description: "Beregn dit daglige kaloriebehov og makroer", href: "/kalorier", category: "Sundhed" },
  { title: "Vægttab Beregner", description: "Beregn kalorieunderskud for vægttab", href: "/vaegttab", category: "Sundhed" },
  { title: "Promilleberegner", description: "Anslå din alkoholpromille med Widmark-formlen", href: "/promille", category: "Sundhed" },
  { title: "Kropsfedtprocent", description: "Beregn din fedtprocent med U.S. Navy-metoden", href: "/kropsfedt", category: "Sundhed" },
  { title: "Rumfang", description: "Kasse, cylinder, kugle, kegle og pyramide i m³", href: "/rumfang", category: "Matematik" },
  { title: "Areal", description: "Cirkel, trekant, rektangel, trapez og flerkanter i m²", href: "/areal", category: "Matematik" },
  { title: "Omkreds", description: "Cirkel, kvadrat, rektangel, trekant og flerkanter i m", href: "/omkreds", category: "Matematik" },
  { title: "Retvinklet trekant", description: "Beregn hypotenuse, katete og vinkler med Pythagoras", href: "/retvinklet-trekant", category: "Matematik" },
  { title: "Idealvægt", description: "Devines og Hamwis formel for din højde", href: "/idealvaegt", category: "Sundhed" },
  { title: "1RM beregner", description: "Anslå dit maksimale løft (one-rep max)", href: "/1rm", category: "Sundhed" },
  { title: "Vandbehov", description: "Beregn dit daglige væskebehov", href: "/vandbehov", category: "Sundhed" },
  { title: "Skridt til km", description: "Omregn skridt til km, tid og kalorier", href: "/skridt", category: "Sundhed" },
  { title: "Kalorieforbrænding", description: "Forbrændte kalorier ved løb, cykling m.m.", href: "/motion-kalorier", category: "Sundhed" },
  { title: "Proteinbehov", description: "Beregn dit daglige proteinbehov efter aktivitetsniveau", href: "/proteinbehov", category: "Sundhed" },
  { title: "Protein i madvarer", description: "Protein pr. 100 g i æg, kylling og andre madvarer", href: "/protein-i-madvarer", category: "Sundhed" },
  { title: "Kulhydrater i madvarer", description: "Kulhydrat pr. 100 g i banan, kartoffel og andre madvarer", href: "/kulhydrater-i-madvarer", category: "Sundhed" },
  { title: "Salt i madvarer", description: "Natrium pr. 100 g i rugbrød, smør og skinke — omregnet til salt", href: "/salt-i-madvarer", category: "Sundhed" },
  { title: "Fiber i madvarer", description: "Fiber pr. 100 g i havregryn, rugbrød og andre madvarer", href: "/fiber-i-madvarer", category: "Sundhed" },
  { title: "Jern i madvarer", description: "Jern pr. 100 g i havregryn, spinat, æg og andre madvarer", href: "/jern-i-madvarer", category: "Sundhed" },
  { title: "Calcium i madvarer", description: "Calcium pr. 100 g i mælk, ost, yoghurt og andre madvarer", href: "/calcium-i-madvarer", category: "Sundhed" },
  { title: "Magnesium i madvarer", description: "Magnesium pr. 100 g i havregryn, spinat, banan og andre madvarer", href: "/magnesium-i-madvarer", category: "Sundhed" },
  { title: "Zink i madvarer", description: "Zink pr. 100 g i oksekød, havregryn, gouda og andre madvarer", href: "/zink-i-madvarer", category: "Sundhed" },
  { title: "Kalium i madvarer", description: "Kalium pr. 100 g i banan, kartoffel, avocado og andre madvarer", href: "/kalium-i-madvarer", category: "Sundhed" },
  { title: "Kolesterol i madvarer", description: "Kolesterol pr. 100 g i æg, ost, smør, kylling og fisk", href: "/kolesterol-i-madvarer", category: "Sundhed" },
  { title: "Jod i madvarer", description: "Jod pr. 100 g i torsk, mælk, æg og joderet salt", href: "/jod-i-madvarer", category: "Sundhed" },
  { title: "Fedt i madvarer", description: "Fedt pr. 100 g i æg, avocado og andre madvarer", href: "/fedt-i-madvarer", category: "Sundhed" },
  { title: "Sukker i madvarer", description: "Sukker pr. 100 g i banan, æble og andre madvarer", href: "/sukker-i-madvarer", category: "Sundhed" },
  { title: "Rygestop", description: "Se hvad du sparer på at holde op med at ryge", href: "/rygestop", category: "Sundhed" },
  { title: "Alkoholenheder", description: "Beregn antal genstande ud fra mængde og alkoholprocent", href: "/alkoholenheder", category: "Sundhed" },
  { title: "Børnepenge", description: `Se hvad du kan få i børne- og ungeydelse ${AKTIVT_SATS_AAR}`, href: "/boernepenge", category: "Familie" },
  { title: "Børnebidrag", description: "Beregn børnebidrag ud fra antal børn og din indkomst", href: "/boernebidrag", category: "Familie" },
  { title: "Barselsdagpenge", description: "Beregn barselsdagpenge og se orlovsperioder", href: "/barselsdagpenge", category: "Familie" },
  { title: "Barselsplanlægger", description: "Planlæg barsel uge for uge med kalender og økonomi", href: "/barselsplanlaegger", category: "Familie" },
  { title: "Terminsdato Beregner", description: "Beregn terminsdato og se graviditetsuge", href: "/termin", category: "Familie" },
  { title: "Ægløsningsberegner", description: "Find dine frugtbare dage og din ægløsning", href: "/aegloesning", category: "Familie" },
  { title: "Konfirmationsbudget", description: "Beregn budget for konfirmation med udgifter og gaver", href: "/konfirmation", category: "Familie" },
  { title: "Rejsebudget Beregner", description: "Beregn rejsebudget til populære destinationer", href: "/rejsebudget", category: "Hverdag" },
  { title: "Studielån Beregner", description: "Beregn tilbagebetaling af SU-lån", href: "/studielaan", category: "Uddannelse" },
  { title: "Bryllupsbudget", description: "Beregn komplet bryllupsbudget", href: "/bryllup", category: "Familie" },
  { title: "Skattefradrag Beregner", description: "Beregn alle skattefradrag samlet", href: "/skattefradrag", category: "Økonomi" },
  { title: "SU Beregner", description: "Beregn din SU og fribeløb baseret på din situation", href: "/su", category: "Uddannelse" },
  { title: "Timeprisberegner", description: "Find din timepris som freelancer eller selvstændig", href: "/timepris", category: "Erhverv" },
  { title: "Aldersberegner", description: "Beregn din præcise alder i år, måneder og dage", href: "/alder", category: "Hverdag" },
  { title: "Brændstofberegner", description: "Beregn pris for benzin, diesel eller el-bil", href: "/braendstof", category: "Hverdag" },
  { title: "Elbil vs. benzinbil", description: "Sammenlign driftsomkostninger for elbil og benzinbil", href: "/elbil", category: "Hverdag" },
  { title: "Lånetype", description: "Annuitetslån, serielån og stående lån side om side", href: "/laantype", category: "Økonomi" },
  { title: "Enhedspris", description: "Find den billigste vare pr. kilo, liter eller stk", href: "/enhedspris", category: "Hverdag" },
  { title: "Brokost Storebælt og Øresund", description: "Pris for at krydse Storebæltsbroen og Øresundsbroen", href: "/brokost", category: "Hverdag" },
  { title: "Portoberegner", description: "Beregn hvad et brev koster hos dao", href: "/porto", category: "Hverdag" },
  { title: "Rabatberegner", description: "Beregn pris efter rabat og se din besparelse", href: "/rabat", category: "Hverdag" },
  { title: "Befordringsfradrag", description: `Beregn dit kørselsfradrag ${AKTIVT_SATS_AAR} og se skattebesparelsen`, href: "/befordringsfradrag", category: "Økonomi" },
  { title: "Kørselsgodtgørelse", description: "Beregn skattefri kilometerpenge pr. tur, måned og år med statens takst", href: "/koerselsgodtgoerelse", category: "Økonomi" },
  { title: "Fartberegner", description: "Beregn fart, distance og tid — plus tempo i min/km", href: "/fart", category: "Hverdag" },
  { title: "Hjerterytme beregner", description: "Beregn max puls og dine fem træningszoner", href: "/hjerterytme", category: "Sundhed" },
  { title: "Hvor langt er jeg henne?", description: "Beregn din graviditetsuge ud fra den dato, du kender", href: "/graviditetsuge", category: "Familie" },
  { title: "Løbetidsberegner", description: "Beregn tempo i min/km og holdtider pr. kilometer", href: "/pace", category: "Hverdag" },
  { title: "Del regningen", description: "Fordel regningen ligeligt mellem flere personer", href: "/del-regning", category: "Hverdag" },
  { title: "Tilfældige værktøjer", description: "Lykkehjul, plat eller krone, terning og lodtrækning samlet", href: "/tilfaeldig", category: "Hverdag" },
  { title: "Lykkehjul", description: "Lav dit eget lykkehjul med navne eller valg, og drej", href: "/lykkehjul", category: "Hverdag" },
  { title: "Plat eller krone", description: "Kast en mønt online med præcis 50/50-chance", href: "/plat-eller-krone", category: "Hverdag" },
  { title: "Terning", description: "Slå med 1 til 6 terninger og se summen", href: "/terning", category: "Hverdag" },
  { title: "Lodtrækning", description: "Træk vindere blandt navne, eller et tilfældigt tal", href: "/lodtraekning", category: "Hverdag" },
  { title: "Elberegner", description: "Beregn dit elforbrug og se hvad dine apparater koster", href: "/elberegner", category: "Hverdag" },
  { title: "Tidszoneberegner", description: "Se hvad klokken er i andre lande", href: "/tidszone", category: "Hverdag" },
  { title: "Bil Værdtab", description: "Beregn værdtab og omkostninger for din bil", href: "/bil", category: "Hverdag" },
  { title: "Procentberegner", description: "Beregn procent af et tal, stigning, fald og mere", href: "/procent", category: "Matematik" },
  { title: "Lommeregner", description: "Online lommeregner med procent, parenteser og videnskabelig tilstand", href: "/lommeregner", category: "Matematik" },
  { title: "Kvadratmeterberegner", description: "Beregn areal af rum, haver og grunde", href: "/kvadratmeter", category: "Matematik" },
  { title: "Temperaturberegner", description: "Omregn mellem Celsius, Fahrenheit og Kelvin", href: "/temperatur", category: "Matematik" },
  { title: "Gennemsnitsberegner", description: "Beregn gennemsnit, sum og median af tal", href: "/gennemsnit", category: "Matematik" },
  { title: "Enhedsberegner", description: "Omregn længde, vægt og volumen mellem enheder", href: "/enheder", category: "Matematik" },
  { title: "Brøkberegner", description: "Forkort brøk og omregn til decimal og procent", href: "/brok", category: "Matematik" },
  { title: "Ohms lov", description: "Beregn spænding, strøm, modstand og effekt", href: "/ohm", category: "Matematik" },
  { title: "Vægt på planeterne", description: "Se din vægt på Månen, Mars og de andre planeter", href: "/planetvaegt", category: "Matematik" },
  { title: "Nedtælling", description: "Tæl dage til en fødselsdag, ferie eller jul", href: "/nedtaelling", category: "Hverdag" },
  { title: "Stopur", description: "Stopur online med omgangstider og hundrededele", href: "/stopur", category: "Hverdag" },
  { title: "Timer", description: "Nedtælling på minutter med alarm og notifikation", href: "/timer", category: "Hverdag" },
  { title: "Pomodoro-timer", description: "Fokus og pauser efter pomodoro-teknikken", href: "/pomodoro", category: "Hverdag" },
  { title: "Datoberegner", description: "Beregn dage mellem datoer, arbejdsdage og alder", href: "/dato", category: "Praktisk" },
  { title: "Tidsberegner", description: "Beregn timer og minutter mellem tidspunkter", href: "/tidsberegner", category: "Praktisk" },
  { title: "Ugenummer", description: "Se ISO-ugenummer for enhver dato", href: "/ugenummer", category: "Praktisk" },
  { title: "Kalender med ugenumre", description: "Kalender med ugenumre, helligdage og flagdage. Print året", href: "/kalender", category: "Praktisk" },
  { title: "Hundeår", description: "Omregn hundeår til menneskeår efter størrelse", href: "/hundealder", category: "Praktisk" },
  { title: "Flyttebudget Beregner", description: "Beregn dit samlede flyttebudget", href: "/flyttebudget", category: "Hverdag" },
  { title: "Boligsalg Beregner", description: "Beregn nettoprovenu ved salg af bolig — alle omkostninger", href: "/boligsalg", category: "Bolig" },
  { title: "Nutidskroner", description: "Omregn et gammelt beløb til dagens prisniveau", href: "/nutidskroner", category: "Økonomi" },
  { title: "Malingberegner", description: "Beregn hvor mange liter maling du skal bruge", href: "/maling", category: "Hverdag" },
  { title: "Fliseberegner", description: "Beregn hvor mange fliser og kasser du skal bruge", href: "/fliser", category: "Hverdag" },
  { title: "Betonberegner", description: "Beregn hvor meget beton du skal bruge til plade, fundament og søjler", href: "/beton", category: "Hverdag" },
  { title: "Isolationsberegner", description: "Beregn hvor tyk isoleringen skal være i loft, vægge og gulve", href: "/isolation", category: "Hverdag" },
  { title: "Sand og grus", description: "Beregn hvor meget sand og grus du skal bruge", href: "/sand-og-grus", category: "Hverdag" },
  { title: "Gram til dl", description: "Omregn gram til dl og dl til gram for mel, sukker og gryn", href: "/gram-til-dl", category: "Hverdag" },
  { title: "Portioner pr. person", description: "Beregn hvor meget mad der skal bruges pr. person", href: "/portioner", category: "Hverdag" },
];

export const categories: CategoryData[] = [
  {
    slug: "oekonomi",
    name: "Økonomi",
    title: "Økonomiberegnere — Løn, Skat, Pension & Opsparing",
    metaDescription: `Gratis økonomiberegnere til løn efter skat, feriepenge, dagpenge, pension, opsparing, moms og rentefradrag. Opdateret med ${AKTIVT_SATS_AAR}-satser.`,
    description: `Beregn løn efter skat, feriepenge, dagpenge, pension, opsparing og meget mere. Alle beregnere er opdateret med de nyeste ${AKTIVT_SATS_AAR}-satser og regler fra Skattestyrelsen og borger.dk.`,
    keywords: ["økonomi beregner", "løn efter skat", "skatteberegner", "pensionsberegner", "feriepenge beregner", "dagpenge beregner", "momsberegner", "opsparingsberegner"],
    faqItems: [
      {
        question: "Hvilke økonomiberegnere har I?",
        answer: `Vi har 12 økonomiberegnere: løn efter skat, moms, valuta, rente, opsparing, feriepenge, dagpenge, pension, efterløn, rentefradrag, arveafgift og gaveafgift. Alle er gratis og opdateret med ${AKTIVT_SATS_AAR}-satser.`,
      },
      {
        question: "Er beregningerne baseret på de nyeste satser?",
        answer: `Ja, alle vores økonomiberegnere er opdateret med de gældende ${AKTIVT_SATS_AAR}-satser fra Skattestyrelsen, ATP og relevante myndigheder. Vi opdaterer satserne årligt.`,
      },
      {
        question: "Kan jeg beregne min løn efter skat?",
        answer: "Ja, vores lønberegner beregner din udbetaling efter AM-bidrag, A-skat, pension og eventuelle fradrag. Indtast din bruttoløn og se hvad du får udbetalt.",
      },
    ],
  },
  {
    slug: "bolig",
    name: "Bolig",
    title: "Boligberegnere — Boliglån, Husleje & Ejendomsskat",
     metaDescription: "Gratis boligberegnere til boliglån, husleje-budget, boligstøtte-standardinterval og ejendomsværdiskat. Beregn hvad din bolig koster dig.",
     description: `Find ud af hvad din bolig koster dig med vores gratis boligberegnere. Beregn boliglån, husleje-budget, se standardintervallet for boligstøtte og ejendomsværdiskat — alt opdateret med ${AKTIVT_SATS_AAR}-regler.`,
    keywords: ["boligberegner", "boliglån beregner", "husleje beregner", "boligstøtte beregner", "ejendomsværdiskat beregner", "boligudgifter"],
    faqItems: [
      {
        question: "Hvordan beregner jeg mine boligudgifter?",
        answer: "Brug vores husleje-budgetberegner til at se hvad du har råd til, boliglån-beregneren til at se månedlig ydelse, og ejendomsværdiskat-beregneren til at beregne årlig skat på din bolig.",
      },
      {
         question: "Hvordan kan jeg se standardintervallet for boligstøtte?",
         answer: `Brug vores boligstøtte-side til at se standardmaksimum for ${AKTIVT_SATS_AAR} og formuegrænser. Værktøjet er vejledende; Udbetaling Danmark afgør den endelige ret.`,
      },
      {
        question: "Hvad koster et boliglån?",
        answer: "Brug vores boliglånberegner til at beregne månedlig ydelse, samlet tilbagebetaling og renteomkostninger. Du kan sammenligne fast og variabel rente.",
      },
    ],
  },
  {
    slug: "laan",
    name: "Lån",
    title: "Låneberegnere — Billån, Forbrugslån & Låneberegner",
    metaDescription: "Gratis låneberegnere til billån, forbrugslån og generelle lån. Beregn månedlig ydelse, ÅOP og samlet tilbagebetaling.",
    description: "Sammenlign lån og beregn månedlig ydelse, rente og ÅOP med vores gratis låneberegnere. Se hvad dit billån eller forbrugslån reelt koster dig.",
    keywords: ["låneberegner", "billån beregner", "forbrugslån beregner", "lån ydelse", "ÅOP beregner", "rente beregner"],
    faqItems: [
      {
        question: "Hvordan sammenligner jeg lån?",
        answer: "Brug ÅOP (årlige omkostninger i procent) til at sammenligne lån. ÅOP inkluderer både rente og gebyrer, så du får et retvisende billede af låneomkostningerne.",
      },
      {
        question: "Hvad koster et billån?",
        answer: "Et billån har typisk en rente på 3-8 % afhængig af udbetaling, løbetid og din kreditværdighed. Brug vores billånberegner til at se din præcise månedlige ydelse.",
      },
      {
        question: "Er forbrugslån dyrt?",
        answer: "Forbrugslån har typisk højere renter end boliglån og billån. ÅOP kan ligge fra 5 % til over 20 %. Brug beregneren til at se de reelle omkostninger før du optager et lån.",
      },
    ],
  },
  {
    slug: "sundhed",
    name: "Sundhed",
    title: "Sundhedsberegnere — BMI for voksne & Kalorieberegner",
    metaDescription: "Gratis BMI-beregner for voksne og kalorieberegner. Beregn BMI ud fra vægt og højde og find dit daglige kaloriebehov.",
    description: "Hold styr på din sundhed med vores gratis beregnere. Beregn BMI for voksne ud fra vægt og højde. Kaloriebehovet beregnes ud fra din alder, køn, højde og aktivitetsniveau.",
    keywords: ["sundhed beregner", "bmi beregner", "kalorieberegner", "body mass index", "kaloriebehov", "vægtinterval"],
    faqItems: [
      {
        question: "Hvad er en normal BMI for voksne?",
        answer: "For voksne ligger BMI normalt mellem 18,5 og 24,9. Under 18,5 er undervægt, 25-29,9 er overvægt, og over 30 regnes som fedme. BMI-beregneren beregner ikke børns percentil.",
      },
      {
        question: "Hvor mange kalorier har jeg brug for?",
        answer: "Dit daglige kaloriebehov afhænger af køn, alder, højde, vægt og aktivitetsniveau. En gennemsnitlig voksen har brug for 1.800-2.500 kalorier om dagen. Brug vores kalorieberegner for et præcist estimat.",
      },
    ],
  },
  {
    slug: "familie",
    name: "Familie",
    title: "Familieberegnere — Børnepenge & Barselsdagpenge",
    metaDescription: `Gratis familieberegnere: Beregn børnepenge (børne- og ungeydelse) og barselsdagpenge. Opdateret med ${AKTIVT_SATS_AAR}-satser.`,
    description: `Beregn hvad du kan få i børnepenge og barselsdagpenge med vores gratis familieberegnere. Alle satser er opdateret til ${AKTIVT_SATS_AAR}.`,
    keywords: ["familieberegner", "børnepenge beregner", "barselsdagpenge beregner", "børne- og ungeydelse", "barsel beregner"],
    faqItems: [
      {
        question: "Hvor meget får jeg i børnepenge?",
        answer: `Børne- og ungeydelsen afhænger af barnets alder. I ${AKTIVT_SATS_AAR} er satserne ${BOERNE[0].hel.toLocaleString("da-DK")} kr/kvartal for 0-2 år, ${BOERNE[1].hel.toLocaleString("da-DK")} kr/kvartal for 3-6 år, ${BOERNE[2].hel.toLocaleString("da-DK")} kr/kvartal for 7-14 år og ${BOERNE[3].hel.toLocaleString("da-DK")} kr/måned for 15-17 år. Brug beregneren for præcise beløb.`,
      },
      {
        question: "Hvordan beregnes barselsdagpenge?",
        answer: `Barselsdagpenge beregnes ud fra din gennemsnitlige indkomst og arbejdstid, dog i ${AKTIVT_BARSEL_AAR} maksimalt ${BARSEL.maxHourlyRate.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr. pr. time (${BARSEL.maxWeeklyRate.toLocaleString("da-DK")} kr. pr. uge ved ${BARSEL.fullTimeHours} timer).${BARSEL_SKIFT} Reglerne varierer for lønmodtagere, selvstændige og ledige.`,
      },
    ],
  },
  {
    slug: "uddannelse",
    name: "Uddannelse",
    title: "Uddannelsesberegnere — SU & Studielån",
    metaDescription: `Gratis SU- og studielånsberegnere med officielle ${AKTIVT_SATS_AAR}-satser, fribeløb, renter og afdrag.`,
    description: `Beregn din SU, fribeløb og tilbagebetaling af SU-lån med vores gratis uddannelsesberegnere og officielle ${AKTIVT_SATS_AAR}-satser.`,
    keywords: ["su beregner", "su sats", "fribeløb", "su udeboende", "su hjemmeboende", "studiestøtte"],
    faqItems: [
      {
        question: "Hvor meget får jeg i SU?",
        answer: `Som udeboende får du ${kr(SU.udeboende)} kr. pr. måned før skat. Hjemmeboende har i den aktuelle ordning en samlet sats på ${kr(SU.homewardBase)}-${kr(SU.homewardMaximum)} kr. Kilde: su.dk, verificeret ${SU.verifiedAt}.`,
      },
      {
        question: "Hvad er fribeløb?",
        answer: `Fribeløbet er din egen indkomstgrænse efter AM-bidrag. I ${AKTIVT_SATS_AAR} er den ${kr(SU.freeAllowance.youthWithSu)} kr. pr. måned på ungdomsuddannelse med SU og ${kr(SU.freeAllowance.videregaaendeWithSu)} kr. på videregående uddannelse med SU, dobbelt SU eller slutlån. Kilde: su.dk, verificeret ${SU.verifiedAt}.`,
      },
    ],
  },
  {
    slug: "erhverv",
    name: "Erhverv",
    title: "Erhvervsberegnere — Timeprisberegner",
    metaDescription: "Gratis timeprisberegner for freelancere og selvstændige. Beregn din timepris så den dækker alle omkostninger.",
    description: "Beregn din optimale timepris som freelancer eller selvstændig med vores gratis timeprisberegner. Tag højde for skat, ferie, sygdom og alle omkostninger.",
    keywords: ["timeprisberegner", "freelancer timepris", "selvstændig timepris", "beregn timepris", "konsulentpris"],
    faqItems: [
      {
        question: "Hvordan beregner jeg min timepris?",
        answer: "Din timepris skal dække din ønskeløn, skat, ferie, sygdom, forsikringer og overhead. Brug vores timeprisberegner til at finde den timepris der sikrer du får nok udbetalt.",
      },
    ],
  },
  {
    slug: "hverdag",
    name: "Hverdag",
    title: "Hverdagsberegnere — El, Brændstof, Bil & Tidszone",
    metaDescription: "Gratis hverdagsberegnere: Beregn elforbrug, brændstofpris, bil værdtab, alder og tidszoner. Praktiske værktøjer til hverdagen.",
    description: "Praktiske beregnere til hverdagen. Beregn dit elforbrug, brændstofomkostninger, bil værdtab og meget mere med vores gratis online beregnere.",
    keywords: ["elberegner", "brændstofberegner", "bil værdtab", "aldersberegner", "tidszoneberegner", "hverdagsberegner"],
    faqItems: [
      {
        question: "Hvad koster min strøm?",
        answer: "Brug vores elberegner til at beregne hvad dine apparater koster i strøm. Indtast effekt (watt) og dagligt forbrug, så beregner vi din årlige elregning.",
      },
      {
        question: "Hvad koster det at køre bil?",
        answer: "Brug vores brændstofberegner til at beregne køreomkostninger og bil værdtab-beregneren til at se hvad din bil taber i værdi over tid.",
      },
    ],
  },
  {
    slug: "praktisk",
    name: "Praktisk",
    title: "Praktiske Beregnere — Dato & Tidsberegner",
    metaDescription: "Gratis praktiske beregnere: Beregn dage mellem datoer, arbejdsdage, timer og minutter. Handy værktøjer til hverdagen.",
    description: "Praktiske beregnere til dato- og tidsberegninger. Beregn antal dage mellem datoer, arbejdsdage, timer og minutter mellem tidspunkter.",
    keywords: ["datoberegner", "tidsberegner", "dage mellem datoer", "arbejdsdage beregner", "timer beregner"],
    faqItems: [
      {
        question: "Hvordan beregner jeg dage mellem to datoer?",
        answer: "Brug vores datoberegner til at beregne antal dage, uger eller måneder mellem to datoer. Du kan også beregne arbejdsdage (ekskl. weekender og helligdage).",
      },
    ],
  },
  {
    slug: "matematik",
    name: "Matematik",
    title: "Matematikberegnere — Procent & Kvadratmeter",
    metaDescription: "Gratis matematikberegnere: Procentberegner og kvadratmeterberegner. Beregn procent, areal og mere.",
    description: "Beregn procenter, arealer og mere med vores gratis matematikberegnere. Perfekte til skole, arbejde og hverdag.",
    keywords: ["procentberegner", "kvadratmeterberegner", "beregn procent", "beregn areal", "matematikberegner"],
    faqItems: [
      {
        question: "Hvordan beregner jeg procent?",
        answer: "Vores procentberegner kan beregne procent af et tal, procentvis stigning/fald, og hvad en procentsats svarer til. Fx: 25 % af 400 = 100.",
      },
      {
        question: "Hvordan beregner jeg areal i kvadratmeter?",
        answer: "Brug vores kvadratmeterberegner til at beregne areal af rektangulære, cirkulære og trekantede flader. Indtast dimensionerne og få arealet i m².",
      },
    ],
  },
];

export function getCategoryBySlug(slug: string): CategoryData | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getBeregnereByCategoryName(
  categoryName: string,
  locale: Locale = "da"
): BeregnerItem[] {
  const inCategory = beregnere.filter((b) => b.category === categoryName);
  // Danish keeps the curated titles/descriptions but still drops any
  // calculator not available on the Danish site (e.g. seOnly ones).
  if (locale === "da") {
    const daAvail = new Set(getCalculatorsByLocale("da").map((c) => c.href));
    return inCategory.filter((b) => daAvail.has(b.href));
  }
  // For other locales, use the localized names from the calculator list and
  // drop calculators that are not available in this locale (e.g. daOnly ones).
  const byHref = new Map(getCalculatorsByLocale(locale).map((c) => [c.href, c]));
  return inCategory
    .filter((b) => byHref.has(localizedPath(b.href, locale)))
    .map((b) => {
      const c = byHref.get(localizedPath(b.href, locale))!;
      return { ...b, href: c.href, title: c.title, description: c.description };
    });
}

export function getAllCategorySlugs(): string[] {
  return categories.map((c) => c.slug);
}
