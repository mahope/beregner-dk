/**
 * Kalender for `/kalender` og `/kalender/[aar]`: ugenumre, danske helligdage,
 * officielle flagdage og de typiske skoleferier.
 *
 * Alle datoer bygges som UTC-midnat af kalenderfelterne og gemmes som
 * "ÅÅÅÅ-MM-DD", så hverken serverens eller læserens tidszone kan flytte en
 * dag. Det eneste, der læser uret, er `kalenderStandardAar`, og den læser
 * dagen i Europe/Copenhagen via `iDagISidensTidszone`.
 *
 * Påsken regnes af `easterSunday` (Meeus/Jones/Butcher) i `dage-til.ts`, og
 * helligdagene kommer fra `getHelligdage`, så kalenderen, `/helligdage`,
 * arbejdsdagsberegneren og dage-til-siderne aldrig kan være uenige om en dato.
 */
import { easterSunday, isoUgeMandag, sommerferieStart } from "./dage-til";
import { helligdagRaekker, taellArbejdsdage } from "./helligdage";
import { iDagISidensTidszone } from "./lokal-dato";
import { SKOLEFERIE_SATS } from "./skoleferie-sats";
import { antalUgerIIsoAar, isoUge } from "./ugenummer";

const MS_PER_DAG = 86_400_000;

/** Årene der har en kalenderside. Udvid listen, så følger sitemap og links med. */
export const KALENDER_AAR = [2026, 2027, 2028] as const;
export type KalenderAar = (typeof KALENDER_AAR)[number];

export function erKalenderAar(aar: number): aar is KalenderAar {
  return (KALENDER_AAR as readonly number[]).includes(aar);
}

/** Parser `[aar]`-segmentet. Kun hele, understøttede årstal; "2027.0" og "02027" afvises. */
export function parseKalenderAar(segment: string): KalenderAar | null {
  if (!/^\d{4}$/.test(segment)) return null;
  const aar = Number(segment);
  return erKalenderAar(aar) ? aar : null;
}

/**
 * Året `/kalender` viser: indeværende år, og fra 1. december det næste, fordi
 * søgningen på næste års kalender topper i december og januar. Dagen læses i
 * dansk tid, så natten til 1. december skifter ved dansk midnat og ikke ved
 * UTC-midnat. Ligger året uden for `KALENDER_AAR`, bruges det nærmeste.
 */
export function kalenderStandardAar(nu: Date): KalenderAar {
  const [aar, maaned] = iDagISidensTidszone(nu, "da").split("-").map(Number);
  return naermesteKalenderAar(maaned === 12 ? aar + 1 : aar);
}

/**
 * Året `/helligdage` sætter øverst: fra 1. oktober det næste år, fordi
 * «helligdage 2027» søges fra efteråret (afsnit 4 i `docs/audit-2026-11/seo.md`),
 * mens årets sidste helligdage (jul) stadig står i sektionen for indeværende år.
 */
export function helligdagePrimaertAar(nu: Date): number {
  const [aar, maaned] = iDagISidensTidszone(nu, "da").split("-").map(Number);
  return maaned >= 10 ? aar + 1 : aar;
}

function naermesteKalenderAar(aar: number): KalenderAar {
  const foerste = KALENDER_AAR[0];
  const sidste = KALENDER_AAR[KALENDER_AAR.length - 1];
  if (aar <= foerste) return foerste;
  if (aar >= sidste) return sidste;
  return aar as KalenderAar;
}

// ─── Kilder ─────────────────────────────────────────────────────────────

/**
 * Officielle flagdage. Listen er Justitsministeriets for 2026; de bevægelige
 * dage (langfredag, påskedag, kristi himmelfartsdag, pinsedag) regnes af
 * påsken. 2. påskedag og 2. pinsedag er ikke officielle flagdage.
 * Justitsministeriet kan tilføje dage for et nyt år, så `verifiedAt` siger,
 * hvornår listen sidst er sammenholdt med kilden.
 */
