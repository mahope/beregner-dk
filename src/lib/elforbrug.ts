/**
 * Elforbrug for ét apparat. `Elberegner` og tabellen, eksemplerne og
 * metabeskrivelsen på `/elberegner` bruger samme formel og samme apparatliste,
 * så teksten ikke kan vise andre tal end værktøjet.
 */
import { formatBelob, formatNumber } from "./format";

/** Beregnerens elpris (kr./kWh inkl. afgifter og moms), når dagens pris mangler. Bruges som eksempelpris i teksten. */
export const STANDARD_ELPRIS = 2.5;

// Navnene er oversat pr. domæne, fordi listen er data og lå uden for
// `labels`-objektet: dropdown'en skrev ellers "Køleskab", "Støvsuger" og
// "Glødepære" på beraknare.se og beregner.no. Samme mønster som
// `RETNINGSFAKTORER` i `SolcelleBeregner` (labelDa/labelSe/labelNo).
export const STANDARD_APPARATER: {
  id: string;
  navn: string;
  navnSe: string;
  navnNo: string;
  watt: number;
  timerPerDag: number;
}[] = [
  { id: "computer", navn: "Computer/laptop", navnSe: "Dator/bärbar", navnNo: "Datamaskin/bærbar", watt: 150, timerPerDag: 8 },
  { id: "tv", navn: "TV", navnSe: "TV", navnNo: "TV", watt: 100, timerPerDag: 4 },
  { id: "koeleskab", navn: "Køleskab", navnSe: "Kylskåp", navnNo: "Kjøleskap", watt: 40, timerPerDag: 24 },
  { id: "vaskemaskine", navn: "Vaskemaskine (per vask)", navnSe: "Tvättmaskin (per tvätt)", navnNo: "Vaskemaskin (per vask)", watt: 500, timerPerDag: 1 },
  { id: "opvaskemaskine", navn: "Opvaskemaskine", navnSe: "Diskmaskin", navnNo: "Oppvaskmaskin", watt: 1800, timerPerDag: 1 },
  { id: "elkedel", navn: "Elkedel", navnSe: "Elkettle", navnNo: "Vannkoker", watt: 2000, timerPerDag: 0.1 },
  { id: "stoevsuger", navn: "Støvsuger", navnSe: "Dammsugare", navnNo: "Støvsuger", watt: 1400, timerPerDag: 0.25 },
  { id: "haartorrer", navn: "Hårtørrer", navnSe: "Hårtorkare", navnNo: "Hårtørker", watt: 1500, timerPerDag: 0.1 },
  { id: "ovn", navn: "Ovn", navnSe: "Ugn", navnNo: "Ovn", watt: 2500, timerPerDag: 0.5 },
  { id: "microovn", navn: "Mikroovn", navnSe: "Mikrovågsugn", navnNo: "Mikrobølgeovn", watt: 1000, timerPerDag: 0.25 },
  { id: "toerretumbler", navn: "Tørretumbler", navnSe: "Torktumlare", navnNo: "Tørketrommel", watt: 3000, timerPerDag: 0.5 },
  { id: "gaming-pc", navn: "Gaming PC", navnSe: "Gaming-dator", navnNo: "Spill-PC", watt: 500, timerPerDag: 4 },
  { id: "router", navn: "Router/WiFi", navnSe: "Router/WiFi", navnNo: "Ruter/WiFi", watt: 10, timerPerDag: 24 },
  { id: "lampe-led", navn: "LED lampe", navnSe: "LED-lampa", navnNo: "LED-lys", watt: 10, timerPerDag: 5 },
  { id: "lampe-gloede", navn: "Glødepære", navnSe: "Glödlampa", navnNo: "Glødelampe", watt: 60, timerPerDag: 5 },
];

export function apparatForbrug(watt: number, timerPerDag: number, elpris: number) {
  const dagligKwh = (watt * timerPerDag) / 1000;
  return {
    dagligKwh,
    maanedligKwh: dagligKwh * 30,
    aarligKwh: dagligKwh * 365,
    maanedligPris: dagligKwh * 30 * elpris,
    aarligPris: dagligKwh * 365 * elpris,
  };
}

/**
 * Apparatlisten med årligt forbrug og pris ved eksempelprisen, dyrest først.
 * Tallene gælder et helt år, så "(per vask)" hører ikke med i navnet her.
 */
export function apparatTabel() {
  return STANDARD_APPARATER.map((a) => ({
    ...a,
    navn: a.navn.replace(" (per vask)", ""),
    ...apparatForbrug(a.watt, a.timerPerDag, STANDARD_ELPRIS),
  })).sort((a, b) => b.aarligPris - a.aarligPris);
}

/** Dansk metabeskrivelse med ét udregnet eksempel: tv'et fra apparatlisten. */
export function elberegnerMetaBeskrivelse(): string {
  const tv = STANDARD_APPARATER.find((a) => a.id === "tv")!;
  const pris = apparatForbrug(tv.watt, tv.timerPerDag, STANDARD_ELPRIS).aarligPris;
  return `Beregn dit strømforbrug. Eksempel: et tv på ${tv.watt} W, der er tændt ${tv.timerPerDag} timer om dagen, koster ${formatBelob(pris, "da")} kr. om året ved ${formatNumber(STANDARD_ELPRIS, "da", { minimumFractionDigits: 2 })} kr./kWh.`;
}
