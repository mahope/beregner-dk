/**
 * Page data for /lommeregner and the random tools (/tilfaeldig, /lykkehjul,
 * /plat-eller-krone, /terning, /lodtraekning). Danish only.
 *
 * Kept out of the 7.000-line `page-data.ts` so parallel title work there does
 * not collide with these pages. Every number in a title, description or FAQ
 * answer is computed from the same functions and fact objects the tools use
 * (`lommeregner.ts`, `tilfaeldig.ts`), so the copy cannot drift from the code.
 */
import { evaluateExpression, formatResult, LOMMEREGNER_FAKTA } from "./lommeregner";
import type { PageData } from "./page-data";
import {
  atLeastOneFaceProbability,
  diceSumTable,
  sameSideStreakProbability,
  TILFAELDIG_FAKTA,
} from "./tilfaeldig";

/** The shown result of an example expression, exactly as the calculator shows it. */
export function regn(expression: string, mode: "deg" | "rad" = "deg"): string {
  const result = evaluateExpression(expression, mode);
  if (!result.ok) throw new Error(`Eksemplet ${expression} kan ikke regnes: ${result.error}`);
  return formatResult(result.value);
}

/** A probability as a Danish percentage with up to `decimals` decimals. */
export function pct(probability: number, decimals = 1): string {
  return `${(probability * 100).toLocaleString("da-DK", { maximumFractionDigits: decimals })} %`;
}

const n = (value: number) => value.toLocaleString("da-DK");

const TO_TERNINGER = diceSumTable(2);
const TO_MEST = TO_TERNINGER.reduce((best, row) => (row.ways > best.ways ? row : best));
const TRE_TERNINGER = diceSumTable(3);
const TRE_MAX = Math.max(...TRE_TERNINGER.map((r) => r.ways));
const TRE_MEST = TRE_TERNINGER.filter((r) => r.ways === TRE_MAX);
// All outcomes (6 × 6 and 6 × 6 × 6), counted from the same tables.
const TO_UDFALD = TO_TERNINGER.reduce((total, row) => total + row.ways, 0);
const TRE_UDFALD = TRE_TERNINGER.reduce((total, row) => total + row.ways, 0);
const FIRE_SLAG_SEKSER = atLeastOneFaceProbability(4);
const MOENT = TILFAELDIG_FAKTA.moentStudie;
const CIFRE = LOMMEREGNER_FAKTA.signifikanteCifre;

export const DICE_FACTS = { TO_MEST, TRE_MEST, FIRE_SLAG_SEKSER, TO_UDFALD, TRE_UDFALD } as const;

const matematik = { category: "Matematik", breadcrumbCategory: "Matematik", breadcrumbCategoryHref: "/kategori/matematik" };
const hverdag = { category: "Hverdag", breadcrumbCategory: "Tilfældige værktøjer", breadcrumbCategoryHref: "/tilfaeldig" };