export const FLAGDAGE_SATS = {
  source: "https://www.justitsministeriet.dk/temaer/flagning/flagdage/",
  verifiedAt: "2026-11-28",
  faste: [
    { maaned: 1, dag: 1, navn: "Nytårsdag" },
    { maaned: 2, dag: 5, navn: "Dronning Marys fødselsdag" },
    { maaned: 2, dag: 6, navn: "Prinsesse Maries fødselsdag" },
    { maaned: 4, dag: 9, navn: "Besættelsesdagen", note: "halv stang til kl. 12" },
    { maaned: 4, dag: 16, navn: "Dronning Margrethes fødselsdag" },
    { maaned: 4, dag: 21, navn: "Prinsesse Isabellas fødselsdag" },
    { maaned: 4, dag: 29, navn: "Prinsesse Benediktes fødselsdag" },
    { maaned: 5, dag: 5, navn: "Befrielsesdagen" },
    { maaned: 5, dag: 26, navn: "Kongens fødselsdag" },
    { maaned: 6, dag: 5, navn: "Grundlovsdag" },
    { maaned: 6, dag: 7, navn: "Prins Joachims fødselsdag" },
    { maaned: 6, dag: 15, navn: "Valdemarsdag og genforeningsdag" },
    { maaned: 6, dag: 21, navn: "Grønlands nationaldag", note: "med det grønlandske flag" },
    { maaned: 7, dag: 29, navn: "Færøernes nationale festdag (Olai Dag)", note: "med det færøske flag" },
    { maaned: 9, dag: 5, navn: "Danmarks udsendte" },
    { maaned: 10, dag: 15, navn: "Kronprins Christians fødselsdag" },
    { maaned: 12, dag: 25, navn: "Juledag" },
  ],
  paaske: [
    { offset: -2, navn: "Langfredag", note: "halv stang hele dagen" },
    { offset: 0, navn: "Påskedag" },
    { offset: 39, navn: "Kristi himmelfartsdag" },
    { offset: 49, navn: "Pinsedag" },
  ],
} as const;

export { SKOLEFERIE_SATS };

// ─── Datoer ─────────────────────────────────────────────────────────────

function utcDato(aar: number, maaned: number, dag: number): Date {
  return new Date(Date.UTC(aar, maaned - 1, dag));
}

function isoFraUtc(dato: Date): string {
  return dato.toISOString().slice(0, 10);
}

function plusDage(dato: Date, dage: number): Date {
  return new Date(dato.getTime() + dage * MS_PER_DAG);
}

/** ISO-ugedag: mandag 1 … søndag 7. */
function isoUgedag(dato: Date): number {
  return ((dato.getUTCDay() + 6) % 7) + 1;
}

export interface Flagdag {
  iso: string;
  navn: string;
  note?: string;
}

/**
 * Årets officielle flagdage, sorteret efter dato. Falder en fødselsdag i
 * kongehuset på langfredag, flages der på halv stang (Justitsministeriet).
 */
export function flagdage(aar: number): Flagdag[] {
  const paaske = easterSunday(aar);
  const langfredag = isoFraUtc(plusDage(paaske, -2));
  const dage: Flagdag[] = [
    ...FLAGDAGE_SATS.faste.map((f) => ({
      iso: isoFraUtc(utcDato(aar, f.maaned, f.dag)),
      navn: f.navn,
      ...("note" in f ? { note: f.note } : {}),
    })),
    ...FLAGDAGE_SATS.paaske.map((f) => ({
      iso: isoFraUtc(plusDage(paaske, f.offset)),
      navn: f.navn,
      ...("note" in f ? { note: f.note } : {}),
    })),
  ];
  return dage
    .map((f) =>
      f.iso === langfredag && f.navn.endsWith("fødselsdag")
        ? { ...f, note: "halv stang, fordi dagen er langfredag" }
        : f
    )
    .sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.navn.localeCompare(b.navn, "da")));
}

export interface Skoleferie {
  id: "vinterferie" | "paaskeferie" | "sommerferie" | "efteraarsferie" | "juleferie";
  navn: string;
  /** Første fridag (ÅÅÅÅ-MM-DD). */
  fra: string;
  /** Sidste fridag (ÅÅÅÅ-MM-DD), eller null når kommunen alene bestemmer slutningen. */
  til: string | null;
  /** ISO-uge for den typiske ferieuge, når ferien er en hel uge. */
  uge: number | null;
  /** Hvor sikker datoen er: lovens dato eller den typiske. */
  grundlag: "lov" | "typisk";
  note: string;
}

