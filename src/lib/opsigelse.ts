/**
 * Opsigelsesvarsel og fratrædelsesgodtgørelse efter funktionærloven.
 *
 * Kilde: lovbekendtgørelse nr. 1002 af 24/8-2017 (funktionærloven), se
 * `satserFor(aar).fratraedelse.lovSource`.
 *
 * - § 2, stk. 2-3: arbejdsgiveren opsiger med 1 måneds varsel i de første 6
 *   måneder og ellers 3 måneder, plus 1 måned for hvert tredje ansættelsesår,
 *   højst 6 måneder. Fratræden sker altid ved en måneds udgang.
 * - § 2, stk. 7: varslet løber fra udgangen af den måned, opsigelsen gives i,
 *   og fratræden med periodens varsel skal ligge inden periodens udløb. Derfor
 *   stiger varslet allerede, når fratrædelsesdagen ville falde efter 3, 6
 *   eller 9 år (den kendte tabel med 2 år og 9 måneder osv.).
 * - § 2, stk. 5: på prøve (højst 3 måneder) opsiger arbejdsgiveren med 14
 *   dages varsel. Det er nok, at opsigelsen gives inden prøvetidens udløb;
 *   fratrædelsen må falde efter.
 * - § 2, stk. 6: funktionæren opsiger med 1 måneds varsel til en måneds udgang.
 * - § 5, stk. 2: 120-dages-reglen giver 1 måneds varsel, hvis den står i
 *   kontrakten.
 * - § 2 a: 1 måneds løn efter 12 års og 3 måneders løn efter 17 års
 *   uafbrudt ansættelse, når arbejdsgiveren opsiger.
 *
 * Alle datoer er kalenderdatoer som ISO-tekst ("2027-01-31") og regnes i UTC,
 * så resultatet er det samme på serveren og i browseren, uanset tidszone.
 */
import { addDays, addMonths, isIsoDate, parseIso, toIso } from "./barsel/dato";
import { danskDato, satsDato } from "./satser";

/**
 * "I dag" for standardværdierne: byggedatoen (`SATS_DATO`) som dansk
 * kalenderdato. Serveren og browseren får samme værdi, så felterne ikke giver
 * hydreringsfejl, og `new Date()` kaldes aldrig under render.
 */
export function standardDatoIso(): string {
  const { aar, maaned, dag } = danskDato(satsDato());
  return `${aar}-${String(maaned).padStart(2, "0")}-${String(dag).padStart(2, "0")}`;
}

export type OpsigendePart = "arbejdsgiver" | "medarbejder";

export interface OpsigelseInput {
  /** Første ansættelsesdag (ISO). */
  ansat: string;
  /** Den dag opsigelsen er givet (ISO). */
  opsagt: string;
  part: OpsigendePart;
  /** Ansat på prøve i højst 3 måneder (§ 2, stk. 5 og 6). */
  proevetid?: boolean;
  /** 120-dages-reglen er aftalt og opfyldt (§ 5, stk. 2). Kun arbejdsgiver. */
  regel120?: boolean;
}

export type Varselsregel =
  | "foerste-6-maaneder"
  | "anciennitet"
  | "proevetid-arbejdsgiver"
  | "proevetid-medarbejder"
  | "medarbejder"
  | "regel-120";

export interface Ansaettelsestid {
  aar: number;
  maaneder: number;
}

export interface OpsigelseResultat {
  regel: Varselsregel;
  /** Varslet i hele måneder, eller `null` ved et varsel i dage. */
  varselMaaneder: number | null;
  /** Varslet i dage (prøvetid). */
  varselDage: number | null;
  /**
   * Sidste ansættelsesdag (ISO). `null` når loven ikke kræver et varsel
   * (funktionæren opsiger på prøve); så gælder kontrakten.
   */
  fratraedelsesdato: string | null;
  /** Ansættelsestid den dag, opsigelsen gives. */
  tidVedOpsigelse: Ansaettelsestid;
  /** Ansættelsestid på fratrædelsesdagen (inklusive den dag). */
  tidVedFratraeden: Ansaettelsestid | null;
  /**
   * Hvornår varslet stiger: den sidste dag, en opsigelse kan gives med det
   * nuværende varsel, og varslet bagefter. Kun arbejdsgiverens anciennitetsvarsel.
   */
  naesteTrin: { senesteOpsigelse: string; varselMaaneder: number } | null;
  /** Funktionærlovens § 2 a: måneders løn i fratrædelsesgodtgørelse (0, 1 eller 3). */
  godtgoerelseMaaneder: number;
}

/** Varsel og den ansættelsesperiode, det gælder for (i måneder fra ansættelsen). */
const ARBEJDSGIVER_TRIN: ReadonlyArray<{ varsel: number; periodeMaaneder: number | null }> = [
  { varsel: 1, periodeMaaneder: 6 },
  { varsel: 3, periodeMaaneder: 36 },
  { varsel: 4, periodeMaaneder: 72 },
  { varsel: 5, periodeMaaneder: 108 },
  { varsel: 6, periodeMaaneder: null },
];

function sidsteDagIMaaned(iso: string): string {
  const d = parseIso(iso);
  return toIso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)));
}

function foersteDagIMaaned(iso: string): string {
  const d = parseIso(iso);
  return toIso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)));
}

/** Sidste dag i måneden `maaneder` måneder efter den måned, `iso` ligger i. */
function maanedsUdgangEfter(iso: string, maaneder: number): string {
  return sidsteDagIMaaned(addMonths(foersteDagIMaaned(iso), maaneder));
}