export const TILFAELDIG_PAGES: Record<string, PageData> = {
  lommeregner: {
    slug: "lommeregner",
    title: "Lommeregner",
    description: "Gratis online lommeregner med procent, parenteser og videnskabelig tilstand. Brug tastaturet eller tasterne, og se historikken for dine udregninger.",
    metaTitle: "Lommeregner online: gratis, med historik og videnskabelig",
    metaDescription: "Gratis lommeregner online med procent, parenteser, sin, cos, tan, log og kvadratrod. Virker med tastaturet og viser dansk decimalkomma.",
    keywords: ["lommeregner", "lommeregner online", "online lommeregner", "videnskabelig lommeregner", "regnemaskine", "lommeregner med procent", "gratis lommeregner"],
    ogTitle: "Lommeregner online",
    ogDescription: "En hurtig lommeregner med procent, parenteser, sin, cos, tan, log og historik. Virker med tastaturet.",
    ...matematik,
    schemaName: "Online lommeregner",
    schemaDescription: "Lommeregner med standard og videnskabelig tilstand: procent, parenteser, potens, kvadratrod, sin, cos og tan i grader eller radianer, log og ln.",
    schemaCategory: "UtilitiesApplication",
    faqItems: [
      { question: "Hvordan regner jeg procent på lommeregneren?", answer: `Skriv 200 + 10 % for at lægge 10 % til 200. Det giver ${regn("200 + 10 %")}. 200 − 10 % giver ${regn("200 - 10 %")}, og 200 × 10 % giver ${regn("200 * 10 %")}. Står procenten alene, er 50 % det samme som ${regn("50 %")}.` },
      { question: "Regner lommeregneren gange før plus?", answer: `Ja. Potens kommer først, så gange og division, og til sidst plus og minus. 2 + 3 × 4 giver ${regn("2+3*4")}, mens (2 + 3) × 4 giver ${regn("(2+3)*4")}. Lige stærke regnearter regnes fra venstre: 8 ÷ 2 × 4 giver ${regn("8/2*4")}.` },
      { question: "Hvorfor står der ikke 0,30000000000000004, når jeg lægger 0,1 og 0,2 sammen?", answer: `Computere gemmer tal i totalssystemet, hvor 0,1 ikke kan skrives præcist. Mange lommeregnere på nettet viser derfor støjen i de sidste decimaler. Her rundes resultatet til ${CIFRE} betydende cifre, så 0,1 + 0,2 giver ${regn("0,1+0,2")}.` },
      { question: "Hvad giver −2²?", answer: `${regn("-2^2")}. Potensen regnes før fortegnet, som i matematikbøgerne. Vil du have (−2)², skal du sætte parentes: det giver ${regn("(-2)^2")}.` },
      { question: "Skal jeg bruge grader eller radianer?", answer: `Grader, når vinklen er målt med en vinkelmåler (en ret vinkel er 90°). Radianer, når opgaven bruger π. sin(30) i grader giver ${regn("sin(30)")}, men i radianer giver samme tast ${regn("sin(30)", "rad")}. Skift mellem dem i videnskabelig tilstand.` },
      { question: "Hvad er forskellen på log og ln?", answer: `log er titalslogaritmen: log(1000) = ${regn("log(1000)")}, fordi 10³ = 1000. ln er den naturlige logaritme med grundtallet e: ln(e) = ${regn("ln(e)")}.` },
      { question: "Kan jeg bruge tastaturet?", answer: "Ja. Tal, + − * / ^ % og parenteser virker direkte. Enter eller = giver resultatet, Backspace sletter det sidste, og Esc rydder. Bogstaverne S, C og T giver sin, cos og tan, L er ln, G er log, R er kvadratrod og P er π." },
      { question: "Gemmer lommeregneren mine udregninger?", answer: "Nej. Historikken ligger kun i sidens hukommelse og forsvinder, når du lukker eller genindlæser siden. Intet bliver sendt eller gemt i browseren." },
    ],
  },

  tilfaeldig: {
    slug: "tilfaeldig",
    title: "Tilfældige værktøjer",
    description: "Lykkehjul, plat eller krone, terning, lodtrækning og tilfældigt tal. Alle trækker med browserens kryptografiske tilfældighed.",
    metaTitle: "Tilfældige værktøjer: lykkehjul, terning og lodtrækning",
    metaDescription: "Drej et lykkehjul, kast plat eller krone, slå med terninger eller træk lod og tilfældige tal. Gratis, uden login og uden skævhed.",
    keywords: ["tilfældig generator", "tilfældigt tal", "tilfældig vælger", "random generator", "lykkehjul", "plat eller krone", "terning", "lodtrækning"],
    ogTitle: "Tilfældige værktøjer: lykkehjul, terning, mønt og lodtrækning",
    ogDescription: "Fem gratis værktøjer, der trækker med ægte tilfældighed fra browseren.",
    category: "Hverdag",
    breadcrumbCategory: "Hverdag",
    breadcrumbCategoryHref: "/kategori/hverdag",
    schemaName: "Tilfældige værktøjer",
    schemaDescription: "Samling af tilfældighedsværktøjer: lykkehjul, plat eller krone, terning, lodtrækning og tilfældigt tal i et interval.",
    schemaCategory: "UtilitiesApplication",
    faqItems: [
      { question: "Hvor kommer tilfældigheden fra?", answer: "Fra crypto.getRandomValues i din browser. Det er den samme kilde, som bruges til krypteringsnøgler, og den er langt mindre forudsigelig end Math.random. Selve trækningen sker på din egen enhed." },
      { question: "Er alle udfald lige sandsynlige?", answer: "Ja. Når et tilfældigt tal skal ned i et lille interval, kasserer vi de få værdier, der ellers ville give de laveste tal en lille fordel, og trækker igen. Det kaldes rejection sampling." },
      { question: "Bliver noget gemt?", answer: "Nej. Navne og resultater bliver i din browser. Deler du et lykkehjul, ligger felterne kun i linket efter #, og den del sendes aldrig til serveren." },
    ],
  },

  lykkehjul: {
    slug: "lykkehjul",
    title: "Lykkehjul",
    description: "Skriv dine egne felter, drej hjulet og fjern vinderen, hvis du vil trække igen. Del hjulet med et link.",
    metaTitle: "Lykkehjul: lav dit eget hjul og drej online gratis",
    metaDescription: "Lav et lykkehjul med dine egne navne eller valg. Drej, fjern vinderen og del hjulet med et link. Alle felter har præcis samme chance.",
    keywords: ["lykkehjul", "lykkehjul online", "lav et lykkehjul", "lykkehjul med navne", "drej hjulet", "wheel of names dansk", "tilfældig navnevælger"],
    ogTitle: "Lykkehjul: lav dit eget hjul",
    ogDescription: "Skriv dine felter, drej hjulet og del det med et link.",
    ...hverdag,
    schemaName: "Lykkehjul",
    schemaDescription: "Lykkehjul med egne felter, fjern vinder, deling via link og kryptografisk tilfældighed, hvor alle felter har samme chance.",
    schemaCategory: "UtilitiesApplication",
    faqItems: [
      { question: "Er lykkehjulet virkelig tilfældigt?", answer: "Ja. Vinderen bliver trukket med crypto.getRandomValues, før hjulet begynder at dreje. Animationen viser bare resultatet. Hvert felt har samme chance, også når der er mange." },
      { question: "Hvordan fjerner jeg vinderen og trækker igen?", answer: "Tryk på Fjern … fra hjulet under resultatet. Feltet forsvinder fra listen, og du kan dreje igen blandt dem, der er tilbage. Det er praktisk til fx en rækkefølge eller en julegaveleg." },
      { question: "Hvordan deler jeg mit hjul?", answer: "Tryk på Del hjulet. Linket bliver kopieret, og felterne står i linket efter #. Den del af et link bliver ikke sendt til serveren og kommer ikke med i vores besøgsstatistik." },
      { question: "Hvor mange felter kan hjulet have?", answer: `Op til ${n(TILFAELDIG_FAKTA.maksNavne)} felter med højst ${n(TILFAELDIG_FAKTA.maksNavneLaengde)} tegn hver. Ved mange felter bliver teksten på hjulet forkortet, men resultatet viser altid hele navnet.` },
      { question: "Hvad sker der, hvis et navn står to gange?", answer: "Så har det navn to felter og dobbelt så stor chance. Det kan bruges med vilje, fx hvis én skal have flere lodder end de andre." },
      { question: "Kan jeg slå animationen fra?", answer: "Ja. Har du slået animationer fra i styresystemet (reducér bevægelse), stopper hjulet med det samme på vinderen. Resultatet bliver også læst op af skærmlæsere." },
    ],
  },

  "plat-eller-krone": {
    slug: "plat-eller-krone",
    title: "Plat eller krone",
    description: "Kast en mønt online. Plat og krone har præcis samme chance, og tælleren holder styr på kastene.",
    metaTitle: "Plat eller krone: kast en mønt online (50/50)",
    metaDescription: `Kast plat eller krone online med ægte 50/50-chance. Se tælleren og hvor mange ens i træk. Forskere fandt ${pct(MOENT.sammeSide)} samme side ved rigtige kast.`,
    keywords: ["plat eller krone", "plat eller krone online", "kast en mønt", "slå plat og krone", "møntkast", "heads or tails dansk"],
    ogTitle: "Plat eller krone: kast en mønt online",
    ogDescription: "Kast en mønt med præcis 50/50-chance, og se tælleren.",
    ...hverdag,
    schemaName: "Plat eller krone",
    schemaDescription: "Møntkast online med kryptografisk tilfældighed, tæller for plat og krone og antal ens i træk.",
    schemaCategory: "UtilitiesApplication",
    faqItems: [
      { question: "Er plat eller krone her præcis 50/50?", answer: "Ja. Hvert kast trækker et tilfældigt tal fra browserens kryptografiske generator, og de to udfald har lige mange værdier bag sig. Det forrige kast påvirker ikke det næste." },
      { question: "Er en rigtig mønt også 50/50?", answer: `Næsten. I et forsøg med ${n(MOENT.kast)} kast landede mønten på samme side, som den startede med, i ${pct(MOENT.sammeSide)} af kastene. Plat og krone kom lige ofte, når startsiden var tilfældig. En online mønt har ikke den skævhed.` },
      { question: "Hvad er chancen for fem ens i træk?", answer: `Chancen for at de næste fem kast bliver ens med det, du vælger, er ${pct(sameSideStreakProbability(5), 2)}, altså 1 ud af ${n(1 / sameSideStreakProbability(5))}. Lange stimer sker oftere, end man tror, når man kaster mange gange.` },
      { question: "Har krone 'godt af' at komme, når der har været plat mange gange?", answer: "Nej. Det kaldes spillerens fejlslutning. Mønten husker ikke de forrige kast, så chancen er stadig den samme ved hvert kast." },
      { question: "Hvem vælger plat, og hvem vælger krone?", answer: "Aftal det, før du trykker. Vil I være helt sikre, kan den ene vælge, og den anden trykke på knappen." },
    ],
  },

  terning: {
    slug: "terning",
    title: "Terning",
    description: "Slå med 1 til 6 terninger online og se summen. Hver side har samme chance.",
    metaTitle: "Terning online: slå 1-6 terninger og se summen",
    metaDescription: `Slå med op til ${TILFAELDIG_FAKTA.maksTerninger} terninger online og se summen med det samme. Med to terninger er ${TO_MEST.sum} mest sandsynlig: ${pct(TO_MEST.probability)}. Se hele tabellen.`,
    keywords: ["terning", "terning online", "kast terning", "slå med terning", "2 terninger", "terningekast", "digital terning"],
    ogTitle: "Terning online: slå 1-6 terninger",
    ogDescription: "Slå med op til seks terninger og se summen.",
    ...hverdag,
    schemaName: "Terning online",
    schemaDescription: "Terningekast med 1 til 6 terninger, sum og seneste slag, med kryptografisk tilfældighed.",
    schemaCategory: "UtilitiesApplication",
    faqItems: [
      { question: "Hvilken sum er mest sandsynlig med to terninger?", answer: `${TO_MEST.sum}. Den kan slås på ${TO_MEST.ways} af de ${n(TO_UDFALD)} mulige måder, så chancen er ${pct(TO_MEST.probability)}. 2 og 12 kan kun slås på én måde hver (${pct(1 / TO_UDFALD)}).` },
      { question: "Og med tre terninger?", answer: `${TRE_MEST.map((r) => r.sum).join(" og ")}. Hver kan slås på ${TRE_MAX} af de ${n(TRE_UDFALD)} mulige måder, så chancen er ${pct(TRE_MAX / TRE_UDFALD)} for hver.` },
      { question: "Hvad er chancen for mindst én sekser i fire slag?", answer: `${pct(FIRE_SLAG_SEKSER)}. Det er en af de ældste opgaver i sandsynlighedsregning: chancen for ingen seksere er (5/6)⁴, og resten er mindst én sekser.` },
      { question: "Er den online terning fair?", answer: "Ja. Hvert slag bruger browserens kryptografiske generator og rejection sampling, så alle seks sider har nøjagtig samme chance. En rigtig terning kan være en smule skæv, fordi øjnene er boret ud." },
      { question: "Kan jeg slå med flere end seks terninger?", answer: `Værktøjet slår med op til ${TILFAELDIG_FAKTA.maksTerninger} terninger ad gangen, hvilket dækker Yatzy og de fleste brætspil. Skal du bruge flere, kan du slå flere gange og lægge summerne sammen.` },
    ],
  },

  lodtraekning: {
    slug: "lodtraekning",
    title: "Lodtrækning",
    description: "Træk lod mellem navne, eller træk et tilfældigt tal mellem to tal. Én eller flere vindere.",
    metaTitle: "Lodtrækning online: træk navne og tilfældige tal",
    metaDescription: "Lav en lodtrækning online: skriv navnene, vælg antal vindere og træk. Eller træk et tilfældigt tal mellem 1 og 100, med eller uden gentagelser.",
    keywords: ["lodtrækning", "lodtrækning online", "træk lod", "tilfældigt tal", "tilfældigt tal mellem 1 og 100", "random number generator dansk", "trække navne"],
    ogTitle: "Lodtrækning online",
    ogDescription: "Træk vindere blandt navne, eller træk et tilfældigt tal i et interval.",
    ...hverdag,
    schemaName: "Lodtrækning og tilfældigt tal",
    schemaDescription: "Lodtrækning blandt navne med en eller flere vindere, og tilfældige tal i et interval med eller uden gentagelser.",
    schemaCategory: "UtilitiesApplication",
    faqItems: [
      { question: "Hvordan laver jeg en lodtrækning?", answer: "Skriv ét navn pr. linje, eller indsæt en liste adskilt med kommaer. Vælg antal vindere, og tryk på Træk. Vinderne står i den rækkefølge, de blev trukket." },
      { question: "Har alle samme chance?", answer: "Ja. Første vinder trækkes blandt alle, anden blandt dem der er tilbage, og så videre. Tallene kommer fra browserens kryptografiske generator uden skævhed." },
      { question: "Hvordan trækker jeg et tilfældigt tal mellem 1 og 100?", answer: "Skriv 1 i Fra og 100 i Til, og tryk på Træk et tal. Begge tal kan komme ud. Du kan også bruge negative tal og meget store intervaller." },
      { question: "Hvad betyder uden gentagelser?", answer: `At hvert tal højst kan komme én gang, som når kugler trækkes i lotto. Du kan trække op til ${TILFAELDIG_FAKTA.maksTal} tal ad gangen.` },
      { question: "Kan jeg bruge lodtrækningen til en konkurrence på Facebook eller Instagram?", answer: "Ja, til selve trækningen. Tag et skærmbillede af resultatet som dokumentation. Husk at tjekke platformens egne regler for konkurrencer." },
      { question: "Bliver navnene gemt?", answer: "Nej. Navnene bliver i din browser og forsvinder, når du lukker siden. De bliver ikke sendt til os." },
    ],
  },
};