/**
 * De typiske skoleferier i et skoleår, sorteret efter dato. Vinter- og
 * efterårsferien er den typiske uge (lørdag til søndag), påskeferien er
 * lørdag før palmesøndag til og med 2. påskedag, sommerferien starter lovens
 * dag, og juleferien er de dage, der altid er fri (juleaftensdag til nytårsdag).
 */
export function skoleferier(aar: number): Skoleferie[] {
  const s = SKOLEFERIE_SATS;
  const uge = (u: number) => {
    const mandag = isoUgeMandag(aar, u);
    return { fra: isoFraUtc(plusDage(mandag, -2)), til: isoFraUtc(plusDage(mandag, 6)) };
  };
  const paaske = easterSunday(aar);
  return [
    {
      id: "vinterferie",
      navn: "Vinterferie",
      ...uge(s.vinterferieUge),
      uge: s.vinterferieUge,
      grundlag: "typisk",
      note: `De fleste kommuner holder vinterferie i uge ${s.vinterferieUge}, nogle i uge ${s.vinterferieAlternativUge}.`,
    },
    {
      id: "paaskeferie",
      navn: "Påskeferie",
      fra: isoFraUtc(plusDage(paaske, -8)),
      til: isoFraUtc(plusDage(paaske, 1)),
      uge: isoUge(isoFraUtc(plusDage(paaske, -6)))?.uge ?? null,
      grundlag: "typisk",
      note: "Mange skoler holder fri mandag til onsdag før skærtorsdag; nogle kun fra skærtorsdag.",
    },
    {
      id: "sommerferie",
      navn: "Sommerferie",
      fra: isoFraUtc(sommerferieStart(aar)),
      til: null,
      uge: null,
      grundlag: "lov",
      note: "Starten står i folkeskoleloven. Kommunen fastsætter første skoledag i august.",
    },
    {
      id: "efteraarsferie",
      navn: "Efterårsferie",
      ...uge(s.efteraarsferieUge),
      uge: s.efteraarsferieUge,
      grundlag: "typisk",
      note: `Næsten alle kommuner holder efterårsferie i uge ${s.efteraarsferieUge}.`,
    },
    {
      id: "juleferie",
      navn: "Juleferie",
      fra: isoFraUtc(utcDato(aar, 12, 24)),
      til: isoFraUtc(utcDato(aar + 1, 1, 1)),
      uge: null,
      grundlag: "typisk",
      note: "Juleaftensdag til og med nytårsdag er altid fri. Kommunen fastsætter resten, så ferien er ofte et par dage længere.",
    },
  ];
}

// ─── Kalendergitter ─────────────────────────────────────────────────────

export interface KalenderDag {
  iso: string;
  /** Dag i måneden, 1-31. */
  dag: number;
  /** ISO-ugedag: mandag 1 … søndag 7. */
  ugedag: number;
  weekend: boolean;
  /** Navnet på helligdagen, hvis dagen er en (også grundlovsdag og juleaftensdag). */
  helligdag: string | null;
  /** Officiel helligdag; grundlovsdag og juleaftensdag er det ikke. */
  officielHelligdag: boolean;
  flagdag: string | null;
}

export interface KalenderUge {
  /** ISO-ugenummer, 1-53. */
  uge: number;
  /** Syv pladser fra mandag til søndag; `null` er en dag i nabomåneden. */
  dage: (KalenderDag | null)[];
}

export interface KalenderMaaned {
  /** 1-12. */
  maaned: number;
  navn: string;
  uger: KalenderUge[];
}

export const MAANEDSNAVNE = [
  "januar", "februar", "marts", "april", "maj", "juni",
  "juli", "august", "september", "oktober", "november", "december",
] as const;

export const UGEDAGE_KORT = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"] as const;
export const UGEDAGE = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"] as const;