/** Sidste dag i en periode på `maaneder` måneder fra ansættelsesdagen. */
function periodeSlut(ansat: string, maaneder: number): string {
  return addDays(addMonths(ansat, maaneder), -1);
}

/** Hele år og måneder fra `fra` til og med dagen før `til`. */
export function ansaettelsestid(fra: string, til: string): Ansaettelsestid {
  const a = parseIso(fra);
  const b = parseIso(til);
  let maaneder = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
  if (addMonths(fra, maaneder) > til) maaneder -= 1;
  maaneder = Math.max(0, maaneder);
  return { aar: Math.floor(maaneder / 12), maaneder: maaneder % 12 };
}

/** Fratrædelsesgodtgørelse efter § 2 a: 3 måneder efter 17 år, 1 måned efter 12 år. */
export function godtgoerelseMaanederFor(heleAar: number): number {
  if (heleAar >= 17) return 3;
  if (heleAar >= 12) return 1;
  return 0;
}

export function erGyldigOpsigelse(input: Pick<OpsigelseInput, "ansat" | "opsagt">): boolean {
  return isIsoDate(input.ansat) && isIsoDate(input.opsagt) && input.opsagt >= input.ansat;
}

export function beregnOpsigelse(input: OpsigelseInput): OpsigelseResultat | null {
  if (!erGyldigOpsigelse(input)) return null;
  const { ansat, opsagt, part } = input;
  const tidVedOpsigelse = ansaettelsestid(ansat, opsagt);
  const proeveSlut = periodeSlut(ansat, 3);
  const paaProeve = Boolean(input.proevetid);

  const resultat = (
    regel: Varselsregel,
    fratraedelsesdato: string | null,
    varselMaaneder: number | null,
    varselDage: number | null,
    naesteTrin: OpsigelseResultat["naesteTrin"] = null
  ): OpsigelseResultat => {
    const tidVedFratraeden = fratraedelsesdato ? ansaettelsestid(ansat, addDays(fratraedelsesdato, 1)) : null;
    return {
      regel,
      varselMaaneder,
      varselDage,
      fratraedelsesdato,
      tidVedOpsigelse,
      tidVedFratraeden,
      naesteTrin,
      godtgoerelseMaaneder:
        part === "arbejdsgiver" && tidVedFratraeden ? godtgoerelseMaanederFor(tidVedFratraeden.aar) : 0,
    };
  };

  if (part === "medarbejder") {
    // § 2, stk. 6: på prøve kræver loven intet varsel fra funktionæren.
    if (paaProeve && opsagt <= proeveSlut) return resultat("proevetid-medarbejder", null, null, null);
    return resultat("medarbejder", maanedsUdgangEfter(opsagt, 1), 1, null);
  }

  // § 2, stk. 5: opsigelsen skal gives inden prøvetidens udløb; fratrædelsen
  // med 14 dages varsel må gerne falde efter.
  if (paaProeve && opsagt <= proeveSlut) return resultat("proevetid-arbejdsgiver", addDays(opsagt, 14), null, 14);

  if (input.regel120) return resultat("regel-120", maanedsUdgangEfter(opsagt, 1), 1, null);

  for (let i = 0; i < ARBEJDSGIVER_TRIN.length; i++) {
    const { varsel, periodeMaaneder } = ARBEJDSGIVER_TRIN[i];
    const fratraeden = maanedsUdgangEfter(opsagt, varsel);
    if (periodeMaaneder !== null && fratraeden > periodeSlut(ansat, periodeMaaneder)) continue;

    let naeste: OpsigelseResultat["naesteTrin"] = null;
    if (periodeMaaneder !== null) {
      // Seneste opsigelsesdag, hvor fratræden med dette varsel ligger i perioden.
      const slut = periodeSlut(ansat, periodeMaaneder);
      const sidsteMaaned = slut === sidsteDagIMaaned(slut) ? slut : addDays(foersteDagIMaaned(slut), -1);
      naeste = {
        senesteOpsigelse: sidsteDagIMaaned(addMonths(foersteDagIMaaned(sidsteMaaned), -varsel)),
        varselMaaneder: ARBEJDSGIVER_TRIN[i + 1].varsel,
      };
    }
    return resultat(i === 0 ? "foerste-6-maaneder" : "anciennitet", fratraeden, varsel, null, naeste);
  }
  // Uopnåeligt: det sidste trin har ingen periodegrænse.
  return null;
}

/** Varslet som funktionærlovens tabel viser det for opsigelse ved en måneds udgang. */
export const OPSIGELSESVARSEL_TABEL: ReadonlyArray<{ ansaettelse: string; varsel: string }> = [
  { ansaettelse: "Under 5 måneder", varsel: "1 måned" },
  { ansaettelse: "5 måneder til 2 år og 9 måneder", varsel: "3 måneder" },
  { ansaettelse: "2 år og 9 måneder til 5 år og 8 måneder", varsel: "4 måneder" },
  { ansaettelse: "5 år og 8 måneder til 8 år og 7 måneder", varsel: "5 måneder" },
  { ansaettelse: "Over 8 år og 7 måneder", varsel: "6 måneder" },
];

/** "2 år og 9 måneder", "7 måneder", "1 år". */
export function formatAnsaettelsestid(t: Ansaettelsestid): string {
  const dele: string[] = [];
  if (t.aar > 0) dele.push(`${t.aar} år`);
  if (t.maaneder > 0 || t.aar === 0) dele.push(`${t.maaneder} ${t.maaneder === 1 ? "måned" : "måneder"}`);
  return dele.join(" og ");
}
