import type { Locale } from "./i18n";

export interface SearchContent {
  title: string;
  description: string;
  href: string;
  category: string;
  keywords?: string[];
  matchTerms?: string[];
}

const contentByLocale: Record<Locale, readonly SearchContent[]> = {
  da: [
    {
      title: "BMI for børn – percentil og alder",
      description: "BMI for mit barn forklaret med alder, køn og percentil.",
      href: "/blog/bmi-for-boern-saadan-tjekker-du",
      category: "Sundhed & Børn",
      keywords: [
        "bmi for mit barn",
        "bmi for barn",
        "bmi for børn",
        "bmi barn",
        "bmi børn",
        "percentil",
      ],
      matchTerms: ["barn", "børn", "percentil"],
    },
  ],
  no: [],
  se: [],
};

export function getSearchContent(locale: Locale): readonly SearchContent[] {
  return contentByLocale[locale];
}

const danishCalculatorKeywords: Record<string, readonly string[]> = {
  "/loen-efter-skat": ["løn", "skat", "netto", "brutto", "udbetalt", "indkomst", "skattetryk", "am-bidrag", "hvad får jeg udbetalt", "månedsløn"],
  "/moms": ["moms", "25%", "ex moms", "inkl moms", "momsfri", "moms af", "hvad er momsen"],
  "/bmi": ["bmi", "bmi for voksne", "voksne bmi", "vægt", "overvægt", "body mass", "højde", "normalvægt"],
  "/boliglaan": ["boliglån", "huslån", "ydelse", "rente", "afdrag", "bolig", "realkreditlån"],
  "/laaneberegner": ["lån", "låne", "afdrag", "ydelse", "tilbagebetaling"],
  "/dagpenge": ["dagpenge", "ledig", "arbejdsløs", "a-kasse"],
  "/feriepenge": ["feriepenge", "ferie", "feriedage"],
  "/pension": ["pension", "folkepension", "pensionsalder", "opsparing"],
  "/su": ["su", "studerende", "uddannelsesstøtte", "fribeløb"],
  "/boernepenge": ["børnepenge", "børneydelse", "ungeydelse", "børn"],
  "/barselsdagpenge": ["barsel", "barselsdagpenge", "orlov", "fødsel"],
  "/rentefradrag": ["rentefradrag", "rente", "fradrag", "renteudgifter"],
  "/skattefradrag": ["skattefradrag", "fradrag", "kørselsfradrag", "håndværkerfradrag"],
  "/topskat": ["topskat", "mellemskat", "høj indkomst", "skatteprocent"],
  "/brutto-netto": ["brutto", "netto", "bruttoløn", "nettoløn", "lønforhandling"],
  "/boligstoette": ["boligstøtte", "boligstøtte screening", "boligstøtte formue", "husleje", "tilskud"],
  "/ejendomsvaerdiskat": ["ejendomsskat", "grundskyld", "ejendomsværdiskat", "boligskat"],
  "/elberegner": ["el", "strøm", "elforbrug", "kwh", "elpris"],
  "/kalorier": ["kalorier", "kalorie", "kcal", "mad", "kost", "diæt"],
  "/vaegttab": ["vægttab", "tabe sig", "slankekur", "kalorieunderskud"],
  "/valuta": ["valuta", "dollar", "euro", "krone", "veksle"],
  "/procent": ["procent", "procentregning", "udregn procent", "rabat"],
  "/lommeregner": ["lommeregner", "regnemaskine", "kalkulator", "regne", "udregn", "videnskabelig lommeregner", "sin", "cos", "tan", "kvadratrod", "logaritme"],
  "/tilfaeldig": ["tilfældig", "tilfældigt", "random", "generator", "vælger"],
  "/lykkehjul": ["lykkehjul", "hjul", "drej", "navnehjul", "wheel", "vælg tilfældigt"],
  "/plat-eller-krone": ["plat", "krone", "mønt", "møntkast", "heads or tails", "slå plat og krone"],
  "/terning": ["terning", "terninger", "terningekast", "slå terning", "dice", "yatzy"],
  "/lodtraekning": ["lodtrækning", "træk lod", "tilfældigt tal", "random number", "vinder", "konkurrence", "lotto"],
  "/billaan": ["billån", "bil", "bilfinansiering"],
  "/braendstof": ["brændstof", "benzin", "diesel", "km/l"],
  "/termin": ["termin", "terminsdato", "gravid", "graviditet"],
  "/efterloen": ["efterløn", "tidlig pension"],
  "/aktieskat": ["aktie", "aktieskat", "investering"],
  "/leasing": ["leasing", "leasingydelse", "billeasing"],
  "/solceller": ["solceller", "solenergi", "solpanel"],
  "/arveafgift": ["arv", "arveafgift", "boafgift"],
  "/opsparing": ["opsparing", "spare", "renters rente"],
  "/timepris": ["timepris", "timeløn", "freelance"],
  "/gaeldsfri": ["gæld", "gældsfri", "afdrag"],
};

export function getCalculatorSearchKeywords(locale: Locale, href: string): readonly string[] {
  return locale === "da" ? danishCalculatorKeywords[href] ?? [] : [];
}