interface HelligdagInfo {
  navn: string;
  officiel: boolean;
}

function helligdagOpslag(aar: number): Map<string, HelligdagInfo> {
  return new Map(
    helligdagRaekker(aar, "da").map((r) => [r.iso, { navn: r.navn, officiel: r.officiel }])
  );
}

function flagdagOpslag(aar: number): Map<string, string[]> {
  const opslag = new Map<string, string[]>();
  for (const f of flagdage(aar)) {
    opslag.set(f.iso, [...(opslag.get(f.iso) ?? []), f.navn]);
  }
  return opslag;
}

/**
 * The flag day text for one date. A flag day named like the holiday is left
 * out when another flag day shares the date (påskedag and Dronning
 * Margrethes fødselsdag in 2028), so the holiday is not repeated. Names keep
 * their case, since most of them are proper names.
 */
function flagdagTekst(navne: string[] | undefined, helligdag: string | undefined): string | null {
  if (!navne || navne.length === 0) return null;
  const andre = navne.filter((n) => n !== helligdag);
  return andre.length > 0 ? andre.join(" og ") : navne[0];
}

/** Hele året som tolv måneder med ISO-uger, helligdage og flagdage. */
export function kalenderAar(aar: number): KalenderMaaned[] {
  const helligdage = helligdagOpslag(aar);
  const flag = flagdagOpslag(aar);
  return MAANEDSNAVNE.map((navn, index) => {
    const maaned = index + 1;
    const antalDage = new Date(Date.UTC(aar, maaned, 0)).getUTCDate();
    const uger: KalenderUge[] = [];
    let uge: KalenderUge | null = null;
    for (let dag = 1; dag <= antalDage; dag++) {
      const dato = utcDato(aar, maaned, dag);
      const iso = isoFraUtc(dato);
      const ugedag = isoUgedag(dato);
      if (!uge || ugedag === 1) {
        uge = { uge: isoUge(iso)?.uge ?? 0, dage: Array(7).fill(null) };
        uger.push(uge);
      }
      const h = helligdage.get(iso);
      uge.dage[ugedag - 1] = {
        iso,
        dag,
        ugedag,
        weekend: ugedag >= 6,
        helligdag: h?.navn ?? null,
        officielHelligdag: h?.officiel ?? false,
        flagdag: flagdagTekst(flag.get(iso), h?.navn),
      };
    }
    return { maaned, navn, uger };
  });
}

// ─── Nøgletal til tekst og FAQ ──────────────────────────────────────────

export interface KalenderFakta {
  aar: number;
  dage: 365 | 366;
  skudaar: boolean;
  isoUger: 52 | 53;
  /** Mandagen i uge 1 (kan ligge i december året før). */
  uge1Mandag: string;
  /** ISO-ugen 1. januar ligger i, og ISO-året for den uge. */
  foersteJanuarUge: { uge: number; isoAar: number };
  foersteJanuarUgedag: (typeof UGEDAGE)[number];
  paaskedag: string;
  officielleHelligdage: number;
  helligdagePaaHverdag: number;
  flagdage: number;
  arbejdsdage: number;
}

function erSkudaar(aar: number): boolean {
  return (aar % 4 === 0 && aar % 100 !== 0) || aar % 400 === 0;
}

/** Tallene siden skriver i tekst og FAQ, regnet af de samme funktioner som gitteret. */
export function kalenderFakta(aar: number): KalenderFakta {
  const skudaar = erSkudaar(aar);
  const raekker = helligdagRaekker(aar, "da");
  const officielle = raekker.filter((r) => r.officiel);
  const nytaar = utcDato(aar, 1, 1);
  const nytaarUge = isoUge(isoFraUtc(nytaar));
  // Samme tælling som `/arbejdsdage`: weekender, helligdage, grundlovsdag,
  // juleaftensdag og nytårsaften er fri.
  const arbejdsdage = taellArbejdsdage(new Date(aar, 0, 1), new Date(aar, 11, 31), "da");
  return {
    aar,
    dage: skudaar ? 366 : 365,
    skudaar,
    isoUger: antalUgerIIsoAar(aar) ?? 52,
    uge1Mandag: isoFraUtc(isoUgeMandag(aar, 1)),
    foersteJanuarUge: { uge: nytaarUge?.uge ?? 1, isoAar: nytaarUge?.isoAar ?? aar },
    foersteJanuarUgedag: UGEDAGE[isoUgedag(nytaar) - 1],
    paaskedag: isoFraUtc(easterSunday(aar)),
    officielleHelligdage: officielle.length,
    helligdagePaaHverdag: officielle.filter((r) => r.paaHverdag).length,
    flagdage: flagdage(aar).length,
    arbejdsdage,
  };
}

