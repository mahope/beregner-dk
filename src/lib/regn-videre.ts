/**
 * "Regn videre" on the most visited Danish pages (docs/analytics.md, zone
 * `regn-videre`): the calculators a reader of that page plausibly needs next.
 * Several of them carry partner links. The three "Næste beregning" links and
 * `relatedMap` are not repeated here.
 */
export interface RegnVidereValg {
  titel: string;
  links: { href: string; title: string; description: string }[];
}

export const REGN_VIDERE: Record<string, RegnVidereValg> = {
  "/afstand-mellem-adresser": {
    titel: "Hvad koster det at køre turen?",
    links: [
      { href: "/elbil", title: "Elbil eller benzinbil", description: "Se hvad de kilometer, du kører, koster i hver af dem" },
      { href: "/elbil-lading", title: "Opladning af elbil", description: "Beregn hvad det koster at lade bilen op til turen" },
      { href: "/leasing", title: "Leasing", description: "Kører du ruten hver dag? Se hvad en leaset bil koster om måneden" },
    ],
  },
  "/dato": {
    titel: "Hvad skal du bruge datoen til?",
    links: [
      { href: "/termin", title: "Terminsdato", description: "Beregn hvornår barnet har termin" },
      { href: "/flyttebudget", title: "Flyttebudget", description: "Kender du flyttedatoen? Læg budgettet for flytningen" },
      { href: "/timepris", title: "Timepris", description: "Er du freelancer? Beregn din timepris med skat, ferie og drift" },
    ],
  },
  "/tidsberegner": {
    titel: "Skal timerne blive til penge?",
    links: [
      { href: "/moms", title: "Moms", description: "Læg moms på timerne, før du sender en faktura" },
      { href: "/loen-efter-skat", title: "Løn efter skat", description: "Se hvad du får udbetalt af lønnen" },
      { href: "/feriepenge", title: "Feriepenge", description: "Beregn hvad du optjener i feriepenge af lønnen" },
    ],
  },
  "/bmi": {
    titel: "Vil du videre med kost og motion?",
    links: [
      { href: "/proteinbehov", title: "Proteinbehov", description: "Se hvor meget protein du har brug for om dagen" },
      { href: "/motion-kalorier", title: "Kalorieforbrænding", description: "Se hvad en gåtur eller løbetur forbrænder" },
      { href: "/vandbehov", title: "Vandbehov", description: "Beregn hvor meget vand du bør drikke om dagen" },
    ],
  },
};
