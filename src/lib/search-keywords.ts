import type { Locale } from "./i18n";

// Kept apart from search-content, which pulls in the whole unit pair table:
// the homepage search box needs only these words in the browser.
const danishCalculatorKeywords: Record<string, readonly string[]> = {
  "/loen-efter-skat": ["løn", "skat", "netto", "brutto", "udbetalt", "indkomst", "skattetryk", "am-bidrag", "hvad får jeg udbetalt", "månedsløn"],
  "/moms": ["moms", "25%", "ex moms", "inkl moms", "momsfri", "moms af", "hvad er momsen"],
  "/bmi": ["bmi", "bmi for voksne", "voksne bmi", "vægt", "overvægt", "body mass", "højde", "normalvægt"],
  "/boliglaan": ["boliglån", "huslån", "ydelse", "rente", "afdrag", "bolig", "realkreditlån"],
  "/laaneberegner": ["lån", "låne", "afdrag", "ydelse", "tilbagebetaling"],
  "/dagpenge": ["dagpenge", "ledig", "arbejdsløs", "a-kasse"],
  "/feriepenge": ["feriepenge", "ferie", "feriedage"],
  "/pension": ["pension", "folkepension", "pensionsalder", "opsparing"],
  "/folkepension": ["folkepension", "min pension", "pensionstillæg", "grundbeløb", "pensionist", "hvad får jeg i folkepension"],
  "/aeldrecheck": ["ældrecheck", "aeldrecheck", "tillægsprocent", "helbredstillæg", "formuegrænse", "pensionist"],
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
  "/valuta": ["valuta", "valutaomregner", "valutakurs", "valutakurser", "dollar", "euro", "krone", "svenske kroner", "norske kroner", "pund", "veksle"],
  "/koerselsgodtgoerelse": ["kørselsgodtgørelse", "kilometerpenge", "km penge", "kilometergodtgørelse", "statens takst", "kørepenge", "befordringsgodtgørelse"],
  "/procent": ["procent", "procentregning", "udregn procent", "rabat"],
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
  "/kalender": ["kalender", "kalender 2027", "kalender 2028", "ugenumre", "ugekalender", "helligdage", "flagdage", "skoleferie", "print kalender"],
  "/stopur": ["stopur", "stopwatch", "tidtagning", "omgang", "omgangstid"],
  "/timer": ["timer", "nedtællingsur", "æggeur", "alarm", "countdown"],
  "/pomodoro": ["pomodoro", "fokus", "studietimer", "pause"],
  "/nedtaelling": ["nedtælling", "countdown", "dage til", "nytår"],
  "/enheder": ["omregn", "enheder", "omregner", "tommer", "pund", "fod", "miles"],
};

export function getCalculatorSearchKeywords(locale: Locale, href: string): readonly string[] {
  return locale === "da" ? danishCalculatorKeywords[href] ?? [] : [];
}