const datoFormat = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const datoUdenAarFormat = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export interface AarsTabel {
  overskrift: string;
  kolonner: [string, string, string];
  raekker: Array<{ aar: number; a: string; b: string }>;
}

const FERIE_FOR_DAGE_TIL: Record<string, Skoleferie["id"]> = {
  vinterferien: "vinterferie",
  paaskeferien: "paaskeferie",
  sommerferien: "sommerferie",
  efteraarsferien: "efteraarsferie",
};

/**
 * Datoerne for `KALENDER_AAR` til en dage-til-side, så «påske 2027» og
 * «vinterferie 2027» har et svar på siden, også når nedtællingen går til et
 * andet år. `null` for de begivenheder, der ikke har en årstabel.
 */
export function dageTilAarsTabel(eventId: string): AarsTabel | null {
  if (eventId === "paskedag") {
    return {
      overskrift: `Påske ${KALENDER_AAR[0]}-${KALENDER_AAR[KALENDER_AAR.length - 1]}`,
      kolonner: ["År", "Påskedag", "Påskens helligdage"],
      raekker: KALENDER_AAR.map((aar) => {
        const p = easterSunday(aar);
        const skaertorsdag = isoFraUtc(plusDage(p, -3));
        const andenPaaskedag = isoFraUtc(plusDage(p, 1));
        return {
          aar,
          a: `Søndag ${formatKalenderDato(isoFraUtc(p))}`,
          b: `Skærtorsdag ${formatKalenderDato(skaertorsdag, false)} til 2. påskedag ${formatKalenderDato(andenPaaskedag, false)}`,
        };
      }),
    };
  }
  const ferieId = FERIE_FOR_DAGE_TIL[eventId];
  if (!ferieId) return null;
  const navn = skoleferier(KALENDER_AAR[0]).find((s) => s.id === ferieId)?.navn ?? "";
  return {
    overskrift: `${navn} ${KALENDER_AAR[0]}-${KALENDER_AAR[KALENDER_AAR.length - 1]}`,
    kolonner: ["År", ferieId === "sommerferie" ? "Første feriedag" : "Typisk periode", "Uge"],
    raekker: KALENDER_AAR.map((aar) => {
      const s = skoleferier(aar).find((x) => x.id === ferieId);
      if (!s) return { aar, a: "", b: "" };
      const periode = formatPeriode(s.fra, s.til);
      return {
        aar,
        a: periode.charAt(0).toUpperCase() + periode.slice(1),
        b: String(s.uge ?? isoUge(s.fra)?.uge ?? ""),
      };
    }),
  };
}

/** "4. januar 2027". */
export function formatKalenderDato(iso: string, medAar = true): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return (medAar ? datoFormat : datoUdenAarFormat).format(d);
}

/** "mandag". */
export function ugedagNavn(iso: string): (typeof UGEDAGE)[number] {
  return UGEDAGE[isoUgedag(new Date(`${iso}T00:00:00Z`)) - 1];
}

/** "uge 7: lørdag 13. februar til søndag 21. februar 2027". */
export function formatPeriode(fra: string, til: string | null): string {
  if (!til) return `fra ${ugedagNavn(fra)} ${formatKalenderDato(fra)}`;
  const sammeAar = fra.slice(0, 4) === til.slice(0, 4);
  return `${ugedagNavn(fra)} ${formatKalenderDato(fra, !sammeAar)} til ${ugedagNavn(til)} ${formatKalenderDato(til)}`;
}
