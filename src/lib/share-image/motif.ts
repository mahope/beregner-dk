/** The drawings in `drawings.tsx`. Each one stands for a group of pages. */
export const MOTIFS = [
  "answer",
  "calendar",
  "clock",
  "road",
  "house",
  "money",
  "percent",
  "health",
  "food",
  "family",
  "measure",
  "build",
  "study",
  "energy",
] as const;

export type Motif = (typeof MOTIFS)[number];

export function isMotif(value: string): value is Motif {
  return (MOTIFS as readonly string[]).includes(value);
}

/**
 * First match wins, so the narrow topics come before the wide ones: an
 * electric car is a road, not energy, and a mortgage is a house, not a loan.
 * The words are matched against the internal path, which is Danish on both
 * domains, plus the Swedish section names that have their own folder.
 */
const RULES: [Motif, RegExp][] = [
  ["clock", /klokken|klockan|tidszone|tidsberegner|stopur|timer|timmar|pomodoro/],
  ["family", /barsel|boern|graviditet|\/termin$|aegloesning|familie/],
  [
    "calendar",
    /dage|dagar|dato|datum|ugedag|veckodag|ugenummer|kalender|helligdag|helgdag|uger-i|veckor-i|nedtaelling|\/alder$|hundealder/,
  ],
  ["energy", /elberegner|elpriser|solceller|isolation|\/ohm$/],
  ["house", /bolig|bolan|husleje|andelsbolig|ejendom|flytte|laanekapacitet|renteprognose|laantype/],
  [
    "road",
    /afstand|elbil|\/bil|biloekonomi|braendstof|billaan|leasing|rejse|befordring|koersel|\/fart$|\/pace$|brokost|oresund/,
  ],
  ["food", /kalorie|madvarer|vitamin|protein|portion|gram-til-dl|vandbehov|koffein|alkohol|promille/],
  ["health", /sundhed|bmi|idealvaegt|vaegttab|kropsfedt|1rm|skridt|soevn|hjerterytme|rygestop|syge/],
  ["build", /maling|fliser|beton|sand-og-grus|byggepris|kvadratmeter|tv-storrelse/],
  ["study", /\/su$|\/su-|studielaan|uddannelse|gennemsnit/],
  ["percent", /procent$|rabat|moms|rente|laan|gaeldsfri/],
  ["measure", /omregn|enheder|temperatur|matematik|rumfang|areal|planet|omkreds|trekant|brok/],
  [
    "money",
    /loen|lon-|valuta|budget|skat|afgift|pension|efterloen|dagpenge|feriepenge|opspar|spar|afkast|timepris|fradrag|brutto|konfirmation|bryllup|oekonomi|erhverv|pris|kroner|regning|porto|udgifter/,
  ],
];

export function motifForPath(path: string): Motif {
  for (const [motif, pattern] of RULES) {
    if (pattern.test(path)) return motif;
  }
  return "answer";
}
