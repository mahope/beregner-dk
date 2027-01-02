import { jobYdelserSiderFor } from "./job-ydelser-sider";
import { AKTIVT_AAR } from "./aktivt-aar";
import { AARSTAL_OVERGANG } from "./aarstal-overgang";
import { befordringsfradragFaq, koerselsTal } from "./befordringsfradrag-tekst";
import type { Locale } from "./i18n";
import { AKTIVT_SATS_AAR, erSatsAar, foreloebigMarkering, naermesteSatsAar, satserFor } from "./satser";
import { boligsikringSatserFor } from "./boligsikring";
import { formatKurs, KURS_FAKTA, VALUTAER } from "./valuta";
import { KOERSEL_AAR, KOERSELSGODTGOERELSE } from "./satser-koerselsgodtgoerelse";
import { TILFAELDIG_PAGES } from "./page-data-tilfaeldig";
import { SOLCELLE_LEVETID_AAR_MAX, SOLCELLE_LEVETID_AAR_MIN } from "./energi/solceller";
import { BRAENDSTOF_EGENT_FORBRUG, BRAENDSTOF_EKSEMPEL_KM, BRAENDSTOF_FORUDSETNINGER, BRAENDSTOF_FORUDSETNINGER_SE, besparelseProcent, braendstofEksempelRækker, breakEvenKwhPris, elbilSammenligning, heleKroner, literPr100km, literPrMil, prisPrKm, prisPrMil, procent1Decimals } from "./braendstof";
import { ELPRIS_SATSER, datoTekst, elafgiftFor, oereTekst, procentTekst } from "./energi/elpris-satser";
import { beregnElbilLading, elbilLadingStandard } from "./elbil-lading";
import { HUSLEJE_EKSEMPEL, HUSLEJE_STANDARD } from "./husleje";
import {
  NETTOPRISINDEKS_SENESTE,
  FORBRUGERPRISINDEKS_SENESTE,
  NETTOPRISINDELS_MAANED,
  beregnHuslejestigning,
  nettoprisindeksUnderForbrugerprisindeks,
} from "./nettoprisindeks";
import { landSvarSprogholdig, satsUdenraekkeSvar } from "./moms-eu";
import {
  beregnImportmoms,
  EGENVAERDI_GRENSE_KR_OMRUND,
  IMPORTMOMS_EKEMPEL,
} from "./importmoms";
import { ruteCacheSætning } from "./rute-cache";
import {
  EXCEL_ANDEL,
  PROCENT_10_AF_FAQ,
  PROCENT_15_AV_BELOEB,
  PROCENT_SKILLNAD_EKSEMPEL,
  RABAT_BELOEB,
  RABAT_EKSEMPEL,
  RABAT_SATS_UDLAET,
  procentAf,
  procentDifferens,
  procentForskel,
  rabatProcent,
} from "./procent";
import { formatBelob, formatNumber, formatSvenskText } from "./format";
import { elberegnerMetaBeskrivelse } from "./elforbrug";
import { MAANEDSOPSPARING_EKSEMPEL } from "./opsparing";
import { POMODORO_STANDARD, pomodoroSaetVarighed, pomodorosPaa, MS_PR_MINUT, MS_PR_TIME, NORMAL_ARBEJDSDAG_TIMER } from "./tidsvaerktoej";
import { BMI_BAAND, vaegtInterval } from "./bmi-voksen-grænser";
import { idealvaegtResultat, rundIdealvaegt } from "./idealvaegt";
import { RUMFANG_EKSEMPEL, LITER_PR_KUBIKMETER } from "./rumfang";
import { AREAL_EKSEMPEL, KVADRATCENTIMETER_PR_KVADRATMETER } from "./areal";
import { KVADRATALEN_I_M2, TONDE_LAND_I_M2, omregnAreal } from "./areal-omregner";
import { OMKREDS_EKSEMPEL } from "./omkreds";
import { RETVINKLET_EKSEMPEL } from "./retvinklet-trekant";
import { HUNDEALDER_EKSEMPEL, menneskeAar, regnestykke } from "./hundealder";
import { SOEVN_EKSEMPEL, soevnInterval, soevnbehovFaqSvar } from "./soevnbehov";
import { KOFFEIN_EKSEMPEL, KOFFEIN_GRAENSER, koffeinBeregning, koffeinFaqSvar } from "./koffein";
import { BYGGEPRIS_NIVEAUER, beregnByggepris } from "./byggepris";
import {
  GAELDSFAKTOR_STANDARD,
  LAANEKAPACITET_EKSEMPEL,
  REALKREDIT_MAKS_PCT,
  UDBETALING_MIN_PCT,
  beregnLaanekapacitet,
} from "./laanekapacitet";
import {
  LAANETYPE_EKSEMPEL_AARSRENTE,
  LAANETYPE_EKSEMPEL_HOVEDSTOL,
  LAANETYPE_EKSEMPEL_LOEBETID,
  laanetypeEksempelFor,
  laanetypeEksempelKryds,
} from "./laantype";
import {
  SEERAFSTAND_FJERN_GRAD,
  SEERAFSTAND_NAER_GRAD,
  beregnSeerafstand,
  beregnSkarmMaal,
} from "./skaermstorrelse";
import { LEASING_EKSEMPEL, beregnLeasingSammenlign, leasingSammenlignFaqSvar } from "./leasing";
import {
  BROKOST_KATEGORIER,
  BROKOST_RABATTER,
  BROKOST_START,
  BROPRISER_KILDE,
  brokostForskel,
  brokostKategori,
} from "./brokost";
import {
  ORESUND_GO_AARSAFGIFT,
  ORESUND_START,
  ORESUND_START_TURE,
  oresundKategori,
} from "./oresundsbroen";
import { NUTIDSKRONER_EKSEMPEL_AAR, omregnTilNutidskroner } from "./nutidskroner";
import { PORTO_KILDE, PORTO_REKOMMANDERET_FRA_KR, beregnPorto } from "./porto";
import { beregnGaveafgift, gaveRelationerFor } from "./gaveafgift";
import { KIRKESKAT_EKSEMPEL_INDKOMST, kirkeskatFor } from "./kirkeskat";
import { beregnSkat } from "./skattefordeling";
import { SYGEDAGPENGE_2026 } from "./sygedagpenge";
import { kommunerFor, kommunerSnitFor } from "./kommuner";
import { MALING_DAEKNING_M2_PR_LITER, MALING_STANDARD_SPILD_PCT } from "./maling";
import { FLISER_EKSEMPEL, FLISER_STANDARD_SPILD_PCT, fliserEksempel, fliserPrKvadratmeter } from "./fliser";
import {
  GRUS_EKSEMPEL,
  GRUS_MATERIALER,
  beregnGrus,
  grusEksempel,
  grusMaterialeVedId,
} from "./sand-og-grus";
import { GRAM_TIL_DL_EKSEMPEL, dlTilGram, formatGramTilDl, gramTilDl, gramTilDlEksempel, vareVedId } from "./gram-til-dl";
import { PORTIONER_EKSEMPEL, beregnPortioner, formatPortion, vareVedId as portionVareVedId } from "./portioner";
import {
  OPSKRIFT_EKSEMPEL_DATA,
  OPSKRIFT_META_BESKRIVELSE,
  OPSKRIFT_META_TITEL,
} from "./opskrift-kalorier";
import {
  FRADRAGSVAERDI_PCT,
  boernebidragSatserFor,
  boernebidragEksempel,
  formaterGrae,
} from "./boernebidrag";
import { PENSIONSALDER_EKSEMPEL, pensionsalderEksempel } from "./pensionsalder";
import {
  MADVARER,
  MADVARER_KILDE,
  PROTEIN_META_BESKRIVELSE,
  PROTEIN_META_TITEL,
  gramForProtein,
  madvareMedNavn,
  proteinRangliste,
  proteinTal,
} from "./protein-i-madvarer";
import {
  KULHYDRAT_META_BESKRIVELSE,
  KULHYDRAT_META_TITEL,
  kulhydratRangliste,
  kulhydratTal,
} from "./kulhydrater-i-madvarer";
import {
  FEDT_META_BESKRIVELSE,
  FEDT_META_TITEL,
  fedtRangliste,
  fedtTal,
  gramForFedt,
} from "./fedt-i-madvarer";
import {
  SUKKER_MADVARER,
  SUKKER_META_BESKRIVELSE,
  SUKKER_META_TITEL,
  gramForSukker,
  sukkerRangliste,
  sukkerTal,
  sukkerVareMedNavn,
} from "./sukker-i-madvarer";
import {
  NATRIUM_ANBEFALING_MG,
  SALT_ANBEFALING_G,
  SALT_KILDE,
  SALT_MADVARER,
  saltMetaBeskrivelse,
  saltMetaTitel,
  saltRangliste,
  salt100g,
  saltIgram,
  saltTal,
  saltVareMedNavn,
} from "./salt-i-madvarer";
import {
  FIBER_ANBEFALING_G,
  FIBER_KILDE,
  FIBER_MADVARER,
  andelAfAnbefaling,
  fiber100g,
  fiberIgram,
  fiberMetaBeskrivelse,
  fiberMetaTitel,
  fiberRangliste,
  fiberTal,
  fiberVareMedNavn,
  gramForAnbefaling,
} from "./fiber-i-madvarer";
import {
  JERN_KILDE,
  JERN_MADVARER,
  JERN_RI_KVINDE_MG,
  JERN_RI_MAND_MG,
  andelAfAnbefaling as jernAndelAfAnbefaling,
  gramForAnbefaling as jernGramForAnbefaling,
  jern100g,
  jernIgram,
  jernMetaBeskrivelse,
  jernMetaTitel,
  jernRangliste,
  jernTal,
  jernVareMedNavn,
} from "./jern-i-madvarer";
import {
  CALCIUM_ANBEFALING_MG,
  CALCIUM_AR_MG,
  CALCIUM_KILDE,
  CALCIUM_MADVARER,
  CALCIUM_RI_MG,
  CALCIUM_UL_MG,
  andelAfAnbefaling as calciumAndelAfAnbefaling,
  calcium100g,
  calciumIgram,
  calciumMetaBeskrivelse,
  calciumMetaTitel,
  calciumRangliste,
  calciumTal,
  calciumVareMedNavn,
} from "./calcium-i-madvarer";
import {
  MAGNESIUM_AI_KVINDE_MG,
  MAGNESIUM_AI_MAND_MG,
  MAGNESIUM_AR_KVINDE_MG,
  MAGNESIUM_AR_MAND_MG,
  MAGNESIUM_KILDE,
  MAGNESIUM_MADVARER,
  MAGNESIUM_UL_MG,
  andelAfAnbefaling as magnesiumAndelAfAnbefaling,
  magnesium100g,
  magnesiumIgram,
  magnesiumMetaBeskrivelse,
  magnesiumMetaTitel,
  magnesiumRangliste,
  magnesiumTal,
  magnesiumVareMedNavn,
} from "./magnesium-i-madvarer";
import {
  ZINK_ANBEFALING_MG,
  ZINK_AR_KVINDE_MG,
  ZINK_AR_MAND_MG,
  ZINK_KILDE,
  ZINK_MADVARER,
  ZINK_RI_KVINDE_MG,
  ZINK_RI_MAND_MG,
  ZINK_UL_MG,
  andelAfAnbefaling as zinkAndelAfAnbefaling,
  zink100g,
  zinkIgram,
  zinkMetaBeskrivelse,
  zinkMetaTitel,
  zinkRangliste,
  zinkTal,
  zinkVareMedNavn,
} from "./zink-i-madvarer";
import {
  KALIUM_AI_MG,
  KALIUM_AR_MG,
  KALIUM_KILDE,
  KALIUM_MADVARER,
  andelAfAnbefaling as kaliumAndelAfAnbefaling,
  kalium100g,
  kaliumIgram,
  kaliumMetaBeskrivelse,
  kaliumMetaTitel,
  kaliumRangliste,
  kaliumTal,
  kaliumVareMedNavn,
} from "./kalium-i-madvarer";
import {
  VITAMIN_D_ANBEFALING_UG,
  VITAMIN_D_AR_UG,
  VITAMIN_D_RI_75_PLUS_UG,
  VITAMIN_D_RI_UG,
  VITAMIN_D_RI_UDEN_SOL_UG,
  VITAMIN_D_UL_UG,
  VITAMIN_D_VARER,
  VITAMIN_D_KILDE,
  andelAfAnbefaling as dAndelAfAnbefaling,
  d100g,
  dIgram,
  gramForAnbefaling as dGramForAnbefaling,
  rangliste as dRangliste,
  vareMedNavn as dVareMedNavn,
  vitaminDTal,
} from "./vitamin-d";
import {
  JODVARER,
  JOD_AI_UG,
  JOD_AR_UG,
  JOD_KILDE,
  JOD_UL_UG,
  andelAfAnbefaling as jodAndelAfAnbefaling,
  gramForAnbefaling as jodGramForAnbefaling,
  jod100g as jod100gVare,
  jodIgram,
  jodTal,
  rangliste as jodRangliste,
  vareMedNavn as jodVareMedNavn,
} from "./jod-i-madvarer";
import {
  AEG_MG,
  KOLESTEROL_ANBEFALING_KILDE,
  KOLESTEROL_KILDE,
  KOLESTEROLVARER,
  antalAeg,
  kolesterol100gForNavn,
  kolesterolIgram,
  kolesterolTal,
  vareMedNavn as kolesterolVareMedNavn,
} from "./kolesterol-i-madvarer";
import {
  VITAMIN_C_ANBEFALING_MG,
  VITAMIN_C_AR_KVINDE_MG,
  VITAMIN_C_AR_MAND_MG,
  VITAMIN_C_RI_KVINDE_MG,
  VITAMIN_C_RI_MAND_MG,
  VITAMIN_C_RYGENDE_EKSTRA_MG,
  VITAMIN_C_KILDE,
  VITAMIN_C_VARER,
  KARTOFFEL_KOGT_C_MG_100G,
  andelAfAnbefaling as cAndelAfAnbefaling,
  c100g,
  cIgram,
  gramForAnbefaling as cGramForAnbefaling,
  rangliste as cRangliste,
  vareMedNavn as cVareMedNavn,
  vitaminCTal,
} from "./vitamin-c";
import {
  VITAMIN_B12_AI_UG,
  VITAMIN_B12_AR_UG,
  VITAMIN_B12_KILDE,
  VITAMIN_B12_NORDISK_INDTAG,
  VITAMIN_B12_VARER,
  andelAfAnbefaling as bAndelAfAnbefaling,
  b100g,
  b12Tal,
  bIgram,
  gramForAnbefaling as bGramForAnbefaling,
  rangliste as bRangliste,
  vareMedNavn as bVareMedNavn,
} from "./vitamin-b12";
import {
  ALKOHOL_DRIKKE,
  beregnAlkoholKalorier,
  drikMedNavn,
  kcalIServering,
  alkoholGramIServering,
  GRAM_PR_GENSTAND,
} from "./kalorier-i-alkohol";

import {
  BETON_STANDARD_SPILD_PCT,
  BETON_TOM_MAKS_PR_M3,
  BETON_TOM_MIN_PR_M3,
  STOEBEMIX_POSE_KG,
  STOEBEMIX_POSE_LITER,
  beregnBeton,
} from "./beton";
import {
  BR18_OMBYGNING,
  BYGNINGSDELER,
  ISOLERINGSMATERIALER,
  ISOLERING_EKSEMPEL,
  beregnIsolering,
  materialeVedId,
  tykkelseForU,
} from "./isolation";
/**
 * `/kalorier-i-alkohol`s egne tal til titel, beskrivelse og FAQ. Alle værdier er
 * modullets udregning for serveringen, så en sætning aldrig lover et andet tal
 * end tabellen viser (punkt 11).
 */
const ALK = drikMedNavn("Øl, almindelig")!;
const ALK_LET = drikMedNavn("Øl, let")!;
const ALK_STAERK = drikMedNavn("Øl, stærk")!;
const ALK_ROEDVIN = drikMedNavn("Vin, rød")!;
const ALK_HVIDVIN = drikMedNavn("Vin, hvid")!;
const ALK_ROSEVIN = drikMedNavn("Rosévin")!;
const ALK_SOEDVIN = drikMedNavn("Sødvin")!;
const ALK_SPIRIT = drikMedNavn("Spirit, 40 % (vodka, gin, rom)")!;
const ALK_WHISKY = drikMedNavn("Whisky, 43 %")!;
const ALK_ALKOHOLFRI = drikMedNavn("Alkoholfri øl")!;
function tal(n: number, decimaler = 0): string {
  return n.toLocaleString("da-DK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimaler,
  });
}
const ALK_TO_OEL_EN_VIN = beregnAlkoholKalorier({ oel: 2, roedvin: 1 });

/**
 * `/gram-til-dl`s egne tal til titel, beskrivelse og FAQ. De læser
 * `gramTilDlEksempel()` — samme modul som værktøjet — så eksemplet i metadata
 * og svarene i FAQ'en ikke kan glide fra beregningen (punkt 11).
 */
const GRAM_TIL_DL_EKS = gramTilDlEksempel();
const GRAM_TIL_DL_EKS_VARE = vareVedId(GRAM_TIL_DL_EKSEMPEL.vareId)!;
const GRAM_TIL_DL_EKS_MAENGDE = formatGramTilDl(GRAM_TIL_DL_EKSEMPEL.maengde, 0);
const GRAM_TIL_DL_EKS_SVAR = formatGramTilDl(GRAM_TIL_DL_EKS.svar, 2);
const GRAM_TIL_DL_META_TITEL = `Gram til dl: ${GRAM_TIL_DL_EKS_MAENGDE} g ${GRAM_TIL_DL_EKS_VARE.navn.toLowerCase()} = ${GRAM_TIL_DL_EKS_SVAR} dl`;
const GRAM_TIL_DL_META_BESKRIVELSE = `Omregn gram til dl og dl til gram for mel, sukker, havregryn og 18 andre ingredienser. 1 dl ${GRAM_TIL_DL_EKS_VARE.navn.toLowerCase()} vejer ca. ${GRAM_TIL_DL_EKS_VARE.gramPrDl} g.`;
/** Et par af de mest søgte omregninger, regnet af modulet. */
const GRAM_TIL_DL_SUKKER_2DL = formatGramTilDl(dlTilGram(2, vareVedId("sukker")!.gramPrDl), 0);
const GRAM_TIL_DL_HAVREGRYN_100G = formatGramTilDl(gramTilDl(100, vareVedId("havregryn")!.gramPrDl), 1);
const GRAM_TIL_DL_MEL_100G = formatGramTilDl(gramTilDl(100, vareVedId("hvedemel")!.gramPrDl), 2);

/**
 * `/portioner`s egne tal til titel, beskrivelse og FAQ. De læser
 * `beregnPortioner()` — samme modul som værktøjet — så eksemplet i metadata og
 * svarene i FAQ'en ikke kan glide fra beregningen (punkt 11).
 */
const PORTIONER_PASTA = portionVareVedId("pasta-toerret")!;
const PORTIONER_KARTOFLER = portionVareVedId("kartofler")!;
const PORTIONER_RIS = portionVareVedId("ris")!;
const PORTIONER_EKS = beregnPortioner(PORTIONER_EKSEMPEL.antalPersoner);
const PORTIONER_EKS_PASTA = PORTIONER_EKS.find((r) => r.id === "pasta-toerret")!;
const PORTIONER_META_TITEL = `Portioner pr. person: pasta ${PORTIONER_PASTA.min}-${PORTIONER_PASTA.max} g, kartofler ${PORTIONER_KARTOFLER.min}-${PORTIONER_KARTOFLER.max} g`;
const PORTIONER_META_BESKRIVELSE = `Hvor meget mad skal der beregnes pr. person? Se anbefalede mængder for pasta, ris, kartofler og kød, og regn mængden ud til dit antal gæster.`;

/** De to opskrifter FAQ'en regner med — samme tal som sidens egen brødtekst. */
const OPSKRIFT_CARBONARA = OPSKRIFT_EKSEMPEL_DATA[0];
const OPSKRIFT_GROED = OPSKRIFT_EKSEMPEL_DATA[1];
const opskriftTal = (vaerdi: number) =>
  formatNumber(vaerdi, "da", { maximumFractionDigits: 0 });

/**
 * `/fliser`s egne tal til titel, beskrivelse og FAQ. De læser `fliserEksempel()`
 * — samme modul som værktøjet — så eksemplet i metadata og svarene i FAQ'en
 * ikke kan glide fra beregningen (punkt 11).
 */
const FLISER_EKS = fliserEksempel();
const FLISER_FORMAT = `${FLISER_EKSEMPEL.fliseBreddeCm}x${FLISER_EKSEMPEL.fliseHoejdeCm}`;
const FLISER_META_TITEL = `Fliseberegner: ${formatNumber(FLISER_EKS.arealM2, "da")} m² i ${FLISER_FORMAT} = ${FLISER_EKS.fliserMedSpild} fliser`;
const FLISER_META_BESKRIVELSE = `Beregn antal fliser til gulv eller væg. Et rum på ${FLISER_EKSEMPEL.laengdeM} x ${FLISER_EKSEMPEL.breddeM} m med ${FLISER_FORMAT}-fliser kræver ${FLISER_EKS.fliserMedSpild} fliser.`;
/** Fliser pr. m² for de formater FAQ'en nævner, regnet af modulet. */
const FLISER_PR_M2_60 = formatNumber(fliserPrKvadratmeter(60, 60), "da", { maximumFractionDigits: 2 });
const FLISER_AREAL_60_M2 = formatNumber((60 * 60) / 10000, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const FLISER_PR_M2_30 = formatNumber(fliserPrKvadratmeter(30, 30), "da", { maximumFractionDigits: 1 });
const FLISER_PR_M2_20 = formatNumber(fliserPrKvadratmeter(20, 20), "da", { maximumFractionDigits: 0 });
const FLISER_PR_M2_10 = formatNumber(fliserPrKvadratmeter(10, 10), "da", { maximumFractionDigits: 0 });

const GRUS_EKS = grusEksempel();
const GRUS_META_TITEL = `Sandberegner: ${formatNumber(GRUS_EKS.arealM2, "da")} m² i ${formatNumber(GRUS_EKS.lagCm, "da")} cm = ${formatNumber(GRUS_EKS.volumenMedSpildM3, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m³`;
const GRUS_META_BESKRIVELSE = `Beregn hvor meget sand eller grus du skal bruge. ${formatNumber(GRUS_EKS.arealM2, "da")} m² med ${formatNumber(GRUS_EKS.lagCm, "da")} cm lag kræver ${formatNumber(GRUS_EKS.volumenMedSpildM3, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m³ — cirka ${formatNumber(GRUS_EKS.tonMedSpild, "da", { maximumFractionDigits: 1 })} ton.`;
/** En indkørsel på 30 m² med 15 cm stabilgrus, som FAQ'en regner på. */
const GRUS_INDRIVE = beregnGrus({ laengdeM: 6, breddeM: 5, materialeId: "stabilgrus", lagCm: 15, spildPct: 10 });
const GRUS_AFRETNINGSSAND = grusMaterialeVedId("afretningssand");
const GRUS_STABILGRUS = grusMaterialeVedId("stabilgrus");
const GRUS_BUNDSIKRING = grusMaterialeVedId("bundsikring");
const grus2 = (n: number) => formatNumber(n, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const grus1 = (n: number) => formatNumber(n, "da", { maximumFractionDigits: 1 });

/** En terrasseplade på 4 × 4 m i 10 cm, som FAQ'en regner på. */
const BETON_TERRASSE = beregnBeton({
  elementId: "plade",
  laengdeM: 4,
  breddeM: 4,
  tykkelseCm: 10,
  spildPct: BETON_STANDARD_SPILD_PCT,
});
/** Et randfundament på en 8 × 6 m grund, 20 × 50 cm tværsnit. */
const BETON_FUNDAMENT = beregnBeton({
  elementId: "fundament",
  laengdeM: 8,
  breddeM: 6,
  fundamentBreddeCm: 20,
  fundamentDybdeCm: 50,
  spildPct: BETON_STANDARD_SPILD_PCT,
});
const beton2 = (n: number) => formatNumber(n, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const beton1 = (n: number) => formatNumber(n, "da", { maximumFractionDigits: 1 });
const beton0 = (n: number) => formatNumber(n, "da", { maximumFractionDigits: 0 });
/** Sidens egne tal til titel og beskrivelse: 20 kg-posens udbytte i liter. */
const BETON_META_TITEL = `Betonberegner: 4 × 4 m i 10 cm = ${beton2(BETON_TERRASSE.volumenM3)} m³ (${beton0(BETON_TERRASSE.poser20kg)} poser à ${STOEBEMIX_POSE_KG} kg)`;
const BETON_META_BESKRIVELSE = `Beregn hvor meget beton du skal bruge. En 20 kg-pose støbemix giver ca. ${beton0(STOEBEMIX_POSE_LITER)} liter, så 1 m³ er ${beton0(1000 / STOEBEMIX_POSE_LITER)} poser. Se m³, liter og vægt for plade, fundament og søjler.`;

/** Sidens egne tal til `/isolation`, beregnet med samme funktion som værktøjet. */
const ISOLERING_LOFT_STENULD = beregnIsolering(ISOLERING_EKSEMPEL);
const ISOLERING_LOFT_GLASULD = tykkelseForU("loft", "glasuld", 0.2);
const ISOLERING_LOFT_PIR = tykkelseForU("loft", "pir", 0.2);
const ISOLERING_VAEG_STENULD = tykkelseForU("vaeg", "stenuld", 0.3);
const ISOLERING_GULV_STENULD = tykkelseForU("gulv", "stenuld", 0.2);
const ISOLERING_OMBYG = tykkelseForU("loft", "stenuld", BR18_OMBYGNING.loft);
const iso2 = (n: number) => formatNumber(n, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const iso1 = (n: number) => formatNumber(n, "da", { maximumFractionDigits: 1 });
const iso3 = (n: number) => formatNumber(n, "da", { maximumFractionDigits: 3 });
const iso0 = (n: number) => formatNumber(n, "da", { maximumFractionDigits: 0 });
const ISOLERING_META_TITEL = `Isolationsberegner: ${iso1(ISOLERING_LOFT_STENULD.tykkelseCm)} cm stenuld på loftet`;
const ISOLERING_META_BESKRIVELSE = `Beregn hvor tyk isoleringen skal være. Regnestykket er U = 1 / (Rsi + d/λ + Rse), så 100 m² loft til ${iso2(BYGNINGSDELER[0].brKrav)} W/m²K kræver ${iso1(ISOLERING_LOFT_STENULD.tykkelseCm)} cm stenuld eller ${iso1(ISOLERING_LOFT_PIR)} cm PIR.`;

/** "12,01 %", marked while a bill would change the year's rate. */
const bundskatPct = (aar: number) =>
  `${formatNumber(satserFor(aar).skat.bundskat * 100, "da", { maximumFractionDigits: 2 })} %${foreloebigMarkering(aar, "skat.bundskat")}`;

/**
 * Sidens egne tal til `/brokost`. De læser samme konstanter som værktøjet, så
 * brødteksten, FAQ'en og værktøjet ikke kan komme til at sige hver sit.
 */
const BROKOST_START_KAT = brokostKategori(BROKOST_START)!;
const BROPRISER_AAR = BROPRISER_KILDE.aar;
const PORTO_AAR = PORTO_KILDE.aar;
const BROKOST_START_KR = heleKroner(BROKOST_START_KAT.eksprespris);
const BROKOST_KORT_KR = heleKroner(BROKOST_START_KAT.kortpris!);
const BROKOST_FORSKEL_KR = heleKroner(brokostForskel(BROKOST_START_KAT)!);
const BROKOST_RETUR_KR = heleKroner(BROKOST_START_KAT.eksprespris * 2);
const BROKOST_AFTEN_KR = heleKroner(BROKOST_START_KAT.eksprespris * 2 - BROKOST_RABATTER.aften);
const BROKOST_WEEKEND_KR = heleKroner(BROKOST_RABATTER.weekend);
const BROKOST_ANHAENGER_KR = heleKroner(brokostKategori("personbil-anhaenger-over-6")!.eksprespris);
const BROKOST_CAMPER_KR = heleKroner(brokostKategori("autocamper-10")!.eksprespris);
const BROKOST_CAMPERAFTALE_KR = heleKroner(brokostKategori("autocamper-aftale")!.eksprespris);

/**
 * Sidens egne tal til Øresundsbroen, samme princip som for Storebælt.
 */
const ORESUND_START_KAT = oresundKategori(ORESUND_START)!;
const ORESUND_START_GO_KR = heleKroner(ORESUND_START_KAT.go);
const ORESUND_START_ONLINE_KR = heleKroner(ORESUND_START_KAT.online);
const ORESUND_START_NORMAL_KR = heleKroner(ORESUND_START_KAT.normal);
const ORESUND_START_RETUR_KR = heleKroner(ORESUND_START_KAT.normal * 2);
const ORESUND_GO_AARSAFGIFT_KR = heleKroner(ORESUND_GO_AARSAFGIFT);
const ORESUND_START_AAR_GO_KR = heleKroner(
  ORESUND_GO_AARSAFGIFT + ORESUND_START_KAT.go * 2 * ORESUND_START_TURE
);
const ORESUND_START_AAR_NORMAL_KR = heleKroner(ORESUND_START_KAT.normal * 2 * ORESUND_START_TURE);

/**
 * Titlens regnede eksempel til `/nutidskroner`. Det læses fra `nutidskroner.ts`
 * — samme modul som værktøjet og eksempeltabellen på siden bruger — så titlen
 * ikke kan love et andet tal, end beregneren viser.
 */
export const NUTIDSKRONER_TITEL_EKSEMPEL = (() => {
  const aar = NUTIDSKRONER_EKSEMPEL_AAR[1]; // 1990
  const beloeb = Math.round(omregnTilNutidskroner(10_000, aar)!.beloeb);
  return `10.000 kr. fra ${aar} = ${beloeb.toLocaleString("da-DK")} kr.`;
})();
import { leasingSeEksempelTekster } from "./leasing-eksempler";
import { procentpointForskelFaqSvar } from "./procentpoint";
import {
  dagpengeEfterSkatFaqSvar,
  dagpengeKroner,
  dagpengeNyuddannetFaqSvar,
  dagpengeNyuddannetPeriodeFaqSvar,
  dagpengeTimer,
} from "./dagpenge-satser";
import { markedsprisFaqSvar } from "./timepris-markedspriser";
import { timerIPeriodeFaqSvar } from "./timer-periode";
import { ugeDatoerFaqSvar } from "./ugenummer";
import { dageIAar, dageMellemIsoDatoer, ugedagResultat } from "./ugedag";
import { distanceEksempelFaqSvar, triatlonCykelAndelFaqSvar, triatlonTotalFaqSvar } from "./pace";
import { kalorierFaqItems, kalorierOverskrifter } from "./kalorier-eksempler";
import { aktieskatFor } from "./aktieskat-eksempler";
import { vaegttabFaqItems, vaegttabOverskrifter } from "./vaegttab-eksempler";
import { pensionFor } from "./pension-eksempler";
import { aeldrecheckSideTekst, folkepensionSideTekst } from "./folkepension-tekst";
import { annuitetsEksempel, hovedEksempel } from "./rente-eksempler";
import { beregnLaaneplan, FORBRUGSLAAN_EKSEMPEL, sammenlign as sammenlignLaan } from "./laaneplan";
import { eksempelBarnFor } from "./arveafgift";
import { alderSideTekst, erstatAlderTokens } from "./alder-side-tekst";
import { dageTilDecember } from "./dage-mellem-datoer";
import { iDagPaSiden } from "./lokal-dato";
import { getHelligdage, helligdagsnavne } from "./helligdage";
import { pinseAfstande, pinseInterval } from "./pinse-intervaller";
import { estimerNettoMaaned } from "./barsel/netto";
import { PROMILLE_EKSEAMPLER, formatPromille, formatTimer } from "./promille-eksempler";
import { efterloenAldersSvar, efterloenFor } from "./efterloen-eksempler";
import { loenBelob, loenEfterSkatFor } from "./loen-efter-skat-eksempler";
import { rentefradragFor } from "./rentefradrag-eksempler";
import { topskatFor } from "./topskat-eksempler";
import { boernepengeFor } from "./boernepenge-eksempler";
import {
  kvadratmeterEksempelAreal,
  kvadratmeterEksempelLignelse,
  kvadratmeterEksempelProdukt,
  kvadratmeterFaqSvar,
} from "./kvadratmeter-eksempler";
import { konfirmationFaqSvar } from "./konfirmation-eksempler";
import { fartOmregningsFakta } from "./fart-omregner";
import { PROMILLEGRANSE, PROMILLEGRANSE_UDLAND, PROMILLEGROV_SE } from "./promille";
import { SVENSK_SKATT as SV_SKATT, SVENSK_SKATT_TAL } from "./svensk-skatt";
import {
  PROMILLE_GENSTANDE_RAEKKER,
  formatPromilleTabel,
  genstandeTilGraense,
  vaegtNogle,
} from "./promille-genstande";

/**
 * Alle tal i `/ugedag` og `/veckodag`s tekst, titel og FAQ er regnet her af
 * `ugedag.ts` — altså af de **samme** funktioner værktøjet kalder. Punkt 11 i
 * kvalitetsreglerne: en påstand i tekst er kode. Hvis brødteksten skrev
 * «torsdag» ved siden af et regnestykke, der siger onsdag, ville en læser
 * miste tilliden til hele siden — og det er præcis den fejl, `tidszone.ts`
 * havde med Danmark mod Australien.
 *
 * Eksemplerne er færdige, kontrollerede datoer: 1. januar 2026 (en torsdag) og
 * 24.–25. december 2026 (torsdag og fredag). Ingen af dem er «i dag», så
 * brødteksten siger det samme i morgen som i dag — en dynamisk eksempeltekst
 * ville få Google til at genspejle en ny titel hver dag.
 */
const UGEDAG_EKSEMPEL = ugedagResultat("2026-01-01", "da")!;
const UGEDAG_EKSEMPEL_SE = ugedagResultat("2026-01-01", "se")!;
const UGEDAG_JULEAFTEN = ugedagResultat("2026-12-24", "da")!;
const UGEDAG_JULEAFTEN_SE = ugedagResultat("2026-12-24", "se")!;
/** 1. januar 2027 er 365 dage efter 1. januar 2026 — 2026 er ikke et skudår. */
const UGEDAG_AAR_2026 = dageIAar(2026);
const UGEDAG_DAGE_2026_2027 = dageMellemIsoDatoer("2026-01-01", "2027-01-01")!;

/**
 * Alle tal paa `/porto` er regnet af `beregnPorto` selv — altsaa af den samme
 * funktion værktøjet kalder (punkt 11: en påstand i tekst er kode). Priserne
 * kommer fra dao's egen prisliste, læst pr. 9. oktober 2026; skifter dao
 * prisliste, flytter titlen, tabellen og hvert FAQ-svar med ét ændring.
 */
const PORTO_DA_100 = beregnPorto({ destination: "danmark", type: "almindelig", vaegtGram: 50 });
const PORTO_DA_250 = beregnPorto({ destination: "danmark", type: "almindelig", vaegtGram: 200 });
const PORTO_PLUS_100 = beregnPorto({ destination: "danmark", type: "plus", vaegtGram: 50 });
const PORTO_PLUS_250 = beregnPorto({ destination: "danmark", type: "plus", vaegtGram: 200 });
const PORTO_UDLAND_100 = beregnPorto({ destination: "udlandet", type: "almindelig", vaegtGram: 50 });
const PORTO_UDLAND_250 = beregnPorto({ destination: "udlandet", type: "almindelig", vaegtGram: 200 });
const PORTO_JULEKORT = beregnPorto({
  destination: "danmark",
  type: "almindelig",
  vaegtGram: 20,
  antal: 10,
});

/**
 * Formateringen i de to momssvar, der laeser et tal ud af `MOMS_LANDE`. Den er
 * laest her og ikke i svaret, fordi ellers ville hvert sprog skrive sit eget
 * talformat ved siden af tabellens.
 */
const MOMS_FAQ_FORMAT = {
  da: {
    procent: (tal: number) => formatNumber(tal, "da", { maximumFractionDigits: 1 }),
    pris: (tal: number) => `${formatNumber(tal, "da", { maximumFractionDigits: 2 })} kr.`,
  },
  se: {
    procent: (tal: number) => formatNumber(tal, "se", { maximumFractionDigits: 1 }),
    pris: (tal: number) => `${formatNumber(tal, "se", { maximumFractionDigits: 2 })} kr`,
  },
} as const;

/**
 * De to importmoms-svar på `/moms` — «hvad koster det at købe noget uden for
 * EU» og «er der moms på Temu». Kaldet kommer fra dansk autocomplete 6/10
 * 21:5x: «import moms kalkulator» og «told og moms kalkulator» under «moms
 * kalkulator», «told moms beregner» under «moms beregner» og «moms på temu»
 * under «moms på».
 *
 * Alle beløb læses fra `beregnImportmoms` — samme regnestykke som værktøjet på
 * siden bruger — så svaret ikke kan glide fra den beregning, læseren kan se.
 * KILDER (læst 6/10 2026): ML § 32 stk. 1 og § 33, Rådets forordning (EU)
 * 2026/382, og toldst.dk/borger/internethandel/internethandel-uden-for-eu.
 */
const importmomsSvar = (lang: "da" | "se") => {
  const f = MOMS_FAQ_FORMAT[lang];
  const r = beregnImportmoms(IMPORTMOMS_EKEMPEL)!;
  const grænse = f.pris(EGENVAERDI_GRENSE_KR_OMRUND);
  return lang === "da"
    ? {
        spg1: "Hvad koster det at købe noget uden for EU?",
        svar1: `Varer købt uden for EU er altid pålagt 25 % dansk moms, og momsgrundlaget er varens pris, fragten og tolden (momslovens § 32 stk. 1). En pakke på ${f.pris(r.egenvaerdi)} med ${f.pris(r.fragt)} i fragt og ${r.vareposter} vareposter har ${f.pris(r.told)} i told, så momsgrundlaget er ${f.pris(r.momsgrundlag)} og momsen ${f.pris(r.moms)} — i alt ${f.pris(r.iAlt)} Under 150 EUR (${grænse}) er der fra 1. juli 2026 3 EUR (ca. 22 kr.) i told pr. varepost. Over det gælder den toldsats, EU's toldtarif giver for netop den vare, så den skal du slå op.`,
        spg2: "Er der moms på varer fra Temu, Shein og andre netbutikker uden for EU?",
        svar2: `Ja. Siden 1. juli 2021 er der ingen importmoms-fritagelse længere for varer under 22 EUR, så alle varer købt uden for EU er pålagt 25 % dansk moms, uanset prisen. Er pakken under 150 EUR (${grænse}), betaler du 3 EUR (ca. 22 kr.) i told pr. varepost oveni, og er den over, betaler du den tarifmæssige toldsats.`,
      }
    : {
        spg1: "Vad kostar det att köpa något utanför EU?",
        svar1: `Varor köpta utanför EU är alltid momsbelagda med 25 %, och beskattningsunderlaget är varans pris, frakten och tullen (EU:s momsdirektiv artikel 74). Ett paket på ${f.pris(r.egenvaerdi)} med ${f.pris(r.fragt)} i frakt och ${r.vareposter} varuposter har ${f.pris(r.told)} i tull, så underlaget är ${f.pris(r.momsgrundlag)} och momsen ${f.pris(r.moms)} — totalt ${f.pris(r.iAlt)} Under 150 EUR (${grænse}) gäller från 1 juli 2026 3 EUR (ca 22 kr) i tull per varupost. Över det gäller tullsatsen i EU:s tulltaxa för just den varan.`,
        spg2: "Finns moms på varor från länder utanför EU, som Temu och Shein?",
        svar2: `Ja. Sedan 1 juli 2021 finns ingen längre importmomsbefrielse för varor under 22 EUR, så alla varor köpta utanför EU är momsbelagda med 25 %, oavsett priset. Är paketet under 150 EUR (${grænse}) betalar du 3 EUR (ca 22 kr) i tull per varupost, och är det över gäller tullsatsen i tulltaxan.`,
      };
};

/**
 * FAQ-svarene om "hvornår må jeg køre bil igen" har to forskellige tal: tiden
 * til at komme UNDER lovgrænsen, og tiden til at være helt ædru. Kun det
 * første må bruges til at køre bil — så de skrives fra eksempelmodulet,
 * der regner dem med samme formel som værktøjet bruger.
 */
const PROMILLE_4_OEL = PROMILLE_EKSEAMPLER[0];
const PROMILLE_4_OEL_ER = `${formatPromille(PROMILLE_4_OEL.promille)} ‰`;

/**
 * De svenske svar på "hur många promille är N öl" og "promillegränsen i
 * Danmark" — de to spørgsmål svensk autocomplete faktisk har (10/10
 * variationer under "promille efter"), og som `/promille` på beraknare.se
 * ikke svarade på. Tallene læses fra `promille-genstande`, som regner dem med
 * `beregnPromille` — samme modul som værktøjet — så FAQ'en og tabellen på
 * siden ikke kan komme i strid med hinanden eller med beregneren.
 */
const PROMILE_RAEKKE = (genstande: number) =>
  PROMILLE_GENSTANDE_RAEKKER.find((r) => r.genstande === genstande)!;
const PROMILE_80_MAND = (genstande: number) =>
  formatPromilleTabel(PROMILE_RAEKKE(genstande).promille[vaegtNogle(80, "mand")]);
const PROMILE_60_KVINDE = (genstande: number) =>
  formatPromilleTabel(PROMILE_RAEKKE(genstande).promille[vaegtNogle(60, "kvinde")]);
const PROMILE_70_MAND = (genstande: number) =>
  formatPromilleTabel(PROMILE_RAEKKE(genstande).promille[vaegtNogle(70, "mand")]);

/**
 * Hvor mange øl der skal til for den svenske grænse hos en 80 kg mand.
 *
 * FAQ'en påstod tidligere "nås alltså efter två öl", mens tabellen på samme
 * side viser 0,22 ‰ efter *én* øl, brødteksten ovenfor siger 1, og
 * `genstandeTilGraense` regner 1. Antallet læses derfra nu i stedet for at
 * være håndskrevet — punkt 11: et tal i teksten skal kunne verificeres.
 */
const PROMILE_GRAENSE_80_MAND_SE = genstandeTilGraense(80, "mand", PROMILLEGRANSE.se)!;

/**
 * `/pace`'s distance answers. Before this they were hand-typed sentences in
 * `faqItems` — "En halvmaraton er 21,0975 km. 1 time og 45 minutter er 4:59
 * pr. kilometer." — on a page whose every other number is computed, so the FAQ
 * could answer a different pace than the tool above it. They are built from
 * `distanceEksempelFaqSvar`, which calls `beregnPace`.
 */

export type PageData = {
  slug: string;
  title: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  category: string;
  breadcrumbCategory: string;
  breadcrumbCategoryHref: string;
  faqItems: { question: string; answer: string }[];
  schemaName: string;
  schemaDescription: string;
  schemaCategory: string;
};

const LEASING_SAMMENLIGN = beregnLeasingSammenlign(LEASING_EKSEMPEL)!;
/** De svenske strenge, der citerer samme eksempel. Se `leasing-eksempler`. */
const LEASING_SE = leasingSeEksempelTekster();

/**
 * `/fart`s omregnings-FAQ. Dansk autocomplete (hl=da, 6/10 20:3x) svarer
 * «km i timen omregner», «km i timen til miles per hour», «km i timen til
 * meter i sekundet» og «omregner knop til km» — den omvende vej, som
 * `FartOmregner` nu svarer på. Tallene læses fra `fart-omregner`, der regner
 * dem med præcise faktorer, så FAQ'en og værktøjet ikke kan glide fra
 * hinanden (punkt 11).
 */
const FART_OMREGNING = (() => {
  const da = fartOmregningsFakta("da");
  // `se` er formateret med `Intl` i svensk løbende tekst. Tallene her er alle
  // under 1.000, så der kommer ingen tusindtalsseparator ud af `Intl` — kun
  // decimalkomma, som er præcis `formatSvenskText`-formatet.
  const se = fartOmregningsFakta("se");
  return {
    daMil: da.milKm,
    daSomermil: da.somermilKm,
    daMs: da.meterPerSekund,
    daHundredeMs: da.eksempler[0].resultat,
    daHundredeKnop: da.eksempler[2].resultat,
    daTiKnop: da.eksempler[3].resultat,
    daSESSMph: da.eksempler[4].resultat,
    seSomermil: se.somermilKm,
    seMs: se.meterPerSekund,
    seHundredeMs: se.eksempler[0].resultat,
    seHundredeKnop: se.eksempler[2].resultat,
    seTiKnop: se.eksempler[3].resultat,
    seSESSMph: se.eksempler[4].resultat,
  };
})();

const kr = (value: number) => value.toLocaleString("da-DK");
const SKATTEPROCENT_EKSEMPEL_INDKOMST = 500_000;
/** Svensk løbende tekst: "643 000" og "32,38" — tallene fra `svensk-skatt`. */
const krSe = (tal: number) => formatSvenskText(tal);
const pctSe = (andel: number, dec = 0) => formatSvenskText(andel * 100, dec);

// ─── /husleje — "25.000 kr netto -> max ca. 7.500 kr/md" er udledt af
// HUSLEJE_STANDARD, som også er beregnerens starttilstand. Det er samme
// regnestykke, og derfor kan siden og værktøjet ikke glide fra hinanden.
const huslejeSvaer = `Tjener du ${kr(HUSLEJE_STANDARD.maanedligNettoLoen)} kr netto → max ca. ${kr(HUSLEJE_EKSEMPEL.maxBoligudgifter)} kr/md (30% reglen)`;

// ─── /husleje — nettoprisindeks. FAQ'en lover beløb, så beløbene skrives fra
// samme modul som siden bruger: en procent, der er kopieret ind i en sætning,
// kan ikke holde, når Danmarks Statistik offentliggør en ny måned.
const krH = (value: number) => value.toLocaleString("da-DK");
const npiPct = (pct: number) => pct.toLocaleString("da-DK");

// Nettoprisindekset og forbrugerprisindekset er to selvstændige tal, og
// hvilket der stiger mest, afhænger af året — det er derfor sætningen læser
// retningen fra tallene i stedet for at hævde den. Se `nettoprisindeks.ts`.
const npiRetning = nettoprisindeksUnderForbrugerprisindeks()
  ? "lavere end"
  : "højere end";

// ─── /braendstof — de tal, FAQ'en lover, udledt af de samme forudsætninger som
// sammenligningstabellen. Den gamle "50-70 %" holdt kun mod benzin (52,8 %)
// og var for højt mod diesel (40,2 %), som værktøjet selv viser.
const elModBenzinPct = procent1Decimals(besparelseProcent("benzin"));
const elModDieselPct = procent1Decimals(besparelseProcent("diesel"));
const elModDieselBreakEven = procent1Decimals(breakEvenKwhPris("diesel"));
const elPris = prisPrKm("el");
const benzinPris = prisPrKm("benzin");
const dieselPris = prisPrKm("diesel");
const krPrKm = (value: number, decimals: number) =>
  value.toFixed(decimals).replace(".", ",") + " kr. pr. km";
/** Procent med komma — dansk, svensk og norsk bruger ikke punktum. */
const pct = (value: number) => value.toFixed(1).replace(".", ",");

// ─── /vaegttab — titel og de fire beskrivelsesfelter lovede 2.209 / 2.759 /
// 550 kcal som tal i sætningen. De kommer nu fra `vaegttabEksempelTal`, som
// regner med præcis VaegttabBeregners egen formel, så søgeresultatet ikke kan
// love et tal, værktøjet ikke længere producerer. Dansk er byte-uændret.
const vaegttabDa = vaegttabOverskrifter("da");
const vaegttabNo = vaegttabOverskrifter("no");
const vaegttabSe = vaegttabOverskrifter("se");

/**
 * De to interval-svar i pinse-klyngen, regnet i `pinse-intervaller` i stedet
 * for skrevet i hånden. Afstandene 39, 49 og 50 dage følger af, at påskedagen
 * er en søndag, så de er ens i ethvert år — porten i `pinse-intervaller.test.ts`
 * låser dem over 61 år. Arbejdsdagene i perioden er derimod *ikke* konstante:
 * når kristi himmelfartsdag falder sidst i maj, kommer grundlovsdagen 5. juni
 * ind i perioden og tager én arbejdsdag med. Derfor står de tal også regnet.
 */
const PINSE_DA = pinseAfstande(2026, "da");
const PINSE_SE = pinseAfstande(2026, "se");
const PINSE_PERIODE_DA = pinseInterval(2026, "da");
const PINSE_PERIODE_SE = pinseInterval(2026, "se");
const PINSE_FRA_PAASKE_DA =
  `Der er ${PINSE_DA.pinse} dage fra påskedagen til pinsedagen og ` +
  `${PINSE_DA.andenPinse} dage til 2. pinsedag — altid, hvert år. ` +
  `Kristi himmelfartsdag er påskedag plus ${PINSE_DA.himmelfart} dage, så ` +
  `mellem kristi himmelfartsdag og pinsedagen er der ${PINSE_DA.himmelfartTilPinse} dage. ` +
  `Påskedagen er en søndag, og derfor ligger de tre dage på hver sin fast ugedag: ` +
  `torsdag, søndag og mandag.`;
const PINSE_PERIODE_DA_TEKST =
  `Pinseperioden er de ${PINSE_PERIODE_DA.periodeKalenderdage} kalenderdage fra ` +
  `kristi himmelfartsdag til 2. pinsedag — ${PINSE_PERIODE_DA.dageHimmelfartTilAndenPinse} dage ` +
  `imellem, ikke én uge, fordi de tre helligdage ligger i to kalenderuger. Inden for dem ` +
  `er der ${PINSE_PERIODE_DA.periodeArbejdsdage} arbejdsdage og ` +
  `${PINSE_PERIODE_DA.periodeFrieDage} dage uden arbejde, og helligdagene i perioden er ` +
  `${PINSE_PERIODE_DA.periodeHelligdagsnavne.join(", ")}. Brug værktøjet ovenfor med de to ` +
  `datoer, hvis du vil tælle en bestemt periode selv.`;
const PINSE_FRA_PAASKE_SE =
  `Det är ${PINSE_SE.pinse} dagar från påskdagen till pingstdagen och ` +
  `${PINSE_SE.andenPinse} dagar till annandag pingst — alltid, varje år. ` +
  `Kristi himmelsfärdsdagen är påskdagen plus ${PINSE_SE.himmelfart} dagar, så mellan ` +
  `kristi himmelsfärdsdagen och pingstdagen ligger det ${PINSE_SE.himmelfartTilPinse} dagar. ` +
  `Påskdagen är en söndag, och därför ligger de tre dagarna på var sin fast veckodag: ` +
  `torsdag, söndag och måndag.`;
const PINSE_PERIODE_SE_TEKST =
  `Pingstperioden är de ${PINSE_PERIODE_SE.periodeKalenderdage} kalenderdagar från kristi ` +
  `himmelsfärdsdagen till annandag pingst — ${PINSE_PERIODE_SE.dageHimmelfartTilAndenPinse} dagar ` +
  `emellan, inte en vecka, eftersom de tre dagarna ligger i två kalenderveckor. Inom dem ` +
  `finns ${PINSE_PERIODE_SE.periodeArbejdsdage} arbetsdagar och ` +
  `${PINSE_PERIODE_SE.periodeFrieDage} dagar utan arbete, och helgdagarna i perioden är ` +
  `${PINSE_PERIODE_SE.periodeHelligdagsnavne.join(", ")}. Annandag pingst är en vanlig måndag ` +
  `i Sverige — bara i Danmark är den en helig dag.`;

// ─── /procent, rabat-FAQ'en. Hvert tal i de fire svenske og to danske svar er
// det samme tal, som afsnittet "Sådan beregner du rabatten i procent" regner
// lige oven i dem. De skrives derfor som regnestykker over RABAT_EKSEMPEL og
// RABAT_BELOEB frem for i hånden: sætningen og brødteksten kan så ikke glide
// fra hinanden — samme grund som MOMS_FAQ_FORMAT, huslejeSvaer og
// PROMILE_80_MAND er skrevet af.
const RABAT_NEDSAT = RABAT_EKSEMPEL.normalPris - RABAT_EKSEMPEL.nedsatPris;
const RABAT_PROCENT = rabatProcent(RABAT_EKSEMPEL.normalPris, RABAT_EKSEMPEL.nedsatPris);
/** Hvad nedsættelsen er i procent af den pris, læseren betaler — det andet tal. */
const RABAT_MOD_NY = procentForskel(RABAT_EKSEMPEL.normalPris, RABAT_EKSEMPEL.nedsatPris);

/**
 * Samme tal, formatteret i det sprog de står på. `Intl` bruger U+00A0 som
 * tusindtalsseparator på svensk, som renderer som et mellemrum men er et andet
 * tegn end det almindelige mellemrum resten af den svenske tekst bruger — samme
 * normalisering som `procent/page.tsx` laver på sit `num`.
 */
const rabatTal = (locale: "da" | "se", tal: number, decimaler = 0) =>
  formatBelob(tal, locale, decimaler);

const rabatFaqTal = (locale: "da" | "se") => ({
  normalPris: rabatTal(locale, RABAT_EKSEMPEL.normalPris),
  nedsatPris: rabatTal(locale, RABAT_EKSEMPEL.nedsatPris),
  nedsat: rabatTal(locale, RABAT_NEDSAT),
  rabat: rabatTal(locale, RABAT_PROCENT, 1),
  modNy: rabatTal(locale, RABAT_MOD_NY, 1),
  satsBelob: rabatTal(locale, RABAT_BELOEB),
  satsSparer: rabatTal(locale, procentAf(RABAT_BELOEB, RABAT_SATS_UDLAET)),
  satsBetaler: rabatTal(locale, RABAT_BELOEB - procentAf(RABAT_BELOEB, RABAT_SATS_UDLAET)),
  tredjedel: rabatTal(locale, RABAT_BELOEB / 3, 2),
  tredjedelBetalt: rabatTal(locale, RABAT_BELOEB - RABAT_BELOEB / 3, 2),
});
const RABAT_DA = rabatFaqTal("da");
const RABAT_SE = rabatFaqTal("se");

/**
 * /procent's own arithmetic examples, in the three languages the page exists
 * in. 2/10 every amount in the FAQ answers was written out by hand, and those
 * answers are not just prose: `FAQSchema` publishes them as JSON-LD, so a
 * stale figure is a wrong answer in a Google rich result.
 *
 * Every value below is *computed* by the same function the calculator uses, so
 * the sentences cannot drift from the tool. That matters for the pairs, not
 * only the single numbers: 9 000 → 7 875 is -12,5 % by `procentForskel` and
 * 12,5 % by `rabatProcent`, and a hand-written sentence that mixes the two is
 * a page contradicting itself.
 *
 * The amounts themselves are the ones the module already uses elsewhere —
 * `RABAT_EKSEMPEL`, `EXCEL_ANDEL` and `PROCENT_SKILLNAD_EKSEMPEL` are the
 * figures the tables and the prose above the FAQ already show, so the FAQ
 * quotes the page instead of inventing a second set.
 */
const PROCENT_DA = {
  normalPris: rabatTal("da", RABAT_EKSEMPEL.normalPris),
  nedsatPris: rabatTal("da", RABAT_EKSEMPEL.nedsatPris),
  /** Faldet 9 000 → 7 875, med fortegn: sætningen skriver "-12,5 %". */
  forskel: rabatTal("da", procentForskel(RABAT_EKSEMPEL.nedsatPris, RABAT_EKSEMPEL.normalPris), 1),
  tyveFaaHundrede: rabatTal("da", PROCENT_10_AF_FAQ),
  tyveFaaHundredeSvar: rabatTal("da", procentAf(PROCENT_10_AF_FAQ, 10)),
};

/**
 * Norsk har ét eksempel, i `metaDescription`. Det skriver **punktum** som
 * tusindtalsseparator («2.500 kr»), fordi hele den norske blokke gør det —
 * «BMR 1.780 kcal» og «TDEE 2.759 kcal» på /kalorier er samme skrivemåde.
 * Bokmålskonventionen er egentlig et mellemrum, så det er en fejl, men den
 * vedrører hele den norske blokke og ikke dette tal, og en række `no`-sider
 * på én gang er en anden opgave end den her.
 */
const PROCENT_NO = {
  sats: String(PROCENT_15_AV_BELOEB.sats),
  belob: rabatTal("da", PROCENT_15_AV_BELOEB.belob),
  svar: rabatTal("da", procentAf(PROCENT_15_AV_BELOEB.belob, PROCENT_15_AV_BELOEB.sats)),
};

/** Excel-andelen, som `EXCEL_ANDEL` allerede viser i tabellen på samme side. */
const excelAndel = EXCEL_ANDEL.del / EXCEL_ANDEL.heltal;
const PROCENT_SE = {
  excelDel: rabatTal("se", EXCEL_ANDEL.del),
  excelHeltal: rabatTal("se", EXCEL_ANDEL.heltal),
  excelAndel: rabatTal("se", excelAndel, 2),
  excelProcent: rabatTal("se", excelAndel * 100),
  loenNy: rabatTal("se", PROCENT_SKILLNAD_EKSEMPEL[0].ny),
  loenGammal: rabatTal("se", PROCENT_SKILLNAD_EKSEMPEL[0].gammal),
  loenForskel: rabatTal("se", PROCENT_SKILLNAD_EKSEMPEL[0].ny - PROCENT_SKILLNAD_EKSEMPEL[0].gammal),
  loenProcent: rabatTal("se", procentForskel(PROCENT_SKILLNAD_EKSEMPEL[0].ny, PROCENT_SKILLNAD_EKSEMPEL[0].gammal)),
  stigningGammal: rabatTal("se", PROCENT_SKILLNAD_EKSEMPEL[1].gammal),
  stigningNy: rabatTal("se", PROCENT_SKILLNAD_EKSEMPEL[1].ny),
  stigningForskel: rabatTal("se", PROCENT_SKILLNAD_EKSEMPEL[1].ny - PROCENT_SKILLNAD_EKSEMPEL[1].gammal),
  stigningProcent: rabatTal("se", procentForskel(PROCENT_SKILLNAD_EKSEMPEL[1].ny, PROCENT_SKILLNAD_EKSEMPEL[1].gammal)),
  /** Den symmetriske forskel: middeltallet er heltalet, så 2 500 / 11 250. */
  differensGennemsnit: rabatTal("se", (PROCENT_SKILLNAD_EKSEMPEL[1].gammal + PROCENT_SKILLNAD_EKSEMPEL[1].ny) / 2),
  differens: rabatTal("se", procentDifferens(PROCENT_SKILLNAD_EKSEMPEL[1].gammal, PROCENT_SKILLNAD_EKSEMPEL[1].ny), 1),
  tyveFaaHundrede: rabatTal("se", PROCENT_10_AF_FAQ),
  tyveFaaHundredeSvar: rabatTal("se", procentAf(PROCENT_10_AF_FAQ, 10)),
};

/** Regnestykket i FAQ'en og på siden, samme tal som siden viser i tabellen. */
const braendstofEksempel = braendstofEksempelRækker();
const braendstofEksempelKm = BRAENDSTOF_EKSEMPEL_KM;
const braendstofEksempelBenzin = kommatal(braendstofEksempel[0].maengde);
const braendstofEksempelBenzinPris = heleKroner(braendstofEksempel[0].pris);
const braendstofEksempelDiesel = kommatal(braendstofEksempel[1].maengde);
const braendstofEksempelDieselPris = heleKroner(braendstofEksempel[1].pris);
const braendstofDieselBilligere = heleKroner(
  braendstofEksempel[0].pris - braendstofEksempel[1].pris,
);
const braendstofBenzinPr100 = kommatal(literPr100km(BRAENDSTOF_FORUDSETNINGER.benzin.kmPerLiter));
const braendstofBenzinLavPr100 = kommatal(literPr100km(18));
const braendstofBenzinHoejPr100 = kommatal(literPr100km(12));
const braendstofEgetKmPrLiter = kommatal(
  BRAENDSTOF_EGENT_FORBRUG.km / BRAENDSTOF_EGENT_FORBRUG.liter,
);

// ─── /braendstof på beraknare.se: samme formler, svenska kronor. Uden dem skrev den svenska
// siden "450 kr." oven på et regnestykke der siger 585 kr. Sæt: BRAENDSTOF_FORUDSETNINGER_SE.
const bfSe = braendstofEksempelRækker(BRAENDSTOF_EKSEMPEL_KM, "se");
const bfSeBenzin = bfSe[0];
const bfSeDiesel = bfSe[1];
const bfSeEl = bfSe[2];
const bfSePrisPrMil = (type: "benzin" | "diesel" | "el") => kommatal(prisPrMil(type, "se"));
const bfSeBesparelse = (type: "benzin" | "diesel") => {
  const anden = type === "benzin" ? bfSeBenzin.prisPrKm : bfSeDiesel.prisPrKm;
  return kommatal(((anden - bfSeEl.prisPrKm) / anden) * 100);
};
const bfSeDieselDyrare = heleKroner(bfSeDiesel.pris - bfSeBenzin.pris);
const bfSeBensinPris = BRAENDSTOF_FORUDSETNINGER_SE.benzin.literPris.toFixed(2).replace(".", ",");
const bfSeDieselPris = BRAENDSTOF_FORUDSETNINGER_SE.diesel.literPris.toFixed(2).replace(".", ",");
const bfSeElPris = BRAENDSTOF_FORUDSETNINGER_SE.el.kwhPris.toFixed(2).replace(".", ",");
const bfSeLiterprisDiff = kommatal(
  (BRAENDSTOF_FORUDSETNINGER_SE.diesel.literPris / BRAENDSTOF_FORUDSETNINGER_SE.benzin.literPris - 1) * 100,
);
const bfSeForbrukningP100 = kommatal(literPr100km(BRAENDSTOF_FORUDSETNINGER_SE.benzin.kmPerLiter));
/** Hele kroner, uden komma: 585.08 -> "585". */
function helekr(value: number) {
  return String(heleKroner(value));
}
/** Et tal med dansk komma: 33.333 -> "33,3". */
function kommatal(value: number) {
  return procent1Decimals(value).toFixed(1).replace(".", ",");
}

// ─── /elbil — de tal, siden og FAQ'en lover, udledt af værktöjets egne standardværdier. Den gamle
// "under halvdelen" holdt ikke ved 16 km/l: el kostede 0,45 mod benzins 0,84
// kr. pr. km, altså 53 % af benzinprisen.
const elbilDa = elbilSammenligning("da");
const elbilSe = elbilSammenligning("se");

// ─── /elbil-lading — titel og FAQ læser værktøjets egene standardværdier, så
// ingen tekst kan glide fra beregningen.
const elbilLadingStandarder = {
  da: elbilLadingStandard("da"),
  se: elbilLadingStandard("se"),
};
const elbilLadingEksempel = beregnElbilLading(elbilLadingStandarder.da)!;
const elbilLadingEksempelSe = beregnElbilLading(elbilLadingStandarder.se)!;
/** Et beløb med to decimaler og dansk komma: 2.5 -> "2,50". */
const krTal = (value: number) => value.toFixed(2).replace(".", ",");
/** Helt krontal med dansk tusindtalsseparator: 1250 -> "1.250". */
const krHelt = (value: number) => value.toLocaleString("da-DK", { maximumFractionDigits: 0 });
/** Helt tal med svensk tusindtalsseparator: 1250 -> "1 250". */
const seHelt = (value: number) => value.toLocaleString("sv-SE", { maximumFractionDigits: 0 });
/** To decimaler med svensk komma: 0.45 -> "0,45". */
const seTal = (value: number) => value.toFixed(2).replace(".", ",");
/** Tusindtalsseparator som i Sverige: 12400 -> "12 400". */
const seKr = (value: number) => value.toLocaleString("sv-SE");
/** Tusindtalsseparator som i Danmark: 9000 -> "9.000". Samme notation som `formatNumber` i `format.ts`. */
const daKr = (value: number) => formatNumber(value, "da");
/** Pris pr. km med svensk notation: 1.1875 -> "1,19 kr/km". */
const seKrPrKm = (value: number) => value.toFixed(2).replace(".", ",") + " kr/km";

// ─── /renteberegner — de tal, titlen, metadataen og FAQ'en lover, regnet af `rente-eksempler`
// frem for håndskrevet. Før 2/10 stod de i 19 felter på tre domæner, og `FAQSchema` læser
// præcis `faqItems`, så de var tal i Googles svar og ikke kun brødtekst.
const renteHoved = hovedEksempel();
const renteFormel = annuitetsEksempel();

// ─── /forbrugslaan og /renteberegner: eksempeltallene i FAQ og metadata regnes af
// `laaneplan`, de samme funktioner som værktøjet bruger, så tekst og værktøj ikke kan sige hver sit.
export { FORBRUGSLAAN_EKSEMPEL };
const forbrugEks = beregnLaaneplan({ ...FORBRUGSLAAN_EKSEMPEL, type: "annuitet" });
const forbrugEksSerie = beregnLaaneplan({ ...FORBRUGSLAAN_EKSEMPEL, type: "serielaan" });
const forbrugEksUdenGebyr = beregnLaaneplan({ ...FORBRUGSLAAN_EKSEMPEL, stiftelsesgebyr: 0, type: "annuitet" });
const renteSammenligning = sammenlignLaan({ hovedstol: renteHoved.hovedstol, aarsrente: renteHoved.aarsrente, loebetidAar: renteHoved.loebetid });
const daKomma2 = (n: number) => formatNumber(n, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ─── /rumfang — de samme tal i titel, metadata, FAQ og løsning, regnet fra
// `rumfang.ts`. Skriver brødteksten dem i hånden, kan de tre steder komme til at
// sige hver sit, og de står i tre filer. Cylindereksemplet er valgt, fordi det er
// det eneste af de fem figurer hvor diameteren ikke forsvinder i et heltal.
const rumfangCylinder = RUMFANG_EKSEMPEL.cylinder.svar.kubikmeter;
const RUMFANG_TEKST_DA = {
  cylinder: rumfangCylinder.toLocaleString("da-DK", { maximumFractionDigits: 2 }),
  cylinderAreal: (rumfangCylinder / 2).toLocaleString("da-DK", { maximumFractionDigits: 2 }),
  cylinderLiter: RUMFANG_EKSEMPEL.cylinder.svar.liter.toLocaleString("da-DK", { maximumFractionDigits: 1 }),
};
const RUMFANG_TEKST_SE = {
  cylinder: formatSvenskText(rumfangCylinder, 2),
  cylinderAreal: formatSvenskText(rumfangCylinder / 2, 2),
  cylinderLiter: formatSvenskText(RUMFANG_EKSEMPEL.cylinder.svar.liter, 1),
};
// ─── /areal — de samme tal i titel, metadata, FAQ og løsning, regnet fra
// `areal.ts`. Trapez-eksemplet er valgt til titlen, fordi det er det eneste af
// de syv figurer hvor middeltallet af de to parallelle sider ikke forsvinder i
// et heltal, og cirklen bærer π i svaret.
const AREAL_TEKST_DA = {
  cirkel: AREAL_EKSEMPEL.cirkel.svar.kvadratmeter.toLocaleString("da-DK", { maximumFractionDigits: 2 }),
  cirkelCm: AREAL_EKSEMPEL.cirkel.svar.kvadratcentimeter.toLocaleString("da-DK", { maximumFractionDigits: 0 }),
  trapez: AREAL_EKSEMPEL.trapez.svar.kvadratmeter.toLocaleString("da-DK", { maximumFractionDigits: 0 }),
  cmPrM2: KVADRATCENTIMETER_PR_KVADRATMETER.toLocaleString("da-DK", { maximumFractionDigits: 0 }),
};
const AREAL_TEKST_SE = {
  cirkel: formatSvenskText(AREAL_EKSEMPEL.cirkel.svar.kvadratmeter, 2),
  cirkelCm: formatSvenskText(AREAL_EKSEMPEL.cirkel.svar.kvadratcentimeter, 0),
  trapez: formatSvenskText(AREAL_EKSEMPEL.trapez.svar.kvadratmeter, 0),
  cmPrM2: formatSvenskText(KVADRATCENTIMETER_PR_KVADRATMETER, 0),
};
// ─── /omkreds — eksemplet læses fra `omkreds.ts`, så titel, FAQ og værktøj
// ikke kan vise tre forskellige svar for den samme figur. Cirklen bærer π.
const OMKREDS_TEKST_DA = {
  cirkel: OMKREDS_EKSEMPEL.cirkel.svar.meter.toLocaleString("da-DK", { maximumFractionDigits: 2 }),
  cirkelCm: OMKREDS_EKSEMPEL.cirkel.svar.centimeter.toLocaleString("da-DK", { maximumFractionDigits: 0 }),
  rektangel: OMKREDS_EKSEMPEL.rektangel.svar.meter.toLocaleString("da-DK", { maximumFractionDigits: 0 }),
};
const OMKREDS_TEKST_SE = {
  cirkel: formatSvenskText(OMKREDS_EKSEMPEL.cirkel.svar.meter, 2),
  cirkelCm: formatSvenskText(OMKREDS_EKSEMPEL.cirkel.svar.centimeter, 0),
  rektangel: formatSvenskText(OMKREDS_EKSEMPEL.rektangel.svar.meter, 0),
};
// ─── /retvinklet-trekant — eksemplet læses fra `retvinklet-trekant.ts`, så
// titel, FAQ og værktøj ikke kan vise tre forskellige svar for den samme
// trekant. 3-4-5 er valgt, fordi enhver kan efterprøve den i hovedet.
const RETVINKLET_TEKST_DA = {
  c: RETVINKLET_EKSEMPEL.svar.c.toLocaleString("da-DK", { maximumFractionDigits: 3 }),
  areal: RETVINKLET_EKSEMPEL.svar.areal.toLocaleString("da-DK", { maximumFractionDigits: 3 }),
  omkreds: RETVINKLET_EKSEMPEL.svar.omkreds.toLocaleString("da-DK", { maximumFractionDigits: 3 }),
  vinkelA: RETVINKLET_EKSEMPEL.svar.vinkelA.toLocaleString("da-DK", { maximumFractionDigits: 2 }),
  vinkelB: RETVINKLET_EKSEMPEL.svar.vinkelB.toLocaleString("da-DK", { maximumFractionDigits: 2 }),
  regnestykke: RETVINKLET_EKSEMPEL.svar.regnestykke,
};
const RETVINKLET_TEKST_SE = {
  c: formatNumber(RETVINKLET_EKSEMPEL.svar.c, "se", { maximumFractionDigits: 3 }).replace(/\u00a0/g, " "),
  areal: formatNumber(RETVINKLET_EKSEMPEL.svar.areal, "se", { maximumFractionDigits: 3 }).replace(/\u00a0/g, " "),
  omkreds: formatNumber(RETVINKLET_EKSEMPEL.svar.omkreds, "se", { maximumFractionDigits: 3 }).replace(/\u00a0/g, " "),
  vinkelA: formatNumber(RETVINKLET_EKSEMPEL.svar.vinkelA, "se", { maximumFractionDigits: 2 }).replace(/\u00a0/g, " "),
  vinkelB: formatNumber(RETVINKLET_EKSEMPEL.svar.vinkelB, "se", { maximumFractionDigits: 2 }).replace(/\u00a0/g, " "),
  regnestykke: RETVINKLET_EKSEMPEL.svar.regnestykke,
};
// ─── /hundealder — eksemplet og tabeltallene læses fra `hundealder.ts`, så
// titel, FAQ og tabellen ikke kan vise tre forskellige svar for den samme hund.
const HUNDEALDER_TEKST_DA = {
  eksempelAar: HUNDEALDER_EKSEMPEL.hundAar.toLocaleString("da-DK"),
  eksempelMenneske: HUNDEALDER_EKSEMPEL.menneskeAar.toLocaleString("da-DK", { maximumFractionDigits: 1 }),
  eksempelRegnestykke: regnestykke(HUNDEALDER_EKSEMPEL.hundAar, HUNDEALDER_EKSEMPEL.storrelse),
  tiAarLille: menneskeAar(10, "lille").toLocaleString("da-DK"),
  tiAarStor: menneskeAar(10, "stor").toLocaleString("da-DK"),
  tiAarKaempe: menneskeAar(10, "kaempe").toLocaleString("da-DK"),
  syvAarMellem: menneskeAar(7, "mellem").toLocaleString("da-DK"),
};
const HUNDEALDER_TEKST_SE = {
  eksempelAar: formatSvenskText(HUNDEALDER_EKSEMPEL.hundAar, 0),
  eksempelMenneske: formatSvenskText(HUNDEALDER_EKSEMPEL.menneskeAar, 1),
  eksempelRegnestykke: regnestykke(HUNDEALDER_EKSEMPEL.hundAar, HUNDEALDER_EKSEMPEL.storrelse),
  tiAarLille: formatSvenskText(menneskeAar(10, "lille"), 0),
  tiAarStor: formatSvenskText(menneskeAar(10, "stor"), 0),
  tiAarKaempe: formatSvenskText(menneskeAar(10, "kaempe"), 0),
  syvAarMellem: formatSvenskText(menneskeAar(7, "mellem"), 0),
};
/**
 * Et helt kronetal med dansk tusindtalsseparator.
 *
 * `daKr` herover beholder decimalerne, fordi den bruges til priser pr. km, hvor
 * decimalerne er meningen. En ydelse og en samlet rente er derimod **hele
 * kroner** i en låneregning, og `formatNumber` uden options skriver dem som
 * «2.673,916» — et tal der er rigtigt regnet, men som en læser i Googles svar
 * ikke kan bruge. Derfor runder denne til 0.
 */
const daKr0 = (value: number) => formatNumber(value, "da", { maximumFractionDigits: 0 });
// ─── /laantype — hver eneste af de tal, titlen, metadataen og FAQ'en lover,
// regnet fra `laantype.ts` gennem de samme funktioner som `/renteberegner`
// bruger. De tre steder skal ikke kunne sige hver sit, og tallene står i
// Googles svar via FAQSchema, ikke kun i brødteksten.
const laantypeAnnuitet = laanetypeEksempelFor("annuitet");
const laantypeSerielaan = laanetypeEksempelFor("serielaan");
const laantypeStaende = laanetypeEksempelFor("staende");
const LAANETYPE_TEKST = {
  hovedstol: daKr0(LAANETYPE_EKSEMPEL_HOVEDSTOL),
  aarligRente: String(LAANETYPE_EKSEMPEL_AARSRENTE),
  loebetid: String(LAANETYPE_EKSEMPEL_LOEBETID),
  /** Serielånets ydelse i måned 1 minus annuitetslånets, i kroner. */
  forskelFoerste: daKr0(laantypeSerielaan.foersteYdelse - laantypeAnnuitet.foersteYdelse),
  /** Annuitetslånets samlede rente minus serielånets, i kroner. */
  renteBesparelse: daKr0(laantypeAnnuitet.samletRente - laantypeSerielaan.samletRente),
  annuitetYdelse: daKr0(laantypeAnnuitet.foersteYdelse),
  serielaanFoerste: daKr0(laantypeSerielaan.foersteYdelse),
  serielaanSidste: daKr0(laantypeSerielaan.sidsteYdelse),
  staendeYdelse: daKr0(laantypeStaende.foersteYdelse),
  annuitetRente: daKr0(laantypeAnnuitet.samletRente),
  serielaanRente: daKr0(laantypeSerielaan.samletRente),
  staendeRente: daKr0(laantypeStaende.samletRente),
  kryds: String(laanetypeEksempelKryds() ?? 0),
};
const LAANETYPE_TEKST_SE = {
  hovedstol: formatSvenskText(LAANETYPE_EKSEMPEL_HOVEDSTOL, 0),
  aarligRente: String(LAANETYPE_EKSEMPEL_AARSRENTE),
  loebetid: String(LAANETYPE_EKSEMPEL_LOEBETID),
  kryds: String(laanetypeEksempelKryds() ?? 0),
  forskelFoerste: formatSvenskText(laantypeSerielaan.foersteYdelse - laantypeAnnuitet.foersteYdelse, 0),
  renteBesparelse: formatSvenskText(laantypeAnnuitet.samletRente - laantypeSerielaan.samletRente, 0),
  annuitetYdelse: formatSvenskText(laantypeAnnuitet.foersteYdelse, 0),
  serielaanFoerste: formatSvenskText(laantypeSerielaan.foersteYdelse, 0),
  serielaanSidste: formatSvenskText(laantypeSerielaan.sidsteYdelse, 0),
  staendeYdelse: formatSvenskText(laantypeStaende.foersteYdelse, 0),
};
// ─── /idealvaegt — hver eneste af de tal, titlen, metadataen og FAQ'en lover,
// regnet fra `idealvaegt.ts`, altså fra formlernes egne kilder. Hældningen eller
// grundværdien er ændret en dag, så skriver brødteksten sig ikke til at lyve.
const IDEALVAEGT_CM = 175;
const idealvaegtMand = idealvaegtResultat(IDEALVAEGT_CM, "mand");
const idealvaegtKvinde = idealvaegtResultat(IDEALVAEGT_CM, "kvinde");
const idealvaegtNormal = vaegtInterval(IDEALVAEGT_CM / 100, BMI_BAAND[1]);
/** Én decimal med dansk komma — de samme tal, uanset hvor de står. */
const idealvaegtKg = (kg: number) => kg.toLocaleString("da-DK", { maximumFractionDigits: 1 });
/** Samme tal til svensk løbende tekst: "75,2" med komma og ét decimal. */
const idealvaegtKgSe = (kg: number) => formatSvenskText(kg, 1);
const IDEALVAEGT_EKSEMPEL_175 = `${idealvaegtKg(rundIdealvaegt(idealvaegtMand.gennemsnit))} kg ved ${IDEALVAEGT_CM} cm`;
const IDEALVAEGT_M_175 = idealvaegtKg(rundIdealvaegt(idealvaegtMand.gennemsnit));
const IDEALVAEGT_K_175 = idealvaegtKg(rundIdealvaegt(idealvaegtKvinde.gennemsnit));
const IDEALVAEGT_M_DEVINE = idealvaegtKg(rundIdealvaegt(idealvaegtMand.devine));
const IDEALVAEGT_M_HAMWI = idealvaegtKg(rundIdealvaegt(idealvaegtMand.hamwi));
const IDEALVAEGT_M_SPREDNING = idealvaegtKg(rundIdealvaegt(idealvaegtMand.spredning));
const IDEALVAEGT_K_DEVINE = idealvaegtKg(rundIdealvaegt(idealvaegtKvinde.devine));
const IDEALVAEGT_K_HAMWI = idealvaegtKg(rundIdealvaegt(idealvaegtKvinde.hamwi));
const IDEALVAEGT_M_INTERVAL_MIN = idealvaegtKg(idealvaegtNormal.min ?? 0);
const IDEALVAEGT_M_INTERVAL_MAX = idealvaegtKg(idealvaegtNormal.max ?? 0);

/** Lånekapacitetens FAQ læser sine tal fra samme modul som værktøjet. */
const LAANEKAPACITET_FAQ = beregnLaanekapacitet(LAANEKAPACITET_EKSEMPEL);

/** TV-størrelsens FAQ læser sine mål fra samme modul som værktøjet. */
const TV_55 = beregnSkarmMaal(55, "16:9")!;
const TV_65 = beregnSkarmMaal(65, "16:9")!;
const TV_55_AFSTAND = beregnSeerafstand(TV_55.breddeCm);
const tvTal = (n: number, dec = 1) =>
  formatNumber(n, "da", { maximumFractionDigits: dec });
const boernebidragKr = (n: number) => n.toLocaleString("da-DK");

// ─── DANISH (da) PAGE DATA ─────────────────────────────────────────────────

// Kørselsgodtgørelse: years and rates come from the rate file, never typed into the copy.
const KG_AAR = KOERSEL_AAR;
const KG_S1 = KOERSELSGODTGOERELSE.satser[KG_AAR[0]];
const KG_S2 = KOERSELSGODTGOERELSE.satser[KG_AAR[1]];
const KG_KM = KOERSELSGODTGOERELSE.kmGraense.toLocaleString("da-DK");
const kgKr = (v: number) => v.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * The Danish pages with every text that depends on the rate year built for
 * `aar`. Titles name both years around New Year, but only for the shown year.
 */
function byggDaSider(aar: number): Record<string, PageData> {
  const aarstal = aar === AKTIVT_AAR ? AARSTAL_OVERGANG : String(aar);
  /** /koerselsgodtgoerelse covers every year with rates unless another one is chosen. */
  const koerselsAar = aar === AKTIVT_AAR ? KG_AAR.join(" og ") : String(aar);
  const { aktieskatBeskrivelse, aktieskatFaqItems, aktieskatOgBeskrivelse, aktieskatSchemaBeskrivelse } = aktieskatFor(aar);
  const { boerneBeskrivelse, boerneMetaBeskrivelse, boernepengeFaqItems } = boernepengeFor(aar);
  const { efterloenDescription, efterloenFaqSvar, efterloenMetaDescription } = efterloenFor(aar);
  const { KIRKESKAT_EKSEMPLER, KIRKESKAT_SNIT, beregnKirkeskat, kirkeskatSats } = kirkeskatFor(aar);
  const { AM_BIDRAG, PERSONFRADRAG, loenEfterSkatFaqItems, loenEfterSkatOgBeskrivelse } = loenEfterSkatFor(aar);
  const { pensionFaqItems, pensionOverskrifter } = pensionFor(aar);
  const { rentefradragDescription, rentefradragMetaDescription, RENTEFRADRAG_FAQ_SVAR } = rentefradragFor(aar);
  const { topskatBeskrivelse, topskatFaqItems } = topskatFor(aar);

  /**
   * Rates for the year the Danish rate pages show (`AKTIVT_AAR`, 2027 from
   * 1 December 2026). Every figure in a title, FAQ or schema next to
   * `AKTIVT_AAR` reads from these, so the year and the numbers always agree.
   */
  const VIST = satserFor(aar);
  const SATSER_VIST = VIST.skat;
  const BARSEL_VIST = VIST.barsel;
  const BOLIGSTOETTE_VIST = VIST.boligstoette;
  const DAGPENGE_VIST = VIST.dagpenge;
  const SKATTEFRADRAG_VIST = VIST.skattefradrag;
  const SU_VIST = VIST.su;
  const BOLIGSIKRING_VIST = boligsikringSatserFor(aar);
  const SYGEDAGPENGE_VIST = { ...SYGEDAGPENGE_2026, ...VIST.sygedagpenge };
  const BOERNEBIDRAG_VIST = boernebidragSatserFor(aar);
  const INDKOMSTNIVEUER_VIST = VIST.boernebidrag.indkomstniveauer;
  /**
   * " (foreløbig sats)" after an amount that is provisional in the shown year
   * (see `foreloebige` in `src/lib/satser/2027.ts`). Guarded by
   * `src/lib/satser/foreloebig-tekst.test.ts`.
   */
  const FL_BARSEL = foreloebigMarkering(aar, "barsel.maxWeeklyRate", "barsel.maxHourlyRate");
  const FL_SYGEDAGPENGE = foreloebigMarkering(aar, "sygedagpenge.maxUgeSats", "sygedagpenge.maxTimeSats");
  const FL_MELLEMSKAT = foreloebigMarkering(aar, "skat.mellemskatGraense");
  /**
   * Last year's rates, for the FAQ entries that answer the old-year searches in
   * the turn of the year ("barselsdagpenge sats 2026"). Empty when there is no
   * rate file for last year, so a page never quotes the wrong year's numbers.
   */
  const FORRIGE_AAR = aar - 1;
  const FORRIGE = erSatsAar(FORRIGE_AAR) ? satserFor(FORRIGE_AAR) : undefined;
  const FL_BOLIGSTOETTE = foreloebigMarkering(aar, "boligstoette.maximumMonthly.nonPensioner.noChildren");
  const FL_BOERNEBIDRAG = foreloebigMarkering(aar, "boernebidrag.indkomstniveauer");
  const KOMMUNER = kommunerFor(aar);
  const KOEBENHAVN = KOMMUNER.find((k) => k.navn === "København")!;
  const pct2 = (n: number) => formatNumber(n, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  /**
   * svmn.dk's 2026-gennemsnit for kommuneskat, skrevet som procent. Det er
   * **et andet gennemsnit** end middeltallet over de 98 kommuner i `KOMMUNER`
   * (25,626 %), fordi vi ikke ved hvordan svmn.dk danner sit. En FAQ der også
   * nævner den billigste og dyreste kommune skal derfor skrive den sats med sin
   * kilde og ikke kalde den tabellens gennemsnit (review-fund 29/9).
   */
  const KOMMUNESKAT_SNIT_PCT = formatNumber(
    SATSER_VIST.kommuneskatSnit * 100,
    "da",
    { maximumFractionDigits: 3 }
  );
  /**
   * Bundfradraget i de to arveafgift-svar. Skrevet her og ikke i svaret, fordi
   * `/arveafgift`s tabel og brødtekst læser samme tal fra `arveafgift`-modulet —
   * et FAQ der skrev sit eget bundfradrag, ville være det tal, der bliver stående
   * naar satsen stiger (punkt 11).
   */
  const ARVE_BUNDFRADRAG_TEKST = formatNumber(SATSER_VIST.arveBundfradrag, "da");
  /**
   * Boafgiften på `/arveafgift`s arveeksempel: 1.000.000 kr til et barn.
   *
   * Regnet af `beregnArveafgift` — samme funktion som `ArveafgiftBeregner` — så
   * bundfradraget stiger og regnestykket i Googles titellinje flytter sig med.
   * Håndskrevet holdt den boafgiften stående ved et nyt bundfradrag (punkt 11).
   */
  const ARVE_EKSEMPEL_TEKST = `Arveafgift beregner: 1.000.000 kr. arv = ${formatNumber(eksempelBarnFor(aar).boafgift, "da")} kr. boafgift`;
  /** Siblings count as closest family from 1/1-2027 (no tillægsboafgift, gaveafgift instead of income tax). */
  const SOESKENDE_NAER = SATSER_VIST.soeskendeNaerKreds;
  /**
   * Gaveafgiftens egne tal til `/gaveafgift`s titel, beskrivelse og FAQ. De læser
   * samme satser som `GaveafgiftBeregner` via `GAVE_RELATIONER`, så en ny
   * bundgrænse i 2027 flytter alle tallene med i stedet for at stå stille i
   * titlen (punkt 11).
   */
  const GAVE_RELATIONER = gaveRelationerFor(aar);
  const GAVE_NAER_TEKST = formatNumber(GAVE_RELATIONER.naer.bundfradrag, "da");
  const GAVE_SVIGER_TEKST = formatNumber(GAVE_RELATIONER.svigerboern.bundfradrag, "da");
  const GAVE_EKSEMPEL_TEKST = `Gaveafgift ${aar}: 100.000 kr. gave = ${formatNumber(
    beregnGaveafgift(100_000, "naer", aar)!.afgift,
    "da"
  )} kr. i afgift`;
  /**
   * Dagpengens egne tal, skrevet ét sted for `/dagpenge`s beskrivelse, FAQ og
   * tabeller. Før 2/10 stod de samme beløb i fem separate strenge — «22.041 kr/md»
   * to gange, «26.198 kr/md» tre gange, «90 %», «8 %» og «263.232 kr» — så en
   * satsstigning ville have efterladt fem tal stående i de gamle (punkt 11).
   * `/dagpenge`s egen side læser dem fra samme modul.
   */
  const DAGPENGE_MAX_TEKST = dagpengeKroner(DAGPENGE_VIST.fuldtid);
  const DAGPENGE_TILLAEG_TEKST = dagpengeKroner(DAGPENGE_VIST.beskaeftigelsestillaeg);
  const DAGPENGE_INDKOMSTKRAV_TEKST = dagpengeKroner(DAGPENGE_VIST.indkomstkrav);
  const DAGPENGE_PROCENT_TEKST = formatNumber(DAGPENGE_VIST.dagpengeProcent * 100, "da", {
    maximumFractionDigits: 0,
  });
  const DAGPENGE_AM_PROCENT_TEKST = formatNumber(SATSER_VIST.amBidrag * 100, "da", {
    maximumFractionDigits: 0,
  });
  const DAGPENGE_PERIODE_TIMER_TEKST = dagpengeTimer(DAGPENGE_VIST.dagpengeperiodeTimer);
  const DAGPENGE_BESKRIVELSE = `Beregn dagpenge ${aar}. Max sats: ${DAGPENGE_MAX_TEKST}/md (${DAGPENGE_PROCENT_TEKST} % af løn efter AM-bidrag). Med beskæftigelsestillæg op til ${DAGPENGE_TILLAEG_TEKST}/md. Beregn din dagpengesats fra din løn.`;
  /**
   * Kirkeskattens egne tal til `/kirkeskat`s titel, beskrivelse og FAQ. De læser
   * samme satser som `KirkeskatBeregner` via `kommuner.ts` og `SATSER_VIST`, så en
   * ny sats i 2027 flytter alle tallene med i stedet for at stå stille i
   * titlen (punkt 11). Den gennemsnitlige sats står i `SATSER_VIST.kirkeskatSnit` —
   * samme kilde som BruttoNettoBeregner og TopskatBeregner bruger.
   */
  const KIRKESKAT_KBH_TEKST = formatNumber(kirkeskatSats("København"), "da", { minimumFractionDigits: 2 });
  const KIRKESKAT_FRB_TEKST = formatNumber(kirkeskatSats("Frederiksberg"), "da", { minimumFractionDigits: 2 });
  const KIRKESKAT_AAR_TEKST = formatNumber(kirkeskatSats("Aarhus"), "da", { minimumFractionDigits: 2 });
  const KIRKESKAT_ODD_TEKST = formatNumber(kirkeskatSats("Odense"), "da", { minimumFractionDigits: 2 });
  const KIRKESKAT_AAL_TEKST = formatNumber(kirkeskatSats("Aalborg"), "da", { minimumFractionDigits: 2 });
  const KIRKESKAT_SNIT_TEKST = formatNumber(KIRKESKAT_SNIT, "da", { minimumFractionDigits: 2 });
  /**
   * `/kirkeskat`s eksempel- og FAQ-tal. Læst fra `KIRKESKAT_EKSEMPLER`, så
   * tabellen på siden og svarene i FAQ'en altid hører til de samme satser.
   */
  const KIRKESKAT_EKSEMPEL_TEKST = KIRKESKAT_EKSEMPLER
    .map(
      (e) =>
        `${formatBelob(e.skattepligtig, "da")} kr. i ${e.kommune} = ${formatBelob(e.resultat.kirkeskat, "da")} kr. i kirkeskat (${formatNumber(e.resultat.sats, "da", { minimumFractionDigits: 2 })} %)`
    )
    .join("; ");
  /**
   * `/skatteprocent`s egne tal. Læser `beregnSkat` (samme funktion som
   * BruttoNettoBeregner bruger) og `KOMMUNER`, så titel, FAQ og værktøj altid
   * hører til de samme satser (punkt 11).
   */
  const kommuneskatFraNavn = (navn: string) =>
    KOMMUNER.find((k) => k.navn === navn)?.kommuneskat ?? kommunerSnitFor(aar);
  const SKATTEPROCENT_KBH = beregnSkat({
    bruttoloen: SKATTEPROCENT_EKSEMPEL_INDKOMST,
    kommuneskat: kommuneskatFraNavn("København") / 100,
    kirkeskat: (KOMMUNER.find((k) => k.navn === "København")?.kirkeskat ?? kirkeskatSats("København")) / 100,
  }, SATSER_VIST)!;
  const SKATTEPROCENT_KBH_KR = kr(Math.round(SKATTEPROCENT_KBH.samletSkat));
  const SKATTEPROCENT_KBH_EFFEKTIV = formatNumber(SKATTEPROCENT_KBH.effektivSkat, "da", { minimumFractionDigits: 1 });
  const SKATTEPROCENT_KBH_NETTO = kr(Math.round(SKATTEPROCENT_KBH.nettoAar));
  const KOMMUNER_SNIT_TEKST = formatNumber(kommunerSnitFor(aar), "da", { minimumFractionDigits: 2 });
  const KOMMUNER_LAVESTE = [...KOMMUNER].sort((a, b) => a.kommuneskat - b.kommuneskat)[0];
  const KOMMUNER_HOEJESTE = [...KOMMUNER].sort((a, b) => b.kommuneskat - a.kommuneskat)[0];
  /**
   * /pension er dansk-only, så metadata og de elleve FAQ-svar læser samme
   * konstanter som `folkepension.ts` og `satser-2026.ts`. Svarene er dem, `FAQSchema`
   * giver Google, så et tal der ikke kan glide fra beregneren.
   */
  const pensionDa = pensionOverskrifter();
  /**
   * Børnebidragets FAQ og metadata læser deres tal fra samme modul som
   * værktøjet (`boernebidrag.ts`), så satser og regneeksempel ikke kan glide fra
   * det, beregneren viser (punkt 11).
   */
  const BOERNEBIDRAG_FAKTA = boernebidragEksempel(aar);
  const BOERNEBIDRAG_NORMAL_TEKST = `${boernebidragKr(BOERNEBIDRAG_VIST.grundbeloebMaaned)} kr. i grundbeløb + ${boernebidragKr(BOERNEBIDRAG_VIST.tillaegMaaned)} kr. i tillæg = ${boernebidragKr(BOERNEBIDRAG_VIST.normalbidragMaaned)} kr. pr. måned`;
  const BOERNEBIDRAG_HUNDREDE_TEKST = `${boernebidragKr(BOERNEBIDRAG_VIST.grundbeloebMaaned)} + ${boernebidragKr(BOERNEBIDRAG_VIST.grundbeloebMaaned)} + ${boernebidragKr(BOERNEBIDRAG_VIST.tillaegMaaned)} = ${boernebidragKr(BOERNEBIDRAG_VIST.grundbeloebMaaned * 2 + BOERNEBIDRAG_VIST.tillaegMaaned)} kr.`;
  const BOERNEBIDRAG_BESPARELSE_TEKST = boernebidragKr(
    Math.round((BOERNEBIDRAG_VIST.grundbeloebMaaned * FRADRAGSVAERDI_PCT) / 100)
  );

// Keep the `daPages = {` opener: scripts/locale-leak.mjs finds the Danish block by it.
const daPages: Record<string, PageData> = {
    "elbil": {
      slug: "elbil",
      title: "Elbil vs. benzinbil",
      description: "Sammenlign driftsomkostningerne for en elbil og en benzinbil. Se den årlige besparelse på energi og hvornår en dyrere elbil har tjent sig hjem.",
      metaTitle: "Elbil vs. benzinbil - Hvad kan bedst betale sig?",
      metaDescription: "Sammenlign elbil og benzinbil. Indtast kørsel, elpris og benzinpris og se den årlige energibesparelse samt tilbagebetalingstiden på en dyrere elbil.",
      keywords: ["elbil vs benzinbil", "elbil eller benzinbil", "elbil besparelse", "elbil beregner", "elbil økonomi"],
      ogTitle: "Elbil vs. benzinbil - Se hvad der bedst kan betale sig",
      ogDescription: "Sammenlign driftsomkostningerne for elbil og benzinbil.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Elbil vs. benzinbil beregner",
      schemaDescription: "Sammenlign den årlige energiudgift for elbil og benzinbil og se tilbagebetalingstid på en dyrere elbil.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Er en elbil billigere end en benzinbil?", answer: `På energi er en elbil næsten altid billigere: en elbil bruger typisk 15-20 kWh pr. 100 km, mens en benzinbil bruger 5-7 liter. Beregnerens standarder — ${elbilDa.forudsætninger.elKwhPer100km} kWh pr. 100 km til ${krTal(elbilDa.forudsætninger.elKwhPris)} kr./kWh mod ${elbilDa.forudsætninger.benzinKmPerLiter} km/l til ${krTal(elbilDa.forudsætninger.benzinLiterPris)} kr./l — giver ${krPrKm(elbilDa.elPrisPrKm, 2)} for el mod ${krPrKm(elbilDa.benzinPrisPrKm, 2)} for benzin, altså ${pct(elbilDa.besparelseProcent)} % billigere pr. km. Det er ikke under halvdelen, og over ${pct(elbilDa.breakEvenKwhPris)} kr./kWh — altså ved offentlig opladning — er el dyrere end benzin. Til gengæld er elbiler ofte dyrere at købe — brug beregneren til at se, hvornår merprisen er tjent hjem.` },
        { question: "Hvor meget sparer man på en elbil om året?", answer: `Med beregnerens standarder på ${kr(elbilDa.forudsætninger.kmPrAar)} km om året er besparelsen ca. ${kr(elbilDa.aarligBesparelse)} kr. om året. Den afhænger af el- og benzinpris, så indtast dine egne tal for at se det konkrete beløb.` },
        { question: "Hvad indgår ikke i beregningen?", answer: "Beregneren sammenligner energiudgiften (el vs. benzin). Forsikring, service, dæk, grøn ejerafgift og værditab varierer meget fra bil til bil og indgår ikke — men energiudgiften er den største løbende forskel." },
        { question: "Hvornår er det billigst at lade elbilen?", answer: "Oftest om natten. Beregneren finder de fire billigste sammenhængende timer mellem kl. 18 og 08 ud fra dagens og morgendagens timepriser inkl. nettarif, afgifter og moms. Morgendagens priser kommer ca. kl. 13." },
        { question: "Hvilken elpris bruger beregneren?", answer: "Standard er dagens gennemsnitlige elpris i dit prisområde (DK1 vest eller DK2 øst for Storebælt) fra Energi Data Service plus nettarif, Energinets tariffer, elafgift og moms. Du kan altid rette den til din egen pris." },
      ],
    },
    "vandbehov": {
      slug: "vandbehov",
      title: "Vandbehov - hvor meget vand skal du drikke?",
      description: "Beregn dit daglige væskebehov ud fra din vægt og motion. Se hvor mange liter og glas vand du bør drikke.",
      metaTitle: "Vandbehov beregner - Hvor meget vand skal du drikke?",
      metaDescription: "Gratis vandbehov beregner. Find dit daglige væskebehov ud fra kropsvægt og motion. Se antal liter og glas. Vejledende ud fra ca. 35 ml pr. kg.",
      keywords: ["vandbehov", "hvor meget vand skal jeg drikke", "væskebehov beregner", "daglig vandindtag", "liter vand om dagen"],
      ogTitle: "Vandbehov - Hvor meget vand skal du drikke?",
      ogDescription: "Beregn dit daglige væskebehov ud fra vægt og motion.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Vandbehov beregner",
      schemaDescription: "Beregn dagligt væskebehov ud fra kropsvægt og motion.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget vand skal man drikke om dagen?", answer: "En udbredt tommelfingerregel er cirka 35 ml pr. kilo kropsvægt. En person på 75 kg har altså brug for omkring 2,6 liter væske om dagen, mere ved motion, varme og feber." },
        { question: "Tæller kaffe og te med?", answer: "Ja, langt de fleste drikke tæller med i væskeregnskabet, og en stor del af væsken får du også fra mad — især frugt, grønt og supper. Beregneren viser det samlede væskebehov." },
        { question: "Hvordan påvirker motion vandbehovet?", answer: "Når du sveder, taber du væske, der skal erstattes. Beregneren lægger cirka en halv liter til pr. 30 minutters motion. Ved hård eller lang træning kan behovet være endnu højere." },
      ],
    },
    "skridt": {
      slug: "skridt",
      title: "Skridt til km - omregn skridt til kilometer",
      description: "Omregn skridt til kilometer, gangtid og kalorier. Se hvor langt 10.000 skridt er, og hvad de forbrænder.",
      metaTitle: "Skridt til km: 10.000 skridt er 6,6-7,9 km",
      metaDescription: "Gratis omregner fra skridt til km. 10.000 skridt er ca. 6,6 km (kvinde) eller 7,9 km (mand) og tager ca. 85 minutter. Se også kalorier.",
      keywords: ["skridt til km", "skridt omregner", "10000 skridt i km", "skridt til kalorier", "hvor langt er 10000 skridt", "skridt til km kvinder", "hvor mange skridt er en km"],
      ogTitle: "Skridt til km - Hvor langt er 10.000 skridt?",
      ogDescription: "Omregn skridt til kilometer, gangtid og kalorier.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Skridt til km omregner",
      schemaDescription: "Omregn skridt til kilometer, gangtid og kalorier.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor langt er 10.000 skridt i km?", answer: "Ca. 6,6 km for kvinder og 7,9 km for mænd. Tallene bygger på målte gennemsnitlige skridtlængder på 66 cm for kvinder og 79 cm for mænd (Murray 1964/1970). Din egen skridtlængde afhænger af din højde og dit tempo." },
        { question: "Hvor mange skridt er 1 km?", answer: "Ca. 1.515 skridt for kvinder og 1.266 skridt for mænd med de gennemsnitlige skridtlængder på 66 og 79 cm. Er du højere end gennemsnittet, bruger du færre skridt pr. kilometer." },
        { question: "Hvor lang tid tager 10.000 skridt?", answer: "Ca. 85 minutter ved en normal kadence på 117 skridt i minuttet. Går du hurtigere, tager det kortere tid — men du når også længere pr. skridt." },
        { question: "Hvor mange kalorier forbrænder 10.000 skridt?", answer: "Ca. 349 kcal for en person på 70 kg, regnet med MET 3,5 for normal gang. En tungere person forbrænder flere, en lettere færre — beregneren regner det ud fra din vægt." },
      ],
    },
    "proteinbehov": {
      slug: "proteinbehov",
      title: "Proteinbehov - beregn dit daglige proteinindtag",
      description: "Beregn dit daglige proteinbehov ud fra kropsvægt og aktivitetsniveau. Vejledende estimat for stillesiddende til eliteatlet.",
      metaTitle: "Proteinbehov beregner - Beregn dit daglige proteinindtag",
      metaDescription: "Gratis proteinbehov beregner. Find dit daglige proteinbehov ud fra vægt og aktivitetsniveau. 0,8-2,0 g/kg. Vejledende — ikke medicinsk rådgivning.",
      keywords: ["proteinbehov beregner", "proteinindtag", "protein pr kg", "hvor meget protein", "protein kosttilskud", "protein dagligt"],
      ogTitle: "Proteinbehov - Beregn dit daglige proteinindtag",
      ogDescription: "Beregn dit daglige proteinbehov ud fra vægt og aktivitetsniveau.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Proteinbehov beregner",
      schemaDescription: "Beregn dagligt proteinbehov ud fra kropsvægt og aktivitetsniveau.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget protein har jeg brug for om dagen?", answer: "Det anbefalede daglige proteinindtag er 0,8 g pr. kg kropsvægt for stillesiddende voksne. Ved motion stiger behovet til 1,2-2,0 g/kg afhængigt af træningsmængde og -intensitet." },
        { question: "Hvad er de bedste proteinkilder?", answer: "Animalske kilder (kød, fisk, æg, mejeriprodukter) indeholder alle essentielle aminosyrer. Plantebaserede kilder (bønner, linser, tofu, quinoa, nødder) kan også dække behovet ved varieret sammensætning." },
        { question: "Kan man få for meget protein?", answer: "Meget højt proteinindtag (over 2,5-3 g/kg i længere tid) kan belaste nyrerne hos sårbare personer. For raske personer er 1,5-2,0 g/kg sikkert, men følg de officielle anbefalinger og kontakt en læge ved usikkerhed." },
        { question: "Skal man tage proteinpulver?", answer: "Nej, de fleste kan dække deres proteinbehov gennem almindelig kost. Proteinpulver kan være praktisk efter træning eller ved højt behov, men er ikke nødvendigt." },
      ],
    },
    "protein-i-madvarer": {
      slug: "protein-i-madvarer",
      title: "Protein i madvarer – se protein pr. 100 g",
      description: `Se hvor meget protein der er i æg, kylling, havregryn, hytteost og resten af de ${MADVARER.length} madvarer. Søg i tabellen, og se hvor mange gram du skal spise for 20 g protein.`,
      metaTitle: PROTEIN_META_TITEL,
      metaDescription: PROTEIN_META_BESKRIVELSE,
      keywords: ["protein i madvarer", "protein i æg", "protein i kylling", "hvor meget protein er der i et æg", "protein i havregryn", "protein i hytteost", "proteinindhold madvarer", "protein pr 100 g"],
      ogTitle: PROTEIN_META_TITEL,
      ogDescription: `Søg i ${MADVARER.length} madvarer, og se protein pr. 100 g og hvor mange gram du skal spise for 20 g protein.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Protein i madvarer",
      schemaDescription: `Se proteinindholdet i ${MADVARER.length} madvarer pr. 100 g, med gram for 20 g protein og protein pr. 100 kcal.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget protein er der i et æg?", answer: `Æg har ${proteinTal(madvareMedNavn("Æg, helt, råt")!.protein100g, 1)} g protein pr. 100 g. Skriv vægten på dit æg i tabellen ovenfor, så regner den proteinet for netop din portion.` },
        { question: "Hvor meget protein er der i kylling?", answer: `Kylling har ${proteinTal(madvareMedNavn("Kylling, hel")!.protein100g, 1)} g protein pr. 100 g. For at få 20 g protein skal du spise ca. ${proteinTal(gramForProtein(madvareMedNavn("Kylling, hel")!, 20), 0)} g kylling.` },
        { question: "Hvor meget protein er der i havregryn?", answer: `Havregryn har ${proteinTal(madvareMedNavn("Havregryn, tørrede")!.protein100g, 1)} g protein pr. 100 g tørre gryn — mere end de fleste brød og ris. Vægten gælder de tørre gryn, før de koges.` },
        { question: "Hvor meget protein er der i hytteost?", answer: `Hytteost har ${proteinTal(madvareMedNavn("Hytteost")!.protein100g, 1)} g protein pr. 100 g og er en af de mest proteintætte mejerivarer — den giver mere protein pr. 100 kcal end fx gouda.` },
        { question: "Hvor meget protein er der i mælk?", answer: `Sødmælk har ${proteinTal(madvareMedNavn("Mælk, sødmælk")!.protein100g, 1)} g protein pr. 100 g, altså ca. ${proteinTal(madvareMedNavn("Mælk, sødmælk")!.protein100g * 2.5, 1)} g i et glas på 2,5 dl.` },
        { question: "Hvor meget protein er der i en banan?", answer: `Banan har ${proteinTal(madvareMedNavn("Banan")!.protein100g, 1)} g protein pr. 100 g, så en frugt er ikke en proteinkilde — den er mest kulhydrat.` },
        { question: "Hvilke madvarer har mest protein?", answer: `${proteinRangliste().slice(0, 3).map((m) => `${m.navn} (${proteinTal(m.protein100g, 1)} g)`).join(", ")} ligger øverst blandt de ${MADVARER.length} madvarer. Mængden pr. 100 g siger dog ikke alt — kolonnen «Pr. 100 kcal» viser, hvor meget protein du får for kalorierne.` },
        { question: "Hvor kommer tallene fra?", answer: `Alle tal er fra ${MADVARER_KILDE.database}, datasættet ${MADVARER_KILDE.dataset}, udgaven ${MADVARER_KILDE.udgave}, pr. 100 g. De samme tal bruges på kalorieberegneren, så protein- og kalorie-tallet på en madvare altid stemmer.` },
      ],
    },
    "kulhydrater-i-madvarer": {
      slug: "kulhydrater-i-madvarer",
      title: "Kulhydrater i madvarer – se kulhydrat pr. 100 g",
      description: `Se hvor mange kulhydrater der er i banan, kartoffel, havregryn, rugbrød og resten af de ${MADVARER.length} madvarer. Søg i tabellen, og se hvor mange gram du skal spise for 50 g kulhydrat.`,
      metaTitle: KULHYDRAT_META_TITEL,
      metaDescription: KULHYDRAT_META_BESKRIVELSE,
      keywords: ["kulhydrater i madvarer", "hvor mange kulhydrater er der i en banan", "kulhydrater i kartofler", "kulhydrater i æg", "kulhydrater i havregryn", "kulhydrater i rugbrød", "kulhydratindhold madvarer", "kulhydrater pr 100 g"],
      ogTitle: KULHYDRAT_META_TITEL,
      ogDescription: `Søg i ${MADVARER.length} madvarer, og se kulhydrat pr. 100 g og hvor mange gram du skal spise for 50 g kulhydrat.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kulhydrater i madvarer",
      schemaDescription: `Se kulhydratindholdet i ${MADVARER.length} madvarer pr. 100 g, med gram for 50 g kulhydrat og kulhydrat pr. 100 kcal.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor mange kulhydrater er der i en banan?", answer: `Banan har ${kulhydratTal(madvareMedNavn("Banan")!.kulhydrat100g, 1)} g kulhydrat pr. 100 g. En mellemstor banan vejer ca. 120 g, altså omkring ${kulhydratTal(madvareMedNavn("Banan")!.kulhydrat100g * 1.2, 0)} g kulhydrat. Skriv vægten i tabellen ovenfor, så regner den kulhydraterne for netop din portion.` },
        { question: "Hvor mange kulhydrater er der i kartofler?", answer: `Kogt kartoffel har ${kulhydratTal(madvareMedNavn("Kartoffel, kogt")!.kulhydrat100g, 1)} g kulhydrat pr. 100 g. Rå kartoffel har ${kulhydratTal(madvareMedNavn("Kartoffel, rå")!.kulhydrat100g, 1)} g, og bagt kartoffel ${kulhydratTal(madvareMedNavn("Kartoffel, bagt")!.kulhydrat100g, 1)} g — vandet fordamper under tilberedningen, så tørstoffet stiger.` },
        { question: "Hvor mange kulhydrater er der i æg?", answer: `Æg har kun ${kulhydratTal(madvareMedNavn("Æg, helt, råt")!.kulhydrat100g, 1)} g kulhydrat pr. 100 g, så et æg er stort set kulhydratfrit. Æggeblomme har ${kulhydratTal(madvareMedNavn("Æggeblomme")!.kulhydrat100g, 1)} g pr. 100 g.` },
        { question: "Hvor mange kulhydrater er der i havregryn?", answer: `Havregryn har ${kulhydratTal(madvareMedNavn("Havregryn, tørrede")!.kulhydrat100g, 1)} g kulhydrat pr. 100 g tørre gryn. Vægten gælder de tørre gryn, før de koges — koger du dem i vand, falder kulhydrattallet pr. 100 g, fordi grøden får vand.` },
        { question: "Hvor mange kulhydrater er der i rugbrød?", answer: `Rugbrød har ${kulhydratTal(madvareMedNavn("Rugbrød")!.kulhydrat100g, 1)} g kulhydrat pr. 100 g. En skive på ca. 35 g indeholder altså omkring ${kulhydratTal(madvareMedNavn("Rugbrød")!.kulhydrat100g * 0.35, 0)} g kulhydrat.` },
        { question: "Hvor mange kulhydrater er der i et æble?", answer: `Æble har ${kulhydratTal(madvareMedNavn("Æble")!.kulhydrat100g, 1)} g kulhydrat pr. 100 g. Et mellemstort æble vejer ca. 150 g, altså omkring ${kulhydratTal(madvareMedNavn("Æble")!.kulhydrat100g * 1.5, 0)} g kulhydrat.` },
        { question: "Hvilke madvarer har mest kulhydrat?", answer: `${kulhydratRangliste().slice(0, 3).map((m) => `${m.navn} (${kulhydratTal(m.kulhydrat100g, 1)} g)`).join(", ")} ligger øverst blandt de ${MADVARER.length} madvarer. Mængden pr. 100 g siger dog ikke alt — kolonnen «Pr. 100 kcal» viser, hvor meget kulhydrat du får for kalorierne.` },
        { question: "Hvor mange kulhydrater skal man have om dagen?", answer: `Der er ikke ét fast tal — behovet følger dit energibehov. En tommelfingerregel er, at omkring halvdelen af kalorierne kommer fra kulhydrater, og 1 g kulhydrat giver 4 kcal. Har du fx brug for 2.000 kcal om dagen, svarer det til ca. 250 g kulhydrat. Beregn dit eget kaloriebehov på kalorieberegneren og regn derfra.` },
        { question: "Hvor kommer tallene fra?", answer: `Alle tal er fra ${MADVARER_KILDE.database}, datasættet ${MADVARER_KILDE.dataset}, udgaven ${MADVARER_KILDE.udgave}, pr. 100 g. De samme tal bruges på kalorieberegneren og på protein i madvarer, så tallene på en madvare altid stemmer.` },
      ],
    },
    "fedt-i-madvarer": {
      slug: "fedt-i-madvarer",
      title: "Fedt i madvarer – se fedt pr. 100 g",
      description: `Se hvor meget fedt der er i æg, avocado, sødmælk, fløde og resten af de ${MADVARER.length} madvarer. Søg i tabellen, og se hvor mange gram du skal spise for 20 g fedt.`,
      metaTitle: FEDT_META_TITEL,
      metaDescription: FEDT_META_BESKRIVELSE,
      keywords: ["fedt i madvarer", "hvor meget fedt er der i et æg", "fedt i avocado", "fedt i sødmælk", "fedt i fløde", "fedt i smør", "fedtindhold madvarer", "fedt pr 100 g"],
      ogTitle: FEDT_META_TITEL,
      ogDescription: `Søg i ${MADVARER.length} madvarer, og se fedt pr. 100 g og hvor mange gram du skal spise for 20 g fedt.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Fedt i madvarer",
      schemaDescription: `Se fedtindholdet i ${MADVARER.length} madvarer pr. 100 g, med gram for 20 g fedt og fedt pr. 100 kcal.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget fedt er der i et æg?", answer: `Æg har ${fedtTal(madvareMedNavn("Æg, helt, råt")!.fedt100g, 1)} g fedt pr. 100 g. Det er det samlede fedtindhold — skriv vægten på dit æg i tabellen ovenfor, så regner den fedtet for netop din portion.` },
        { question: "Hvor meget fedt er der i avocado?", answer: `Avocado har ${fedtTal(madvareMedNavn("Avocado")!.fedt100g, 1)} g fedt pr. 100 g og er den mest fedtrige frugt i tabellen. Skriv vægten i tabellen ovenfor, så regner den fedtet for netop din portion.` },
        { question: "Hvor meget fedt er der i sødmælk?", answer: `Sødmælk har ${fedtTal(madvareMedNavn("Mælk, sødmælk")!.fedt100g, 1)} g fedt pr. 100 g, mens letmælk med 1,5 % har ${fedtTal(madvareMedNavn("Mælk, letmælk 1,5 %")!.fedt100g, 1)} g pr. 100 g. Et glas på 2,5 dl sødmælk indeholder derfor omkring ${fedtTal(madvareMedNavn("Mælk, sødmælk")!.fedt100g * 2.5, 0)} g fedt.` },
        { question: "Hvor meget fedt er der i fløde?", answer: `Fløde med 38 % fedt har ${fedtTal(madvareMedNavn("Fløde, 38 %")!.fedt100g, 1)} g fedt pr. 100 g. En spiseskefuld på ca. 15 g indeholder derfor omkring ${fedtTal(madvareMedNavn("Fløde, 38 %")!.fedt100g * 0.15, 1)} g fedt.` },
        { question: "Hvor meget fedt er der i smør?", answer: `Smør har ${fedtTal(madvareMedNavn("Smør")!.fedt100g, 1)} g fedt pr. 100 g og er næsten rent fedt. For at få 20 g fedt skal du spise ca. ${fedtTal(gramForFedt(madvareMedNavn("Smør")!, 20), 0)} g smør.` },
        { question: "Hvor meget fedt er der i en banan?", answer: `Banan har ${fedtTal(madvareMedNavn("Banan")!.fedt100g, 1)} g fedt pr. 100 g, så frugt er ikke en fedtkilde — den er mest kulhydrat.` },
        { question: "Hvilke madvarer har mest fedt?", answer: `${fedtRangliste().slice(0, 3).map((m) => `${m.navn} (${fedtTal(m.fedt100g, 1)} g)`).join(", ")} ligger øverst blandt de ${MADVARER.length} madvarer. Mængden pr. 100 g siger dog ikke alt — kolonnen «Pr. 100 kcal» viser, hvor meget fedt du får for kalorierne.` },
        { question: "Hvor mange kalorier er der i 1 g fedt?", answer: `9 kcal. Det er mere end både protein og kulhydrat, der hver giver 4 kcal pr. gram. Derfor har fedtrige madvarer mange kalorier, selv når portionen er lille.` },
        { question: "Hvor kommer tallene fra?", answer: `Alle tal er fra ${MADVARER_KILDE.database}, datasættet ${MADVARER_KILDE.dataset}, udgaven ${MADVARER_KILDE.udgave}, pr. 100 g. De samme tal bruges på kalorieberegneren, protein i madvarer og kulhydrater i madvarer, så tallene på en madvare altid stemmer.` },
      ],
    },
    "sukker-i-madvarer": {
      slug: "sukker-i-madvarer",
      title: "Sukker i madvarer – se sukker pr. 100 g",
      description: `Se hvor meget sukker der er i banan, æble, chokolade, vandmelon og resten af de ${SUKKER_MADVARER.length} madvarer. Søg i tabellen, og se hvor mange gram du skal spise for 20 g sukker.`,
      metaTitle: SUKKER_META_TITEL,
      metaDescription: SUKKER_META_BESKRIVELSE,
      keywords: ["sukker i madvarer", "hvor meget sukker er der i en banan", "sukker i et æble", "sukker i chokolade", "sukker i vandmelon", "sukker i druer", "sukkerindhold madvarer", "sukker pr 100 g"],
      ogTitle: SUKKER_META_TITEL,
      ogDescription: `Søg i ${SUKKER_MADVARER.length} madvarer, og se sukker pr. 100 g og hvor mange gram du skal spise for 20 g sukker.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Sukker i madvarer",
      schemaDescription: `Se sukkerindholdet i ${SUKKER_MADVARER.length} madvarer pr. 100 g, med gram for 20 g sukker og sukker pr. 100 kcal.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget sukker er der i en banan?", answer: `Banan har ${sukkerTal(sukkerVareMedNavn("Banan")!.sukker100g, 1)} g sukker pr. 100 g. En mellemstor banan vejer ca. 120 g, altså omkring ${sukkerTal(sukkerVareMedNavn("Banan")!.sukker100g * 1.2, 0)} g sukker. Skriv vægten i tabellen ovenfor, så regner siden sukkeret for netop din portion.` },
        { question: "Hvor meget sukker er der i et æble?", answer: `Æble har ${sukkerTal(sukkerVareMedNavn("Æble")!.sukker100g, 1)} g sukker pr. 100 g. Et mellemstort æble vejer ca. 150 g, altså omkring ${sukkerTal(sukkerVareMedNavn("Æble")!.sukker100g * 1.5, 0)} g sukker.` },
        { question: "Hvor meget sukker er der i chokolade?", answer: `Mælkechokolade har ${sukkerTal(sukkerVareMedNavn("Chokolade, mælke")!.sukker100g, 1)} g sukker pr. 100 g, så en lille bar på 25 g svarer til ca. ${sukkerTal(sukkerVareMedNavn("Chokolade, mælke")!.sukker100g * 0.25, 0)} g sukker. Sukker i ren form har ${sukkerTal(sukkerVareMedNavn("Sukker")!.sukker100g, 1)} g pr. 100 g.` },
        { question: "Hvor meget sukker er der i cola?", answer: `Cola står ikke i tabellen, for kilden dækker råvarer og ikke drikkevarer. Den er heller ikke én størrelse — brusen varierer fra almindelig til sukkerfri. Søg i stedet på de varer, du kan veje selv, eller brug kalorieberegneren.` },
        { question: "Hvor meget sukker er der i kød og æg?", answer: `Kylling, svinekød, oksekød og skinke har 0,0 g sukker pr. 100 g, og et æg har ${sukkerTal(sukkerVareMedNavn("Æg, helt, råt")!.sukker100g, 1)} g. Sukkeret i køleskabet sidder i de søde og planteædende varer, ikke i animalske.` },
        { question: "Hvor meget sukker er der i mælk og yoghurt?", answer: `Sødmælk har ${sukkerTal(sukkerVareMedNavn("Mælk, sødmælk")!.sukker100g, 1)} g sukker pr. 100 g, letmælk ${sukkerTal(sukkerVareMedNavn("Mælk, letmælk 1,5 %")!.sukker100g, 1)} g og natur yoghurt ${sukkerTal(sukkerVareMedNavn("Yoghurt, natur")!.sukker100g, 1)} g. Det er laktosen — mælkesukker — som står, også i usøde produkter.` },
        { question: "Hvor meget sukker er der i vandmelon?", answer: `Vandmelon har ${sukkerTal(sukkerVareMedNavn("Vandmelon")!.sukker100g, 1)} g sukker pr. 100 g, for den er mest vand. For at få 20 g sukker skal du indtage ca. ${sukkerTal(gramForSukker(sukkerVareMedNavn("Vandmelon")!, 20), 0)} g.` },
        { question: "Hvor meget sukker er der i tørrede frugter?", answer: `Tørrede druer har ${sukkerTal(sukkerVareMedNavn("Druer, tørrede")!.sukker100g, 1)} g sukker pr. 100 g — næsten tre gange så meget som friske vindruer (${sukkerTal(sukkerVareMedNavn("Vindrue")!.sukker100g, 1)} g), for vandet er forduftet.` },
        { question: "Hvilke madvarer har mest sukker?", answer: `${sukkerRangliste().slice(0, 3).map((m) => `${m.navn} (${sukkerTal(m.sukker100g, 1)} g)`).join(", ")} ligger øverst blandt de ${SUKKER_MADVARER.length} madvarer. Mængden pr. 100 g siger dog ikke alt — kolonnen «Pr. 100 kcal» viser, hvor meget sukker du får for kalorierne.` },
        { question: "Hvorfor står havregryn ikke i tabellen?", answer: `Kilden opgiver ikke sukker for havregryn, og siden opfinder ikke et tal. Havregryn har ${sukkerTal(madvareMedNavn("Havregryn, tørrede")!.kulhydrat100g, 1)} g kulhydrat pr. 100 g, som du kan se på kulhydrater i madvarer.` },
        { question: "Hvor kommer tallene fra?", answer: `Alle tal er fra ${MADVARER_KILDE.database}, datasættet ${MADVARER_KILDE.dataset}, udgaven ${MADVARER_KILDE.udgave}, pr. 100 g, og de samme madvarer bruges på kalorieberegneren, protein i madvarer, kulhydrater i madvarer og fedt i madvarer, så tallene på en madvare altid stemmer.` },
      ],
    },
    "salt-i-madvarer": {
      slug: "salt-i-madvarer",
      title: "Salt i madvarer – se salt og natrium pr. 100 g",
      description: `Se saltindholdet i ${SALT_MADVARER.length} madvarer pr. 100 g — rugbrød, smør, skinke og ost. Skriv vægten, og få salt og natrium ud af kildens egne tal.`,
      metaTitle: saltMetaTitel(),
      metaDescription: saltMetaBeskrivelse(),
      keywords: ["salt i madvarer", "hvor meget salt er der i rugbrød", "salt i smør", "salt i skinke", "natrium til salt", "saltindhold madvarer", "salt pr 100 g", "hvor meget salt må man have om dagen"],
      ogTitle: saltMetaTitel(),
      ogDescription: `Søg i ${SALT_MADVARER.length} madvarer, og se natrium pr. 100 g omregnet til salt — med andelen af WHO's daglige anbefaling.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Salt i madvarer",
      schemaDescription: `Se natrium pr. 100 g omregnet til salt i ${SALT_MADVARER.length} madvarer, med andelen af WHO's anbefaling på 5 g salt.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget salt er der i rugbrød?", answer: `Rugbrød har ${saltTal(saltVareMedNavn("Rugbrød")!.natrium100g, 0)} mg natrium pr. 100 g, svarende til ${saltTal(salt100g(saltVareMedNavn("Rugbrød")!))} g salt. En skive på 30 g giver ${saltTal(saltIgram(saltVareMedNavn("Rugbrød")!, 30))} g. Det præcise tal står på pakken, for opskrifterne varierer.` },
        { question: "Hvor meget salt er der i smør?", answer: `Smør har ${saltTal(salt100g(saltVareMedNavn("Smør")!))} g salt pr. 100 g — ${saltTal(saltVareMedNavn("Smør")!.natrium100g, 0)} mg natrium. En smørepålæg på 10 g giver ${saltTal(saltIgram(saltVareMedNavn("Smør")!, 10))} g.` },
        { question: "Hvor meget salt er der i skinke?", answer: `Skinke har ${saltTal(salt100g(saltVareMedNavn("Skinke")!))} g salt pr. 100 g, så 50 g lægger sig lige under halvdelen af WHO's daglige anbefaling. Først ved ${saltTal((SALT_ANBEFALING_G * 100) / salt100g(saltVareMedNavn("Skinke")!), 0)} g er hele dagsmængden nået.` },
        { question: "Hvordan regner man natrium om til salt?", answer: `Salt i gram = natrium i mg × 2,5 ÷ 1000. Faktoren 2,5 kommer af kemi: et molekyle kogesalt (NaCl) vejer 58,5 g, og deraf er 23 g natrium. Eksempel: ${saltTal(saltVareMedNavn("Gouda")!.natrium100g, 0)} mg natrium pr. 100 g gouda svarer til ${saltTal(salt100g(saltVareMedNavn("Gouda")!))} g salt.` },
        { question: "Hvor meget salt må man have om dagen?", answer: `WHO anbefaler voksne under ${saltTal(NATRIUM_ANBEFALING_MG, 0)} mg natrium om dagen, svarende til under ${saltTal(SALT_ANBEFALING_G, 0)} g salt — ca. en teskefuld. Verdenssundhedsorganisationens faktablad er opdateret 11. maj 2026.` },
        { question: "Hvilke madvarer indeholder mest salt?", answer: `${saltRangliste().slice(0, 3).map((m) => `${m.navn} (${saltTal(salt100g(m))} g)`).join(", ")} ligger øverst blandt de ${SALT_MADVARER.length} madvarer. Ost og kødvarer er saltede for at holde og give smag, mens frugt og grøntsager ligger nederst.` },
        { question: "Er der salt i frugt og grønt?", answer: `Ja, men små mængder. En banan har ${saltTal(salt100g(saltVareMedNavn("Banan")!))} g salt pr. 100 g og en gulerod ${saltTal(salt100g(saltVareMedNavn("Gulerod")!))} g. Saltet i kosten kommer fra brød, mejerivarer og kødvarer — ikke fra grøntsager.` },
        { question: "Hvor meget salt er der i en bouillonterning?", answer: `Bouillonterninger står ikke i tabellen, for kilden dækker råvarer og ikke færdigvarer, og en terning er for lille til at sige noget meningsfuldt om pr. 100 g. Tjek mærkningen på pakken — den angiver både natrium og salt.` },
        { question: "Hvorfor skiller mærkningen mellem salt og natrium?", answer: `I EU skal mærkningen angive natrium, mens salget i opskrifter og kostråd oftest angives som salt. Derfor omregner siden kildens natrium til salt, så tallene kan sammenlignes med det, du læser hjemmefra.` },
        { question: "Hvor kommer tallene fra?", answer: `Natriumtallet pr. ${SALT_KILDE.naeringsstof} er fra ${SALT_KILDE.database}, datasættet ${SALT_KILDE.dataset}, udgaven ${SALT_KILDE.udgave}, pr. 100 g, og det er de samme madvarer som på kalorieberegneren og de øvrige «i madvarer»-sider, så tallene altid stemmer overens.` },
      ],
    },
    "fiber-i-madvarer": {
      slug: "fiber-i-madvarer",
      title: "Fiber i madvarer – se kostfibre pr. 100 g",
      description: `Se fiberindholdet i ${FIBER_MADVARER.length} madvarer pr. 100 g — havregryn, rugbrød, gulerod og avocado. Skriv vægten, og få fiber ud af kildens egne tal.`,
      metaTitle: fiberMetaTitel(),
      metaDescription: fiberMetaBeskrivelse(),
      keywords: ["fiber i madvarer", "hvor meget fiber er der i havregryn", "fiber i rugbrød", "kostfibre pr 100 g", "hvor meget fiber skal man have om dagen", "fiberindhold madvarer", "fiber i gulerod"],
      ogTitle: fiberMetaTitel(),
      ogDescription: `Søg i ${FIBER_MADVARER.length} madvarer, og se fiber pr. 100 g — med andelen af WHO's daglige anbefaling på 25 g.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Fiber i madvarer",
      schemaDescription: `Se fiber pr. 100 g i ${FIBER_MADVARER.length} madvarer, med andelen af WHO's anbefaling på 25 g fiber om dagen.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget fiber er der i havregryn?", answer: `Havregryn har ${fiberTal(fiber100g(fiberVareMedNavn("Havregryn, tørrede")!))} g fiber pr. 100 g, så en portion på 60 g giver ${fiberTal(fiberIgram(fiberVareMedNavn("Havregryn, tørrede")!, 60))} g — ${fiberTal(andelAfAnbefaling(fiberVareMedNavn("Havregryn, tørrede")!), 0)} % af WHO's daglige anbefaling.` },
        { question: "Hvor meget fiber er der i rugbrød?", answer: `Rugbrød har ${fiberTal(fiber100g(fiberVareMedNavn("Rugbrød")!))} g fiber pr. 100 g. En skive på 30 g giver ${fiberTal(fiberIgram(fiberVareMedNavn("Rugbrød")!, 30))} g. Fuldkornsbrød har mere fiber end lyst brød — tjek mærkningen på pakken.` },
        { question: "Hvor meget fiber er der i et æble?", answer: `Et æble har ${fiberTal(fiber100g(fiberVareMedNavn("Æble")!))} g fiber pr. 100 g, altså ca. ${fiberTal(fiberIgram(fiberVareMedNavn("Æble")!, 150))} g i et mellemstort æble på 150 g. Fibrene sidder især i skrællen, så spis æblet med skræl.` },
        { question: "Hvor meget fiber er der i gulerødder og kartofler?", answer: `Gulerod har ${fiberTal(fiber100g(fiberVareMedNavn("Gulerod")!))} g fiber pr. 100 g og kogt kartoffel ${fiberTal(fiber100g(fiberVareMedNavn("Kartoffel, kogt")!))} g. Grøntsager har mindre pr. 100 g end fuldkorn, men man spiser dem i større mængder.` },
        { question: "Hvor meget fiber skal man have om dagen?", answer: `WHO anbefaler voksne mindst ${fiberTal(FIBER_ANBEFALING_G, 0)} g naturligt forekommende kostfibre om dagen. For børn er anbefalingen 15 g (2-5 år), 21 g (6-9 år) og ${fiberTal(FIBER_ANBEFALING_G, 0)} g fra 10 år. Kilden er WHO's retningslinje om kulhydrater fra 17. juli 2023.` },
        { question: "Hvilke madvarer indeholder mest fiber?", answer: `${fiberRangliste().slice(0, 3).map((m) => `${m.navn} (${fiberTal(fiber100g(m))} g)`).join(", ")} ligger øverst blandt de ${FIBER_MADVARER.length} madvarer. Fuldkorn, tørrede varer og bælgfrugter har mest pr. 100 g, mens frugt og grøntsager har mindre.` },
        { question: "Er der fiber i kød og mejeri?", answer: `Nej. Kød, mejeri, æg og olie har ingen kostfibre — de står som 0 i tabellen, fordi kilden ikke opgiver fiber for dem. Fibrene findes kun i planter: fuldkorn, grøntsager, frugt, bælgfrugter og nødder.` },
        { question: "Hvor kommer tallene fra?", answer: `Fibertallet pr. ${FIBER_KILDE.naeringsstof} er fra ${FIBER_KILDE.database}, datasættet ${FIBER_KILDE.dataset}, udgaven ${FIBER_KILDE.udgave}, pr. 100 g, og det er de samme madvarer som på kalorieberegneren og de øvrige «i madvarer»-sider, så tallene altid stemmer overens.` },
      ],
    },
    "jern-i-madvarer": {
      slug: "jern-i-madvarer",
      title: "Jern i madvarer – se jerntal pr. 100 g",
      description: `Se jernindholdet i ${JERN_MADVARER.length} madvarer pr. 100 g — havregryn, spinat, æg og rugbrød. Skriv vægten, og få jern ud af kildens egne tal.`,
      metaTitle: jernMetaTitel(),
      metaDescription: jernMetaBeskrivelse(),
      keywords: ["jern i madvarer", "hvor meget jern er der i æg", "hvor meget jern er der i havregryn", "jern i spinat", "hvor meget jern skal man have om dagen", "jernrige madvarer", "jernindhold madvarer"],
      ogTitle: jernMetaTitel(),
      ogDescription: `Søg i ${JERN_MADVARER.length} madvarer, og se jern pr. 100 g — med andelen af Nordic Nutrition Recommendations 2023's anbefaling på 15 mg for kvinder.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Jern i madvarer",
      schemaDescription: `Se jern pr. 100 g i ${JERN_MADVARER.length} madvarer, med andelen af NNR2023's anbefalede indtagelse på 15 mg om dagen for kvinder.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget jern er der i havregryn?", answer: `Havregryn har ${jernTal(jern100g(jernVareMedNavn("Havregryn, tørrede")!))} mg jern pr. 100 g, så en portion på 60 g giver ${jernTal(jernIgram(jernVareMedNavn("Havregryn, tørrede")!, 60))} mg — ${jernTal(jernAndelAfAnbefaling(jernVareMedNavn("Havregryn, tørrede")!), 0)} % af kvinders anbefalede dagsindtag.` },
        { question: "Hvor meget jern er der i æg?", answer: `Et helt råt æg har ${jernTal(jern100g(jernVareMedNavn("Æg, helt, råt")!))} mg jern pr. 100 g. Æggeblommen indeholder mest — ${jernTal(jern100g(jernVareMedNavn("Æggeblomme")!))} mg pr. 100 g — mens æggehviderne næsten ikke bidrager.` },
        { question: "Hvor meget jern er der i spinat?", answer: `Spinat har ${jernTal(jern100g(jernVareMedNavn("Spinat")!))} mg jern pr. 100 g, altså ${jernTal(jernIgram(jernVareMedNavn("Spinat")!, 200))} mg i en portion på 200 g. Planteejern optages dårligere end jernet fra kød og fisk, fordi spinat også indeholder stoffer der dæmper optagelsen — spis den gerne sammen med kød eller peberfrugt, der indeholder C-vitamin.` },
        { question: "Hvor meget jern skal man have om dagen?", answer: `Nordic Nutrition Recommendations 2023 anbefaler ${jernTal(JERN_RI_KVINDE_MG, 0)} mg om dagen for voksne kvinder og ${jernTal(JERN_RI_MAND_MG, 0)} mg for voksne mænd. Forskellen kommer af blodtabet ved menstruation. Gennemsnitsbehovet er 9 mg for kvinder og 7 mg for mænd, og den øvre sikkerhedsgrænse er 60 mg pr. dag.` },
        { question: "Hvordan kan jeg få mere jern fra kosten?", answer: `Kombinér jernrige fødevarer med noget, der øger optagelsen: C-vitamin i peberfrugt, citrusfrugt eller kål øger optagelsen af jern fra den samme måltid. Te og kaffe dæmper den, så dem skal du drikke mellem måltiderne. Kødpå om korn og grøntsager øger også optagelsen.` },
        { question: "Hvad tjener mest jern pr. 100 g?", answer: `${jernRangliste().slice(0, 3).map((m) => `${m.navn} (${jernTal(jern100g(m))} mg)`).join(", ")} ligger øverst blandt de ${JERN_MADVARER.length} madvarer. Brød, gryn og tørrede varer har mest pr. 100 g, mens kød og fisk har mindre men samtidig er bedst til at optage jern fra.` },
        { question: "Er der jern i frugt?", answer: `Ja, men små mængder. Et æble har ${jernTal(jern100g(jernVareMedNavn("Æble")!))} mg jern pr. 100 g og en banan ${jernTal(jern100g(jernVareMedNavn("Banan")!))} mg. Frugt er ikke den måde, du typisk dækker dit dagsbehov på — det skal brød, kød, fisk, havregryn og grøntsager til.` },
        { question: "Hvor kommer tallene fra?", answer: `Jerntallet pr. ${JERN_KILDE.naeringsstof} er fra ${JERN_KILDE.database}, datasættet ${JERN_KILDE.dataset}, udgaven ${JERN_KILDE.udgave}, pr. 100 g, og det er de samme madvarer som på kalorieberegneren og de øvrige «i madvarer»-sider, så tallene altid stemmer overens.` },
      ],
    },
    "calcium-i-madvarer": {
      slug: "calcium-i-madvarer",
      title: "Calcium i madvarer – se calciumtal pr. 100 g",
      description: `Se calciumindholdet i ${CALCIUM_MADVARER.length} madvarer pr. 100 g — mælk, ost, yoghurt og rugbrød. Skriv vægten, og få calcium ud af kildens egne tal.`,
      metaTitle: calciumMetaTitel(),
      metaDescription: calciumMetaBeskrivelse(),
      keywords: ["calcium i madvarer", "hvor meget calcium er der i mælk", "hvor meget calcium er der i ost", "hvor meget calcium skal man have om dagen", "calciumrige madvarer", "calcium i yoghurt"],
      ogTitle: calciumMetaTitel(),
      ogDescription: `Søg i ${CALCIUM_MADVARER.length} madvarer, og se calcium pr. 100 g — med andelen af Nordic Nutrition Recommendations 2023's anbefaling på 950 mg om dagen.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Calcium i madvarer",
      schemaDescription: `Se calcium pr. 100 g i ${CALCIUM_MADVARER.length} madvarer, med andelen af NNR2023's anbefalede indtagelse på 950 mg om dagen.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget calcium er der i mælk?", answer: `Letmælk har ${calciumTal(calcium100g(calciumVareMedNavn("Mælk, letmælk 1,5 %")!))} mg calcium pr. 100 g, så et glas på 200 g giver ${calciumTal(calciumIgram(calciumVareMedNavn("Mælk, letmælk 1,5 %")!, 200))} mg — ${calciumTal(calciumAndelAfAnbefaling(calciumVareMedNavn("Mælk, letmælk 1,5 %")!), 0)} % af dages anbefaling pr. 100 g. NNR2023 skriver, at mælk er den største calciums kilde i de nordiske lande.` },
        { question: "Hvor meget calcium er der i ost?", answer: `Gouda har ${calciumTal(calcium100g(calciumVareMedNavn("Gouda")!))} mg calcium pr. 100 g, og feta ${calciumTal(calcium100g(calciumVareMedNavn("Feta")!))} mg. En skive gouda på 30 g giver ${calciumTal(calciumIgram(calciumVareMedNavn("Gouda")!, 30))} mg. Ost er den mest calciumråvare i tabellen, men husk at den også indeholder salt.` },
        { question: "Hvor meget calcium er der i yoghurt?", answer: `Natur-yoghurt har ${calciumTal(calcium100g(calciumVareMedNavn("Yoghurt, natur")!))} mg calcium pr. 100 g, hytteost ${calciumTal(calcium100g(calciumVareMedNavn("Hytteost")!))} mg og fløde ${calciumTal(calcium100g(calciumVareMedNavn("Fløde, 38 %")!))} mg. Et bægre på 150 g yoghurt giver ${calciumTal(calciumIgram(calciumVareMedNavn("Yoghurt, natur")!, 150))} mg.` },
        { question: "Hvor meget calcium skal man have om dagen?", answer: `Nordic Nutrition Recommendations 2023 anbefaler ${calciumTal(CALCIUM_RI_MG, 0)} mg om dagen for voksne kvinder og mænd. Gennemsnitsbehovet (AR) er ${calciumTal(CALCIUM_AR_MG, 0)} mg, og den øvre sikkerhedsgrænse (UL) er ${calciumTal(CALCIUM_UL_MG, 0)} mg kost og tilskud tilsammen.` },
        { question: "Er der calcium i grøntsager?", answer: `Ja, men mindre end i mejeriprodukter. Broccoli har ${calciumTal(calcium100g(calciumVareMedNavn("Broccoli")!))} mg pr. 100 g og spinat ${calciumTal(calcium100g(calciumVareMedNavn("Spinat")!))} mg. NNR2023 peger på, at kroppens optagelse af calcium generelt er lav fra grøntsager, så du skal spise store mængder for at nå mælkens indhold.` },
        { question: "Hvad giver mest calcium pr. 100 g?", answer: `${calciumRangliste().slice(0, 3).map((m) => `${m.navn} (${calciumTal(calcium100g(m), 0)} mg)`).join(", ")} ligger øverst blandt de ${CALCIUM_MADVARER.length} madvarer. Ost dominerer, men chokolade og rugbrød bidrager også i en almindelig dansk kost.` },
        { question: "Får veganere nok calcium?", answer: `NNR2023 nævner veganere som en risikogruppe, fordi mælk og mejeriprodukter er den største calciums kilde. Berigede plantebaserede drikke, beroende produktet, tofu presset med calcium og store mængder af kale, broccoli og mandler kan dække behovet — men det kræver planlægning.` },
        { question: "Hvor kommer tallene fra?", answer: `Calciumberegnet pr. ${CALCIUM_KILDE.naeringsstof} er fra ${CALCIUM_KILDE.database}, datasættet ${CALCIUM_KILDE.dataset}, udgaven ${CALCIUM_KILDE.udgave}, pr. 100 g, og det er de samme madvarer som på kalorieberegneren og de øvrige «i madvarer»-sider, så tallene altid stemmer overens.` },
      ],
    },
    "magnesium-i-madvarer": {
      slug: "magnesium-i-madvarer",
      title: "Magnesium i madvarer – se magnesiumtal pr. 100 g",
      description: `Se magnesiumindholdet i ${MAGNESIUM_MADVARER.length} madvarer pr. 100 g — havregryn, spinat, banan og mælkechokolade. Skriv vægten, og få magnesium ud af kildens egne tal.`,
      metaTitle: magnesiumMetaTitel(),
      metaDescription: magnesiumMetaBeskrivelse(),
      keywords: ["magnesium i madvarer", "hvor meget magnesium er der i havregryn", "hvor meget magnesium er der i spinat", "hvor meget magnesium skal man have om dagen", "magnesiumrige madvarer", "magnesium i banan", "magnesium tilskud"],
      ogTitle: magnesiumMetaTitel(),
      ogDescription: `Søg i ${MAGNESIUM_MADVARER.length} madvarer, og se magnesium pr. 100 g — med andelen af Nordic Nutrition Recommendations 2023's tilstrækkelige indtag på 350 mg om dagen for mænd.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Magnesium i madvarer",
      schemaDescription: `Se magnesium pr. 100 g i ${MAGNESIUM_MADVARER.length} madvarer, med andelen af NNR2023's tilstrækkelige indtag på 350 mg om dagen for voksne mænd og 300 mg for kvinder.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget magnesium er der i havregryn?", answer: `Havregryn har ${magnesiumTal(magnesium100g(magnesiumVareMedNavn("Havregryn, tørrede")!), 0)} mg magnesium pr. 100 g, så en portion på 60 g giver ${magnesiumTal(magnesiumIgram(magnesiumVareMedNavn("Havregryn, tørrede")!, 60))} mg — ${magnesiumTal(magnesiumAndelAfAnbefaling(magnesiumVareMedNavn("Havregryn, tørrede")!), 0)} % af dages anbefaling pr. 100 g. Fuldkorn er en af de nordiske magnesiumkilder ifølge NNR2023.` },
        { question: "Hvor meget magnesium er der i spinat?", answer: `Spinat har ${magnesiumTal(magnesium100g(magnesiumVareMedNavn("Spinat")!), 0)} mg magnesium pr. 100 g. En portion på 100 g giver altså ${magnesiumTal(magnesiumIgram(magnesiumVareMedNavn("Spinat")!, 100), 0)} mg. Grønne blade og grøntsager er en god kilde, men mængderne afhænger af, hvor meget du spiser.` },
        { question: "Hvor meget magnesium er der i banan?", answer: `En banan har ${magnesiumTal(magnesium100g(magnesiumVareMedNavn("Banan")!), 0)} mg magnesium pr. 100 g, og en mellemstor banan på ca. 120 g giver ${magnesiumTal(magnesiumIgram(magnesiumVareMedNavn("Banan")!, 120), 0)} mg. Avocado har ${magnesiumTal(magnesium100g(magnesiumVareMedNavn("Avocado")!), 0)} mg pr. 100 g.` },
        { question: "Hvor meget magnesium skal man have om dagen?", answer: `Nordic Nutrition Recommendations 2023 fastsætter et tilstrækkeligt indtag på ${magnesiumTal(MAGNESIUM_AI_MAND_MG, 0)} mg om dagen for voksne mænd og ${magnesiumTal(MAGNESIUM_AI_KVINDE_MG, 0)} mg for voksne kvinder. Det foreløbige gennemsnitsbehov (AR) er ${magnesiumTal(MAGNESIUM_AR_MAND_MG, 0)} mg (mænd) og ${magnesiumTal(MAGNESIUM_AR_KVINDE_MG, 0)} mg (kvinder).` },
        { question: "Hvor er magnesiumindholdet højest?", answer: `${magnesiumRangliste().slice(0, 3).map((m) => `${m.navn} (${magnesiumTal(magnesium100g(m), 0)} mg)`).join(", ")} ligger øverst blandt de ${MAGNESIUM_MADVARER.length} madvarer. NNR2023 peger på, at indholdet er særligt højt i kakao, nødder og frø — derfor er mælkechokolade også med i toppen.` },
        { question: "Kan man få for meget magnesium?", answer: `NNR2023's øvre sikkerhedsgrænse er ${magnesiumTal(MAGNESIUM_UL_MG, 0)} mg, men den gælder kun magnesium i kosttilskud, ikke magnesium fra mad. Store tilskud kan give diarré. Magnesium fra almindelig kost er ikke forbundet med skadelige virkninger, fordi nyerne udskiller overskuddet.` },
        { question: "Er der magnesium i mælk og mejeriprodukter?", answer: `Ja. Letmælk har ${magnesiumTal(magnesium100g(magnesiumVareMedNavn("Mælk, letmælk 1,5 %")!), 0)} mg magnesium pr. 100 g og natur-yoghurt ${magnesiumTal(magnesium100g(magnesiumVareMedNavn("Yoghurt, natur")!), 0)} mg. NNR2023 nævner mælk og mejeriprodukter som en af de nordiske magnesiumkilder, sammen med fuldkorn, grøntsager og bælgfrugter.` },
        { question: "Hvor kommer tallene fra?", answer: `Magnesiumtallet pr. ${MAGNESIUM_KILDE.naeringsstof} er fra ${MAGNESIUM_KILDE.database}, datasættet ${MAGNESIUM_KILDE.dataset}, udgaven ${MAGNESIUM_KILDE.udgave}, pr. 100 g, og det er de samme madvarer som på kalorieberegneren og de øvrige «i madvarer»-sider, så tallene altid stemmer overens.` },
      ],
    },
    "zink-i-madvarer": {
      slug: "zink-i-madvarer",
      title: "Zink i madvarer – se zinktal pr. 100 g",
      description: `Se zinkindholdet i ${ZINK_MADVARER.length} madvarer pr. 100 g — oksekød, havregryn, gouda og æg. Skriv vægten, og få zink ud af kildens egne tal.`,
      metaTitle: zinkMetaTitel(),
      metaDescription: zinkMetaBeskrivelse(),
      keywords: ["zink i madvarer", "hvor meget zink er der i oksekød", "hvor meget zink er der i havregryn", "hvor meget zink skal man have om dagen", "zinkrige madvarer", "zink i gouda", "zinktilskud"],
      ogTitle: zinkMetaTitel(),
      ogDescription: `Søg i ${ZINK_MADVARER.length} madvarer, og se zink pr. 100 g — med andelen af Nordic Nutrition Recommendations 2023's anbefaling på 13 mg om dagen for mænd.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Zink i madvarer",
      schemaDescription: `Se zink pr. 100 g i ${ZINK_MADVARER.length} madvarer, med andelen af NNR2023's anbefaling på 13 mg om dagen for voksne mænd og 10 mg for kvinder.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget zink er der i oksekød?", answer: `Oksekød (mørbrad) har ${zinkTal(zink100g(zinkVareMedNavn("Oksekød, mørbrad")!))} mg zink pr. 100 g, så en portion på 150 g giver ${zinkTal(zinkIgram(zinkVareMedNavn("Oksekød, mørbrad")!, 150))} mg — ${zinkTal(zinkAndelAfAnbefaling(zinkVareMedNavn("Oksekød, mørbrad")!), 0)} % af dages anbefaling pr. 100 g. Kød er en af de nordiske zinkkilder ifølge NNR2023.` },
        { question: "Hvor meget zink er der i havregryn?", answer: `Havregryn har ${zinkTal(zink100g(zinkVareMedNavn("Havregryn, tørrede")!))} mg zink pr. 100 g, så en portion på 60 g giver ${zinkTal(zinkIgram(zinkVareMedNavn("Havregryn, tørrede")!, 60))} mg. NNR2023 nævner korn og kornprodukter som en af de nordiske zinkkilder, sammen med kød, mælk, mejeriprodukter, bælgfrugter og æg.` },
        { question: "Hvor meget zink skal man have om dagen?", answer: `Nordic Nutrition Recommendations 2023 fastsætter et referenceindtag (RI) på ${zinkTal(ZINK_RI_MAND_MG, 0)} mg om dagen for voksne mænd og ${zinkTal(ZINK_RI_KVINDE_MG, 0)} mg for voksne kvinder. Gennemsnitsbehovet (AR) er ${zinkTal(ZINK_AR_MAND_MG, 0)} mg (mænd) og ${zinkTal(ZINK_AR_KVINDE_MG, 0)} mg (kvinder), sat ud fra et fytatindtag på 600 mg om dagen. Den øvre sikkerhedsgrænse (UL) er ${zinkTal(ZINK_UL_MG, 0)} mg.` },
        { question: "Hvor er zinkindholdet højest?", answer: `${zinkRangliste().slice(0, 3).map((m) => `${m.navn} (${zinkTal(zink100g(m))} mg)`).join(", ")} ligger øverst blandt de ${ZINK_MADVARER.length} madvarer. NNR2023 peger på, at kød, mælk og mejeriprodukter, bælgfrugter, æg og korn er de nordiske zinkkilder.` },
        { question: "Er der zink i madvarer uden kød?", answer: `Ja. Havregryn har ${zinkTal(zink100g(zinkVareMedNavn("Havregryn, tørrede")!))} mg pr. 100 g, rugbrød ${zinkTal(zink100g(zinkVareMedNavn("Rugbrød")!))} mg og gouda ${zinkTal(zink100g(zinkVareMedNavn("Gouda")!))} mg. NNR2023 skriver, at fytinsyre og calcium nedsætter optagelsen af zink, så vegetarer og veganere har et højere behov end kødspisere.` },
        { question: "Kan man få for meget zink?", answer: `NNR2023's øvre sikkerhedsgrænse er ${zinkTal(ZINK_UL_MG, 0)} mg om dagen, og den gælder zink fra kosttilskud. Kilden skriver, at zink ikke er giftigt selv i relativt høje doser, og at overskud i kosten ikke absorberes og opbevares i kroppen.` },
        { question: "Hvem risikerer zinkmangel?", answer: `Mennesker, der spiser få animalske produkter, er i risiko ifølge NNR2023 — især veganere, der ikke får tilskud eller beriget mad. En mere plantebaseret kost med fytinsyre og tanniner øger behovet, fordi de nedsætter optagelsen af zink. Zinkmangel er sjælden i de nordiske og baltiske lande.` },
        { question: "Hvor kommer tallene fra?", answer: `Zinktallet pr. ${ZINK_KILDE.naeringsstof} er fra ${ZINK_KILDE.database}, datasættet ${ZINK_KILDE.dataset}, udgaven ${ZINK_KILDE.udgave}, pr. 100 g, og det er de samme madvarer som på kalorieberegneren og de øvrige «i madvarer»-sider, så tallene altid stemmer overens.` },
      ],
    },
    "kalium-i-madvarer": {
      slug: "kalium-i-madvarer",
      title: "Kalium i madvarer – se kaliumtal pr. 100 g",
      description: `Se kaliumindholdet i ${KALIUM_MADVARER.length} madvarer pr. 100 g — banan, kartoffel, avocado og spinat. Skriv vægten, og få kalium ud af kildens egne tal.`,
      metaTitle: kaliumMetaTitel(),
      metaDescription: kaliumMetaBeskrivelse(),
      keywords: ["kalium i madvarer", "hvor meget kalium er der i en banan", "hvor meget kalium er der i kartofler", "hvor meget kalium skal man have om dagen", "kaliumrige madvarer", "kalium i avocado", "kalium i spinat", "kalium i blodet"],
      ogTitle: kaliumMetaTitel(),
      ogDescription: `Søg i ${KALIUM_MADVARER.length} madvarer, og se kalium pr. 100 g — med andelen af Nordic Nutrition Recommendations 2023's tilstrækkelige indtag på ${kaliumTal(KALIUM_AI_MG)} mg om dagen.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kalium i madvarer",
      schemaDescription: `Se kalium pr. 100 g i ${KALIUM_MADVARER.length} madvarer, med andelen af NNR2023's tilstrækkelige indtag på ${kaliumTal(KALIUM_AI_MG)} mg om dagen for voksne.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget kalium er der i en banan?", answer: `En banan har ${kaliumTal(kalium100g(kaliumVareMedNavn("Banan")!))} mg kalium pr. 100 g, så en mellemstor banan på ca. 120 g giver ${kaliumTal(kaliumIgram(kaliumVareMedNavn("Banan")!, 120))} mg — ${kaliumTal(kaliumAndelAfAnbefaling(kaliumVareMedNavn("Banan")!), 0)} % af dages anbefaling pr. 100 g.` },
        { question: "Hvor meget kalium er der i kartofler?", answer: `En bagt kartoffel har ${kaliumTal(kalium100g(kaliumVareMedNavn("Kartoffel, bagt")!))} mg kalium pr. 100 g, en kogt ${kaliumTal(kalium100g(kaliumVareMedNavn("Kartoffel, kogt")!))} mg og en rå ${kaliumTal(kalium100g(kaliumVareMedNavn("Kartoffel, rå")!))} mg. En portion på 250 g bagt kartoffel giver ${kaliumTal(kaliumIgram(kaliumVareMedNavn("Kartoffel, bagt")!, 250))} mg. NNR2023 nævner kartofler som den første af de vigtigste kaliumkilder.` },
        { question: "Hvor meget kalium er der i avocado?", answer: `Avocado har ${kaliumTal(kalium100g(kaliumVareMedNavn("Avocado")!))} mg kalium pr. 100 g, så en halv avocado på ca. 75 g giver ${kaliumTal(kaliumIgram(kaliumVareMedNavn("Avocado")!, 75))} mg. Det gør avocado til en af de mest kaliumrige frugter i tabellen.` },
        { question: "Hvor meget kalium skal man have om dagen?", answer: `Nordic Nutrition Recommendations 2023 fastsætter et tilstrækkeligt indtag (AI) på ${kaliumTal(KALIUM_AI_MG)} mg om dagen for voksne kvinder og mænd. Det foreløbige gennemsnitsbehov (AR) er ${kaliumTal(KALIUM_AR_MG)} mg. Der er ikke sat nogen øvre sikkerhedsgrænse for kalium fra kosten.` },
        { question: "Hvor er kaliumindholdet højest?", answer: `${kaliumRangliste().slice(0, 3).map((m) => `${m.navn} (${kaliumTal(kalium100g(m))} mg)`).join(", ")} ligger øverst blandt de ${KALIUM_MADVARER.length} madvarer. Tørret frugt topper, fordi vandet er fjernet, men i en almindelig kost er kartofler, grøntsager, frugt og mejeriprodukter de store bidragydere.` },
        { question: "Kan man få for meget kalium?", answer: `NNR2023 sætter ingen øvre sikkerhedsgrænse for kalium fra kosten, fordi raske mennesker udskiller overskuddet gennem nyrerne. Personer med nedsat nyrefunktion kan derimod få for højt kalium i blodet (hyperkaliæmi), og de skal følge lægens råd om indtaget.` },
        { question: "Hvilke madvarer indeholder mest kalium?", answer: `Kalium findes i næsten alle fødevarer. NNR2023 peger på kartofler, frugt, grøntsager, korn og kornprodukter, mælk og mejeriprodukter samt kød. Spinat har ${kaliumTal(kalium100g(kaliumVareMedNavn("Spinat")!))} mg pr. 100 g, havregryn ${kaliumTal(kalium100g(kaliumVareMedNavn("Havregryn, tørrede")!))} mg og letmælk ${kaliumTal(kalium100g(kaliumVareMedNavn("Mælk, letmælk 1,5 %")!))} mg.` },
        { question: "Hvor kommer tallene fra?", answer: `Kaliumtallet pr. ${KALIUM_KILDE.naeringsstof} er fra ${KALIUM_KILDE.database}, datasættet ${KALIUM_KILDE.dataset}, udgaven ${KALIUM_KILDE.udgave}, pr. 100 g, og det er de samme madvarer som på kalorieberegneren og de øvrige «i madvarer»-sider, så tallene altid stemmer overens.` },
      ],
    },
    "vitamin-d": {
      slug: "vitamin-d",
      title: "D-vitamin – hvor meget skal du have om dagen?",
      description: `Svar på et af tidens mest søgte spørgsmål: voksne skal have ${vitaminDTal(VITAMIN_D_RI_UG, 0)} µg D-vitamin om dagen. Se hvilke madvarer der giver mest, og hvor meget portionen dækker.`,
      metaTitle: `D-vitamin: ${vitaminDTal(VITAMIN_D_RI_UG, 0)} µg om dagen for voksne`,
      metaDescription: `Nordic Nutrition Recommendations 2023 anbefaler ${vitaminDTal(VITAMIN_D_RI_UG, 0)} µg D-vitamin dagligt for voksne, ${vitaminDTal(VITAMIN_D_RI_75_PLUS_UG, 0)} µg over 75 år. Se D-vitamin i makrel, laks og æg pr. 100 g.`,
      keywords: ["hvor meget vitamin d skal man have om dagen", "d-vitamin anbefaling", "vitamin d tilskud", "hvor meget d vitamin", "vitamin d i madvarer", "d vitamin mængde", "vitamin d3 anbefaling"],
      ogTitle: `D-vitamin: ${vitaminDTal(VITAMIN_D_RI_UG, 0)} µg om dagen for voksne`,
      ogDescription: `Anbefalingen for voksne er ${vitaminDTal(VITAMIN_D_RI_UG, 0)} µg om dagen. Makrel har ${vitaminDTal(d100g(dRangliste()[0]))} µg pr. 100 g.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "D-vitamin anbefaling og D-vitamin i madvarer",
      schemaDescription: `Se NNR2023's anbefaling på ${vitaminDTal(VITAMIN_D_RI_UG, 0)} µg D-vitamin om dagen for voksne, og D-vitamin pr. 100 g i de madvarer, der rent faktisk indeholder det.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        {
          question: "Hvor meget D-vitamin skal man have om dagen?",
          answer: `Nordic Nutrition Recommendations 2023 anbefaler ${vitaminDTal(VITAMIN_D_RI_UG, 0)} µg om dagen for voksne kvinder og mænd. Gennemsnitsbehovet (AR) er ${vitaminDTal(VITAMIN_D_AR_UG)} µg, og den øvre sikkerhedsgrænse (UL) er ${vitaminDTal(VITAMIN_D_UL_UG, 0)} µg pr. dag.`,
        },
        {
          question: "Skal man have mere D-vitamin om vinteren?",
          answer: `Anbefalingen på ${vitaminDTal(VITAMIN_D_RI_UG, 0)} µg tager højde for noget D-vitamin fra sommerens soleksponering. Har du lidt eller ingen sol — om vinteren, eller fordi du er dækket til eller har mørk hud — anbefaler NNR2023 i stedet ${vitaminDTal(VITAMIN_D_RI_UDEN_SOL_UG, 0)} µg dagligt. Personer over 75 år anbefales ${vitaminDTal(VITAMIN_D_RI_75_PLUS_UG, 0)} µg.`,
        },
        {
          question: `Hvor meget D-vitamin er der i makrel?`,
          answer: `Makrel, atlantic, rå, har ${vitaminDTal(d100g(dVareMedNavn("Makrel, atlantic, rå")!))} µg D-vitamin pr. 100 g. En portion på ${vitaminDTal(125, 0)} g giver ${vitaminDTal(dIgram(dVareMedNavn("Makrel, atlantic, rå")!, 125))} µg — ${vitaminDTal(dAndelAfAnbefaling(dVareMedNavn("Makrel, atlantic, rå")!), 0)} % af voksnes anbefalede dagsindtag.`,
        },
        {
          question: "Hvor meget D-vitamin er der i laks?",
          answer: `Opdrættet atlantisk laks har ${vitaminDTal(d100g(dVareMedNavn("Laks, atlantic, opdrættet, rå")!))} µg pr. 100 g rå og ${vitaminDTal(d100g(dVareMedNavn("Laks, atlantic, opdrættet, kogt")!))} µg kogt. En normal fiskefilet på ${vitaminDTal(125, 0)} g rå giver ${vitaminDTal(dIgram(dVareMedNavn("Laks, atlantic, opdrættet, rå")!, 125))} µg.`,
        },
        {
          question: "Er der D-vitamin i æg og mælk?",
          answer: `Et helt råt æg har ${vitaminDTal(d100g(dVareMedNavn("Æg, helt, råt")!))} µg pr. 100 g, og det sidder næsten alt sammen i æggeblommen (${vitaminDTal(d100g(dVareMedNavn("Æggeblomme")!))} µg). Dansk mælk er beriget med D-vitamin: sødmælk har ${vitaminDTal(d100g(dVareMedNavn("Mælk, sødmælk, m. tilsat D-vitamin")!))} µg pr. 100 g. Smør og yoghurt bidrader næsten intet.`,
        },
        {
          question: "Hvad er den øvre sikkerhedsgrænse for D-vitamin?",
          answer: `NNR2023 sætter den øvre sikkerhedsgrænse (UL) ved ${vitaminDTal(VITAMIN_D_UL_UG, 0)} µg dagligt for voksne. Meget høje indtager kan give for meget kalcium i blodet. Tal med din læge, før du tager støre daglige doser end anbefalingen.`,
        },
        {
          question: "Hvad giver mest D-vitamin pr. 100 g?",
          answer: `${dRangliste().slice(0, 3).map((v) => `${v.navn} (${vitaminDTal(d100g(v))} µg)`).join(", ")} ligger øverst. Torskeleverolie er en særklasse med ${vitaminDTal(d100g(dVareMedNavn("Torskeleverolie")!))} µg pr. 100 g — men den spises i teskeer, ikke i portioner på 100 g.`,
        },
        {
          question: "Hvor kommer tallene fra?",
          answer: `D-vitamintallet pr. 100 g er fra ${VITAMIN_D_KILDE.database}, datasættet ${VITAMIN_D_KILDE.dataset}, udgaven ${VITAMIN_D_KILDE.udgave}, næringsstof ${VITAMIN_D_KILDE.naeringsstof}, med ${VITAMIN_D_VARER.length} madvarer. Anbefalingerne er NNR2023's egne. Alle tal på siden er regnet af de samme kildetal.`,
        },
      ],
    },
    "jod-i-madvarer": {
      slug: "jod-i-madvarer",
      title: "Jod i madvarer – hvor meget er der i mælk, fisk og æg?",
      description: `Voksne skal have ${jodTal(JOD_AI_UG, 0)} µg jod om dagen. Se jod pr. 100 g i torsk, mælk, æg, ost og joderet salt, og hvor meget portionen dækker.`,
      metaTitle: `Jod i madvarer: ${jodTal(JOD_AI_UG, 0)} µg om dagen for voksne`,
      metaDescription: `Torsk har ${jodTal(jod100gVare(jodVareMedNavn("Torsk, atlantic, rå")!))} µg jod pr. 100 g, letmælk ${jodTal(jod100gVare(jodVareMedNavn("Mælk, letmælk")!))} µg. Se jodindholdet i ${JODVARER.length} madvarer.`,
      keywords: ["hvor meget jod skal man have om dagen", "jod i madvarer", "hvor meget jod er der i mælk", "jod anbefaling", "jod tilskud", "hvor meget jod er der i fisk", "joderet salt"],
      ogTitle: `Jod i madvarer: ${jodTal(JOD_AI_UG, 0)} µg om dagen for voksne`,
      ogDescription: `Anbefalingen for voksne er ${jodTal(JOD_AI_UG, 0)} µg jod om dagen. Torsk har ${jodTal(jod100gVare(jodVareMedNavn("Torsk, atlantic, rå")!))} µg pr. 100 g.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Jod i madvarer og NNR2023's jodanbefaling",
      schemaDescription: `Se anbefalingen på ${jodTal(JOD_AI_UG, 0)} µg jod om dagen for voksne, og jod pr. 100 g i torsk, mælk, æg, ost, skaldyr og joderet salt.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        {
          question: "Hvor meget jod skal man have om dagen?",
          answer: `Nordic Nutrition Recommendations 2023 anbefaler ${jodTal(JOD_AI_UG, 0)} µg jod om dagen for voksne kvinder og mænd. Gennemsnitsbehovet (AR) er ${jodTal(JOD_AR_UG, 0)} µg, og den øvre sikkerhedsgrænse (UL) er ${jodTal(JOD_UL_UG, 0)} µg pr. dag. NNR2023 sætter ikke en særskilt anbefaling for gravide og ammende; WHO anbefaler ${jodTal(250, 0)} µg om dagen i graviditet og amning.`,
        },
        {
          question: "Hvor meget jod er der i mælk?",
          answer: `I USA's fødevaredatabase har letmælk ${jodTal(jod100gVare(jodVareMedNavn("Mælk, letmælk")!))} µg jod pr. 100 g, sødmælk ${jodTal(jod100gVare(jodVareMedNavn("Mælk, sødmælk")!))} µg og minimælk ${jodTal(jod100gVare(jodVareMedNavn("Minimælk")!))} µg. Et glas på ${jodTal(250, 0)} g letmælk giver altså ${jodTal(jodIgram(jodVareMedNavn("Mælk, letmælk")!, 250))} µg. Danske malkeprodukter ligger lavere, så brug tallene som overslag.`,
        },
        {
          question: "Hvor meget jod er der i fisk?",
          answer: `Torsk, atlantic, rå, har ${jodTal(jod100gVare(jodVareMedNavn("Torsk, atlantic, rå")!))} µg pr. 100 g. En portion på ${jodTal(150, 0)} g giver ${jodTal(jodIgram(jodVareMedNavn("Torsk, atlantic, rå")!, 150))} µg — ${jodTal(jodAndelAfAnbefaling(jodVareMedNavn("Torsk, atlantic, rå")!, 150), 0)} % af voksnes anbefalede dagsindtag. Opdrættet laks er langt lavere, ${jodTal(jod100gVare(jodVareMedNavn("Laks, atlantic, opdrættet, rå")!))} µg, mens vild sockeye-laks har ${jodTal(jod100gVare(jodVareMedNavn("Laks, sockeye, vild, rå")!))} µg.`,
        },
        {
          question: "Hvor meget jod er der i æg?",
          answer: `Et helt amerikansk æg har ${jodTal(jod100gVare(jodVareMedNavn("Æg, helt")!))} µg pr. 100 g, så to æg på ${jodTal(60, 0)} g giver ${jodTal(jodIgram(jodVareMedNavn("Æg, helt")!, 60))} µg. Æggeblommen har ${jodTal(jod100gVare(jodVareMedNavn("Æggeblomme")!))} µg pr. 100 g — jod sidder i årerne, ikke i æggehvideo.`,
        },
        {
          question: "Er der jod i ost og yoghurt?",
          answer: `Ja, men mindre end i mælk, fordi jod holder sig i den vandige del. Feta har ${jodTal(jod100gVare(jodVareMedNavn("Feta, helmælk")!))} µg pr. 100 g, hytteost ${jodTal(jod100gVare(jodVareMedNavn("Hytteost")!))} µg og græsk yoghurt ${jodTal(jod100gVare(jodVareMedNavn("Yoghurt, græsk, naturlig")!))} µg. En portion græsk yoghurt på ${jodTal(200, 0)} g giver ${jodTal(jodIgram(jodVareMedNavn("Yoghurt, græsk, naturlig")!, 200))} µg.`,
        },
        {
          question: "Hvor meget jod er der i joderet salt?",
          answer: `Joderet salt har ${jodTal(jod100gVare(jodVareMedNavn("Joderet salt")!))} µg pr. 100 g, så en teskefuld på ${jodTal(6, 0)} g giver ${jodTal(jodIgram(jodVareMedNavn("Joderet salt")!, 6))} µg — mere end dobbelt så meget som anbefalingen. Tag derfor ikke jodtilskud, hvis du spiser rigeligt med joderet salt.`,
        },
        {
          question: "Kan man få for meget jod?",
          answer: `Ja. NNR2023 sætter den øvre sikkerhedsgrænse (UL) ved ${jodTal(JOD_UL_UG, 0)} µg dagligt for voksne. De fleste kommer aldrig i nærheden fra mad alene, men tang er så jodrig, at færre gram nærmer sig grænsen, og meget store daglige doser i tilskud kan give problemer med skjoldbruskkirtlen. Spørg din læge, hvis du kombinerer tilskud med tang og joderet salt.`,
        },
        {
          question: "Hvad giver mest jod pr. 100 g?",
          answer: `${jodRangliste().slice(0, 3).map((v) => `${v.navn} (${jodTal(jod100gVare(v))} µg)`).join(", ")} ligger øverst. Joderet salt er den mest koncentrerede kilde, men portionen er en teskefuld; af almindelige madvarer er torsk bedst — det tager ${jodTal(jodGramForAnbefaling(jodVareMedNavn("Torsk, atlantic, rå")!), 0)} g for at nå ${jodTal(JOD_AI_UG, 0)} µg.`,
        },
        {
          question: "Hvor kommer tallene fra?",
          answer: `Jodtallet pr. 100 g er fra ${JOD_KILDE.database}, datasættet ${JOD_KILDE.dataset}, udgaven ${JOD_KILDE.udgave}, næringsstof ${JOD_KILDE.naeringsstof}, med ${JODVARER.length} madvarer. Tallene er amerikanske målinger og ligger i mælk og æg højere end danske. Anbefalingerne er Nordic Nutrition Recommendations 2023's egne.`,
        },
      ],
    },
    "kolesterol-i-madvarer": {
      slug: "kolesterol-i-madvarer",
      title: "Kolesterol i madvarer – hvor meget er der i æg, ost og kød?",
      description: `Et helt æg indeholder ${kolesterolTal(AEG_MG)} mg cholesterol. Se cholesterol pr. 100 g i æg, ost, smør, kylling, rejer og fisk — og hvor meget en portion svarer til.`,
      metaTitle: `Kolesterol i madvarer: ${kolesterolTal(AEG_MG)} mg i ét æg`,
      metaDescription: `Ét helt æg har ${kolesterolTal(AEG_MG)} mg cholesterol. Ost ${kolesterolTal(kolesterol100gForNavn("Cheddar"))} mg, smør ${kolesterolTal(kolesterol100gForNavn("Smør, saltet"))} mg pr. 100 g. Se cholesterol i ${KOLESTEROLVARER.length} madvarer.`,
      keywords: ["hvor meget cholesterol er der i et æg", "kolesterol i madvarer", "hvor meget cholesterol må man spise", "kolesterolindhold", "hvor meget cholesterol er der i ost", "cholesterol i smør", "mættet fedt"],
      ogTitle: `Kolesterol i madvarer: ${kolesterolTal(AEG_MG)} mg i ét æg`,
      ogDescription: `Der findes ingen dansk anbefaling for cholesterol i mad. Ét helt æg har ${kolesterolTal(AEG_MG)} mg. Se tallene i ${KOLESTEROLVARER.length} madvarer.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kolesterolindhold i madvarer",
      schemaDescription: `Se cholesterol pr. 100 g i æg, ost, smør, kød, fisk og skaldyr, og omregn en portion til antal æg.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        {
          question: "Hvor meget cholesterol må man spise?",
          answer: `Der findes ingen dansk anbefaling for, hvor meget cholesterol man må spise fra mad. ${KOLESTEROL_ANBEFALING_KILDE} Det, der anbefales at begrænse, er mættet fedt til højst ${KOLESTEROL_KILDE.maettetFedtLoftProcent} % af energien — det er derfor, denne side ikke viser en «andel af anbefalingen».`,
        },
        {
          question: "Hvor meget cholesterol er der i et æg?",
          answer: `Et helt råt æg har ${kolesterolTal(kolesterol100gForNavn("Æg, helt, rå"))} mg cholesterol pr. 100 g, så ét æg på ${kolesterolTal(60, 0)} g giver ${kolesterolTal(AEG_MG)} mg. Æggeblommen alene har ${kolesterolTal(kolesterol100gForNavn("Æggeblomme, rå"))} mg pr. 100 g — næsten alle cholesterolet sidder i blommen, fordi æggevidet er vand og fedt.`,
        },
        {
          question: "Hvor meget cholesterol er der i ost, smør og mælk?",
          answer: `Cheddar har ${kolesterolTal(kolesterol100gForNavn("Cheddar"))} mg pr. 100 g, flødeost ${kolesterolTal(kolesterol100gForNavn("Flødeost"))} mg og smør ${kolesterolTal(kolesterol100gForNavn("Smør, saltet"))} mg. Mælk ligger langt lavere: letmælk ${kolesterolTal(kolesterol100gForNavn("Mælk, letmælk"))} mg og skummet mælk ${kolesterolTal(kolesterol100gForNavn("Mælk, skummet"))} mg pr. 100 g, fordi cholesterol sidder i fløden.`,
        },
        {
          question: "Er der cholesterol i plantemad?",
          answer: `Nej. Cholesterol dannes i dyr og findes derfor ikke i planter. Kilden har målt havregryn, rugbrød, gulerødder og olivenolie til 0 mg pr. 100 g, og det er alle vegetabilske madvarer. En vegetar spiser altså intet cholesterol direkte fra maden.`,
        },
        {
          question: "Hvad skal man så overhøje i stedet?",
          answer: `Det danske kostråd går på mættet fedt: højst ${KOLESTEROL_KILDE.maettetFedtLoftProcent} % af energien, ifølge Sundhedsstyrelsens kost.dk. Mættet fedt kommer især fra fedt kød, smør, ost og fløde, så det er dér det normalt er noget at skære ned — ikke nødvendigvis i æg, fisk eller vegetabilsk mad.`,
        },
        {
          question: "Hvor kommer tallene fra?",
          answer: `Kolesteroltallet pr. 100 g er fra ${KOLESTEROL_KILDE.database}, datasættet ${KOLESTEROL_KILDE.dataset}, udgaven ${KOLESTEROL_KILDE.udgave}, næringsstof ${KOLESTEROL_KILDE.naeringsstof}, med ${KOLESTEROLVARER.length} madvarer. Tallene er amerikanske målinger.`,
        },
      ],
    },
    "vitamin-c": {
      slug: "vitamin-c",
      title: "C-vitamin – hvor meget skal du have om dagen?",
      description: `Svar på et af de mest søgte spørgsmål: kvinder skal have ${vitaminCTal(VITAMIN_C_RI_KVINDE_MG, 0)} mg C-vitamin om dagen og mænd ${vitaminCTal(VITAMIN_C_RI_MAND_MG, 0)} mg. Se hvilke madvarer der giver mest, og hvor meget portionen dækker.`,
      metaTitle: `C-vitamin: ${vitaminCTal(VITAMIN_C_RI_KVINDE_MG, 0)} mg for kvinder, ${vitaminCTal(VITAMIN_C_RI_MAND_MG, 0)} mg for mænd`,
      metaDescription: `Nordic Nutrition Recommendations 2023 anbefaler ${vitaminCTal(VITAMIN_C_RI_KVINDE_MG, 0)} mg C-vitamin dagligt for kvinder, ${vitaminCTal(VITAMIN_C_RI_MAND_MG, 0)} mg for mænd. Se indholdet i peberfrugt, solbær og kiwi pr. 100 g.`,
      keywords: ["hvor meget vitamin c skal man have om dagen", "c-vitamin anbefaling", "c vitamin tilskud", "hvor meget c vitamin", "vitamin c i madvarer", "c-vitamin indhold", "vitamin c kilder"],
      ogTitle: `C-vitamin: ${vitaminCTal(VITAMIN_C_RI_KVINDE_MG, 0)} mg for kvinder, ${vitaminCTal(VITAMIN_C_RI_MAND_MG, 0)} mg for mænd`,
      ogDescription: `Anbefalingen for voksne er ${vitaminCTal(VITAMIN_C_RI_KVINDE_MG, 0)}-${vitaminCTal(VITAMIN_C_RI_MAND_MG, 0)} mg om dagen. Peberfrugt har ${vitaminCTal(c100g(cVareMedNavn("Peberfrugt, rød, rå")!))} mg pr. 100 g.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "C-vitamin anbefaling og C-vitamin i madvarer",
      schemaDescription: `Se NNR2023's anbefaling på ${vitaminCTal(VITAMIN_C_RI_KVINDE_MG, 0)}-${vitaminCTal(VITAMIN_C_RI_MAND_MG, 0)} mg C-vitamin om dagen for voksne, og C-vitamin pr. 100 g i de madvarer, der rent faktisk indeholder det.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        {
          question: "Hvor meget C-vitamin skal man have om dagen?",
          answer: `Nordic Nutrition Recommendations 2023 anbefaler ${vitaminCTal(VITAMIN_C_RI_KVINDE_MG, 0)} mg om dagen for voksne kvinder og ${vitaminCTal(VITAMIN_C_RI_MAND_MG, 0)} mg for voksne mænd. Gennemsnitsbehovet (AR) er ${vitaminCTal(VITAMIN_C_AR_KVINDE_MG, 0)} mg for kvinder og ${vitaminCTal(VITAMIN_C_AR_MAND_MG, 0)} mg for mænd. Rygere skal have ca. ${vitaminCTal(VITAMIN_C_RYGENDE_EKSTRA_MG, 0)} mg mere dagen fra kosten.`,
        },
        {
          question: "Hvor meget C-vitamin er der i peberfrugt?",
          answer: `Rød peberfrugt har ${vitaminCTal(c100g(cVareMedNavn("Peberfrugt, rød, rå")!))} mg C-vitamin pr. 100 g. En portion på ${vitaminCTal(cVareMedNavn("Peberfrugt, rød, rå")!.portionGram, 0)} g giver ${vitaminCTal(cIgram(cVareMedNavn("Peberfrugt, rød, rå")!, 80))} mg — ${vitaminCTal(cAndelAfAnbefaling(cVareMedNavn("Peberfrugt, rød, rå")!), 0)} % af kvinders anbefalede dagsindtag.`,
        },
        {
          question: "Hvor meget C-vitamin er der i appelsin?",
          answer: `En appelsin har ${vitaminCTal(c100g(cVareMedNavn("Appelsin, rå")!))} mg pr. 100 g, så en almindelig appelsin på ${vitaminCTal(130, 0)} g giver ${vitaminCTal(cIgram(cVareMedNavn("Appelsin, rå")!, 130))} mg — ${vitaminCTal(cAndelAfAnbefaling(cVareMedNavn("Appelsin, rå")!, 130), 0)} % af kvinders anbefaling.`,
        },
        {
          question: "Er kartofler en god kilde til C-vitamin?",
          answer: `Ja, på grund af mængden. Kartoffel har ${vitaminCTal(c100g(cVareMedNavn("Kartoffel, rå")!))} mg pr. 100 g rå, og 200 g giver ${vitaminCTal(cIgram(cVareMedNavn("Kartoffel, rå")!, 200))} mg. Koges de, falder indholdet til ${vitaminCTal(KARTOFFEL_KOGT_C_MG_100G)} mg pr. 100 g, fordi C-vitamin er opløseligt i vand.`,
        },
        {
          question: "Kan man få for meget C-vitamin?",
          answer: `NNR2023 sætter ingen øvre sikkerhedsgrænse (UL) for C-vitamin, fordi der ikke findes et mål for skadelig effekt. Meget høje indtager fra tilskud kan give diaré og maveforstyrrelser, og C-vitamin er opløseligt i vand, så overskuddet skilles typisk ud med urinen.`,
        },
        {
          question: "Skal rygere have mere C-vitamin?",
          answer: `Ja. NNR2023 skriver, at rygning øger omsætningen, og at rygere skal have ca. ${vitaminCTal(VITAMIN_C_RYGENDE_EKSTRA_MG, 0)} mg mere om dagen fra kosten. Det svarer til fx ${vitaminCTal((VITAMIN_C_RYGENDE_EKSTRA_MG / c100g(cVareMedNavn("Jordbær, rå")!)) * 100, 0)} g jordbær eller ${vitaminCTal((VITAMIN_C_RYGENDE_EKSTRA_MG / c100g(cVareMedNavn("Kiwi, grøn, rå")!)) * 100, 0)} g kiwi.`,
        },
        {
          question: "Hvad giver mest C-vitamin pr. 100 g?",
          answer: `${cRangliste().slice(0, 3).map((v) => `${v.navn} (${vitaminCTal(c100g(v))} mg)`).join(", ")} ligger øverst. Solbær og persille topper listen, men spises i små mængder — på almindelige danske portioner er det rød peberfrugt, grønkål og kartofler, der løfter den daglige mængde.`,
        },
        {
          question: "Hvor kommer tallene fra?",
          answer: `C-vitamintallet pr. 100 g er fra ${VITAMIN_C_KILDE.database}, datasættet ${VITAMIN_C_KILDE.dataset}, udgaven ${VITAMIN_C_KILDE.udgave}, næringsstof ${VITAMIN_C_KILDE.naeringsstof}, med ${VITAMIN_C_VARER.length} madvarer. Anbefalingerne er NNR2023's egne. Alle tal på siden er regnet af de samme kildetal, andelstabellen fra kvinders anbefaling på ${vitaminCTal(VITAMIN_C_ANBEFALING_MG, 0)} mg.`,
        },
      ],
    },
    "vitamin-b12": {
      slug: "vitamin-b12",
      title: "B12-vitamin – hvor meget skal du have om dagen?",
      description: `Svar på et meget søgte spørgsmål: voksne skal have ${b12Tal(VITAMIN_B12_AI_UG, 0)} µg B12-vitamin om dagen. Se hvilke madvarer der giver mest, og hvor meget portionen dækker.`,
      metaTitle: `B12-vitamin: ${b12Tal(VITAMIN_B12_AI_UG, 0)} µg om dagen for voksne`,
      metaDescription: `Nordic Nutrition Recommendations 2023 anbefaler ${b12Tal(VITAMIN_B12_AI_UG, 0)} µg B12 dagligt for voksne. Se B12 i okselever, sild, makrel og æg pr. 100 g.`,
      keywords: ["hvor meget b12 skal man have om dagen", "b12 vitamin anbefaling", "vitamin b12 tilskud", "hvor meget b12", "b12 i madvarer", "b12 mangel", "b12 indhold"],
      ogTitle: `B12-vitamin: ${b12Tal(VITAMIN_B12_AI_UG, 0)} µg om dagen for voksne`,
      ogDescription: `Anbefalingen for voksne er ${b12Tal(VITAMIN_B12_AI_UG, 0)} µg om dagen. Okselever har ${b12Tal(b100g(bRangliste()[0]))} µg pr. 100 g.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "B12-vitamin anbefaling og B12 i madvarer",
      schemaDescription: `Se NNR2023's anbefaling på ${b12Tal(VITAMIN_B12_AI_UG, 0)} µg B12 om dagen for voksne, og B12 pr. 100 g i de madvarer, der rent faktisk indeholder det.`,
      schemaCategory: "HealthApplication",
      faqItems: [
        {
          question: "Hvor meget B12 skal man have om dagen?",
          answer: `Nordic Nutrition Recommendations 2023 sætter et anbefalet indtagelse (AI) på ${b12Tal(VITAMIN_B12_AI_UG, 0)} µg om dagen for voksne kvinder og mænd — afledt af det AI, EFSA (2015c) har fastsat. Det provisoriske gennemsnitsbehov (AR) er ${b12Tal(VITAMIN_B12_AR_UG)} µg pr. dag.`,
        },
        {
          question: "Er der en øvre sikkerhedsgrænse for B12?",
          answer: `Nej. NNR2023 fandt hverken en kvalificeret biomarkør for skadelig effekt eller en kvalificeret skadevirkning ved høje indtager, og kilden sætter derfor ingen øvre sikkerhedsgrænse (UL) for B12.`,
        },
        {
          question: "Hvor meget B12 er der i æg?",
          answer: `Et helt råt æg har ${b12Tal(b100g(bVareMedNavn("Æg, helt, råt")!))} µg pr. 100 g. Et æg på ${b12Tal(bVareMedNavn("Æg, helt, råt")!.portionGram, 0)} g giver ${b12Tal(bIgram(bVareMedNavn("Æg, helt, råt")!, bVareMedNavn("Æg, helt, råt")!.portionGram))} µg — ${b12Tal(bAndelAfAnbefaling(bVareMedNavn("Æg, helt, råt")!), 0)} % af voksnes anbefalede dagsindtag. Indholdet sidder næsten alt sammen i æggeblommen.`,
        },
        {
          question: "Hvor meget B12 er der i kylling?",
          answer: `Kyllingekød har ${b12Tal(b100g(bVareMedNavn("Kylling, kød, rå")!))} µg pr. 100 g, så en portion på ${b12Tal(bVareMedNavn("Kylling, kød, rå")!.portionGram, 0)} g giver ${b12Tal(bIgram(bVareMedNavn("Kylling, kød, rå")!, bVareMedNavn("Kylling, kød, rå")!.portionGram))} µg. Kalkun har ${b12Tal(b100g(bVareMedNavn("Kalkun, hel, rå")!))} µg pr. 100 g og hakket oksekød ${b12Tal(b100g(bVareMedNavn("Hakket oksekød, 85/15, rå")!))} µg.`,
        },
        {
          question: "Hvad giver mest B12 pr. 100 g?",
          answer: `${bRangliste().slice(0, 3).map((v) => `${v.navn} (${b12Tal(b100g(v))} µg)`).join(", ")} ligger øverst. Okselever er en særklasse, der spises i små mængder — på almindelige danske portioner er det fed fisk, muslinger og sardiner, der løfter den daglige mængde.`,
        },
        {
          question: "Får vegetarianere og veganere nok B12?",
          answer: `B12 findes naturligt kun i animalske fødevarer: havregryn, rugbrød og de øvrige plantefødevarer på tabellen har ${b12Tal(0, 0)} µg pr. 100 g. NNR2023 peger på, at mennesker med langvarig indskrænkning af animalske fødevarer er i risiko for at få for lidt B12, medmindre de spiser berigede fødevarer eller tilskud.`,
        },
        {
          question: "Hvorfor kan ældre få for lidt B12?",
          answer: `NNR2023 skriver, at manglende optagelse af det B12, der er bundet i kosten, som følge af tarmkatarr (atrophisk gastritis), er en hyppig årsag til, at ældre får en faldende B12-status. Symptomer på mangel er bl.a. blodmangel og neurologiske gener.`,
        },
        {
          question: "Hvor kommer tallene fra?",
          answer: `B12-tallet pr. 100 g er fra ${VITAMIN_B12_KILDE.database}, datasættet ${VITAMIN_B12_KILDE.dataset}, udgaven ${VITAMIN_B12_KILDE.udgave}, næringsstof ${VITAMIN_B12_KILDE.naeringsstof}, med ${VITAMIN_B12_VARER.length} madvarer. Anbefalingerne er NNR2023's egne (AI ${b12Tal(VITAMIN_B12_AI_UG, 0)} µg, provisorisk AR ${b12Tal(VITAMIN_B12_AR_UG)} µg). Alle tal på siden er regnet af de samme kildetal.`,
        },
      ],
    },
    "rygestop": {
      slug: "rygestop",
      title: "Rygestop-besparelse - hvad sparer du på at holde op?",
      description: "Beregn hvor mange kroner du sparer ved at holde op med at ryge. Se besparelsen pr. dag, måned, år og over fem år.",
      metaTitle: "Rygestop beregner - Se hvad du sparer på at holde op",
      metaDescription: "Gratis rygestop beregner. Indtast cigaretter pr. dag og pakkepris, og se din besparelse pr. dag, måned, år og over 5 år.",
      keywords: ["rygestop beregner", "hvad sparer jeg på at holde op med at ryge", "cigaretter pris om året", "rygebesparelse", "holde op med at ryge penge"],
      ogTitle: "Rygestop-besparelse - Hvad sparer du på at holde op?",
      ogDescription: "Beregn hvor mange kroner du sparer ved at holde op med at ryge.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Rygestop-besparelse beregner",
      schemaDescription: "Beregn økonomisk besparelse ved rygestop ud fra cigaretforbrug og pakkepris.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvad koster det at ryge om året?", answer: "Det afhænger af forbrug og pris. Ryger du 15 cigaretter om dagen til en pakkepris på 60 kr for 20 stk, koster det cirka 16.400 kr om året — over fem år mere end 80.000 kr. Beregneren viser dit eget tal." },
        { question: "Hvordan beregnes besparelsen?", answer: "Beregneren finder prisen pr. cigaret (pakkepris divideret med antal cigarette i pakken) og ganger op med dit daglige forbrug. Årsbesparelsen er daglig besparelse × 365 dage, og månedsbesparelsen er årsbesparelsen divideret med 12." },
        { question: "Er cigaretpakker blevet dyrere?", answer: "Ja, tobaksafgifterne er forhøjet flere gange i de seneste år, og regeringens tobaksaftale betyder yderligere stigninger frem mod 2028. Din besparelse ved at holde op bliver derfor typisk større hvert år." },
        { question: "Hvor kan jeg få hjælp til at holde op?", answer: "Tal med din egen læge eller se sundhed.dk for gratis rygestop-forløb. Mange kommuner tilbyder gratis rygestop-kurser, og nogle arbejdspladser har egne tilbud." },
      ],
    },
    "alkoholenheder": {
      slug: "alkoholenheder",
      title: "Alkoholenheder - Beregn genstande og gram alkohol",
      description: "Beregn antal alkoholenheder (genstande) ud fra mængde og alkoholprocent. Se gram ren alkohol og få overblik over dit alkoholindtag.",
      metaTitle: "Genstandsberegner: beregn genstande og alkoholenheder",
      metaDescription: "Indtast mængde og alkoholprocent, og se hvor mange genstande og gram ren alkohol det svarer til. Med typiske størrelser for øl, vin, cider og shots.",
      keywords: ["alkoholenheder", "genstande beregner", "beregn genstande", "alkohol genstande", "hvor mange genstande", "alkohol udregning"],
      ogTitle: "Genstandsberegner: beregn genstande og alkoholenheder",
      ogDescription: "Beregn antal genstande ud fra mængde og alkoholprocent.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Alkoholenheder beregner",
      schemaDescription: "Beregn antal alkoholenheder (genstande) ud fra drikkevaremængde og alkoholprocent.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvad er en alkoholenhed (genstand)?", answer: "En dansk genstand indeholder 12 g ren alkohol (Sundhedsstyrelsen). Det svarer til cirka én almindelig øl (33 cl, 4,6 %), ét glas vin (12 cl, 12 %) eller én shot (4 cl, 40 %)." },
        { question: "Hvor mange genstande må man drikke?", answer: "Sundhedsstyrelsen anbefaler maksimalt 10 genstande om ugen og højst 4 genstande på samme dag. Anbefalingen er den samme for mænd og kvinder. Gravide og ammende bør helt undgå alkohol." },
        { question: "Hvordan beregnes antal genstande?", answer: "Antal genstande beregnes som: (mængde i cl × 10 × alkoholprocent / 100 × 0,789) / 12. 0,789 er massefylden for ren alkohol (g/ml), og 12 er gram alkohol pr. genstand." },
        { question: "Hvor mange kalorier er der i alkohol?", answer: "Ren alkohol indeholder cirka 7 kalorier pr. gram. En almindelig øl (33 cl, 4,6 %) indeholder omkring 120-150 kalorier, og et glas vin (12 cl, 12 %) omkring 80-100 kalorier. Brug vores kalorieberegner for et præcist tal." },
      ],
    },
    "motion-kalorier": {
      slug: "motion-kalorier",
      title: "Kalorieforbrænding ved motion",
      description: "Beregn hvor mange kalorier du forbrænder ved løb, cykling, svømning og andre aktiviteter ud fra vægt og varighed.",
      metaTitle: "Kalorieforbrænding ved motion - Beregn forbrændte kalorier",
      metaDescription: "Gratis beregner til kalorieforbrænding ved motion. Se hvor mange kalorier du brænder ved løb, cykling, svømning m.m. ud fra vægt, aktivitet og tid. MET-baseret.",
      keywords: ["kalorieforbrænding motion", "forbrændte kalorier løb", "kalorier cykling", "kalorieforbrug træning", "met kalorier"],
      ogTitle: "Kalorieforbrænding ved motion",
      ogDescription: "Beregn hvor mange kalorier du forbrænder ved forskellige aktiviteter.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kalorieforbrænding ved motion",
      schemaDescription: "Beregn forbrændte kalorier ved motion ud fra aktivitet, vægt og varighed med MET-værdier.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor mange kalorier forbrænder man ved løb?", answer: "Løb har en høj MET-værdi (ca. 9,8). En person på 75 kg brænder omkring 370 kalorier på 30 minutters løb. Forbruget stiger med vægt, tempo og varighed." },
        { question: "Hvordan beregnes kalorieforbrændingen?", answer: "Beregneren bruger formlen kalorier = MET × vægt i kg × timer. MET (metabolic equivalent of task) angiver, hvor energikrævende en aktivitet er sammenlignet med hvile." },
        { question: "Hvor præcise er tallene?", answer: "Det er estimater. Din reelle forbrænding afhænger af intensitet, kondition og stofskifte, men MET-baserede tal giver et godt overblik til at sammenligne aktiviteter." },
      ],
    },
    "1rm": {
      slug: "1rm",
      title: "1RM beregner - anslå din maksimale styrke",
      description: "Estimer dit one-rep max (1RM) ud fra en vægt og antal gentagelser. Se også træningsvægte ved forskellige procenter.",
      metaTitle: "1RM beregner - Beregn dit one-rep max",
      metaDescription: "Gratis 1RM beregner. Estimer dit maksimale løft (one-rep max) ud fra vægt og gentagelser med Epley- og Brzycki-formlerne. Se træningsvægte i procent af 1RM.",
      keywords: ["1rm beregner", "one rep max", "maksimal styrke", "styrketræning vægt", "epley brzycki"],
      ogTitle: "1RM beregner - Anslå din maksimale styrke",
      ogDescription: "Estimer dit one-rep max ud fra en vægt og antal gentagelser.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "1RM beregner",
      schemaDescription: "Estimer one-rep max (1RM) ud fra vægt og gentagelser med Epley- og Brzycki-formlerne.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvad er 1RM?", answer: "1RM (one-rep max) er den tungeste vægt, du kan løfte én gang med korrekt teknik. Det bruges i styrketræning til at fastsætte træningsvægte som en procent af dit maksimum." },
        { question: "Hvordan beregnes 1RM?", answer: "Beregneren estimerer dit 1RM ud fra en vægt og det antal gentagelser, du kan tage, som gennemsnit af Epley-formlen (vægt × (1 + reps/30)) og Brzycki-formlen (vægt × 36/(37 − reps))." },
        { question: "Hvor præcist er estimatet?", answer: "Estimatet er mest præcist ved op til cirka 10 gentagelser. Ved mange gentagelser bliver det mindre nøjagtigt, fordi udholdenhed og teknik spiller en større rolle." },
      ],
    },
    "ohm": {
      slug: "ohm",
      title: "Ohms lov beregner - spænding, strøm, modstand og effekt",
      description: "Beregn spænding, strøm, modstand eller effekt med Ohms lov. Indtast to værdier og få resten.",
      metaTitle: "Ohms lov beregner - Spænding, strøm, modstand, effekt",
      metaDescription: "Gratis Ohms lov beregner. Beregn spænding (V), strøm (A), modstand (Ω) og effekt (W). Indtast to værdier og få de øvrige. V = I × R, P = V × I.",
      keywords: ["ohms lov beregner", "beregn spænding", "beregn strøm", "beregn modstand", "watt beregner", "effekt beregner"],
      ogTitle: "Ohms lov beregner - Spænding, strøm, modstand og effekt",
      ogDescription: "Beregn spænding, strøm, modstand eller effekt med Ohms lov.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Ohms lov beregner",
      schemaDescription: "Beregn spænding, strøm, modstand og effekt med Ohms lov.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvad er Ohms lov?", answer: "Ohms lov siger, at spænding = strøm × modstand (V = I × R). Kender du to af de tre størrelser, kan du beregne den tredje." },
        { question: "Hvordan beregner jeg effekt (watt)?", answer: "Effekt beregnes som P = V × I, altså spænding gange strøm. Den kan også skrives P = I² × R eller P = V² / R. Beregneren viser effekten automatisk." },
        { question: "Hvilke enheder bruges?", answer: "Spænding måles i volt (V), strøm i ampere (A), modstand i ohm (Ω) og effekt i watt (W)." },
      ],
    },
    "loenstigning": {
      slug: "loenstigning",
      title: "Lønstigning i procent - beregn din lønforhøjelse",
      description: "Beregn den procentvise ændring mellem din gamle og nye løn. Se stigningen i både procent og kroner.",
      metaTitle: "Lønstigning i procent - Beregn din lønforhøjelse",
      metaDescription: "Gratis beregner til lønstigning. Indtast gammel og ny løn og se stigningen i procent og kroner. Perfekt til lønforhandling. Virker med time-, måneds- og årsløn.",
      keywords: ["lønstigning procent", "beregn lønstigning", "lønforhøjelse procent", "procentvis lønstigning", "lønforhandling"],
      ogTitle: "Lønstigning i procent - Beregn din lønforhøjelse",
      ogDescription: "Beregn den procentvise ændring mellem din gamle og nye løn.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Lønstigning beregner",
      schemaDescription: "Beregn den procentvise ændring mellem to lønninger.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvordan beregner jeg en lønstigning i procent?", answer: "Træk den gamle løn fra den nye, og del med den gamle løn: (ny − gammel) / gammel × 100. Går lønnen fra 30.000 til 33.000 kr, er det en stigning på 10 %." },
        { question: "Kan jeg bruge den til timeløn?", answer: "Ja. Beregneren virker med timeløn, månedsløn og årsløn — bare brug samme enhed i begge felter." },
        { question: "Er beløbet før eller efter skat?", answer: "Beregningen bruger bruttoløn (før skat). Den procentvise stigning er den samme, uanset om du regner i brutto eller netto, men kronebeløbet er brutto." },
        { question: "Hvad er en reallønsstigning?", answer: "Reallønsstigningen er din lønstigning fratrukket inflationen, altså hvor meget mere du reelt kan købe for lønnen. Beregneren bruger den seneste årlige inflation fra Danmarks Statistik som standard, og du kan selv rette satsen." },
      ],
    },
    "aegloesning": {
      slug: "aegloesning",
      title: "Ægløsningsberegner - find dine frugtbare dage",
      description: "Beregn hvornår du har ægløsning og hvornår dit frugtbare vindue er, ud fra din sidste menstruation og cykluslængde.",
      metaTitle: "Ægløsningsberegner: find dine frugtbare dage",
      metaDescription: "Beregn din ægløsning og dine frugtbare dage. Indtast første dag i sidste menstruation og cykluslængde, og se datoerne med regneeksempel.",
      keywords: ["ægløsningsberegner", "frugtbare dage", "beregn ægløsning", "ægløsning beregner", "frugtbarhedsberegner", "hvornår har jeg ægløsning"],
      ogTitle: "Ægløsningsberegner: find dine frugtbare dage",
      ogDescription: "Beregn hvornår du har ægløsning og hvornår dit frugtbare vindue er.",
      category: "Familie",
      breadcrumbCategory: "Familie",
      breadcrumbCategoryHref: "/kategori/familie",
      schemaName: "Ægløsningsberegner",
      schemaDescription: "Beregn ægløsning og frugtbart vindue ud fra sidste menstruation og cykluslængde.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvordan regner beregneren ægløsningen ud?", answer: "Beregneren regner med, at ægløsningen sker 14 dage før næste menstruation. Ved en cyklus på 28 dage er det cyklusdag 15, når dag 1 er første blødningsdag. Ved en kortere eller længere cyklus ligger dagen tidligere eller senere." },
        { question: "Hvad er det frugtbare vindue?", answer: "I beregneren går det frugtbare vindue fra fem dage før den beregnede ægløsning til dagen efter. Det er et forenklet estimat og ikke medicinsk vejledning, så spørg din læge eller jordemoder, hvis du har brug for sikker rådgivning." },
        { question: "Er beregneren sikker som prævention?", answer: "Nej. Beregneren er et estimat til familieplanlægning og bør ikke bruges som prævention, da cyklusser varierer fra måned til måned." },
        { question: "Hvilken cyklusdag har jeg ægløsning ved en 28-dages cyklus?", answer: "Ved en cyklus på 28 dage starter næste menstruation på dag 29, og ægløsningen beregnes 14 dage før, altså på cyklusdag 15. I beregnerens model er det frugtbare vindue dag 10 til og med dag 16. Dag 1 er første dag med menstruationsblødning." },
        { question: "Hvornår har jeg ægløsning, hvis min cyklus er længere eller kortere?", answer: "Beregneren trækker 14 dage fra cyklussens længde. Med en cyklus på 32 dage er ægløsningen cyklusdag 19, og med 26 dage er den dag 13. Det er en forenklet antagelse i beregneren, ikke en fast regel." },
        { question: "Kan jeg bruge beregneren, hvis min cyklus er uregelmæssig?", answer: "Kun som et groft estimat. Brug din typiske cykluslængde og prøv dig frem med den korteste og længste cyklus, du har haft de seneste måneder, så ser du, hvor stort spændet bliver. Er cyklussen meget uregelmæssig, kan din læge hjælpe." },
        { question: "Hvad er sidste menstruation i beregneren?", answer: "Det er den første dag med rigtig menstruationsblødning i din seneste cyklus, ikke den sidste. Indtast den dato og din cykluslængde i dage, så regner beregneren resten ud." },
      ],
    },
    "planetvaegt": {
      slug: "planetvaegt",
      title: "Din vægt på planeterne",
      description: "Se hvor meget du ville veje på Månen, Mars, Jupiter og de andre planeter. Indtast din vægt på Jorden.",
      metaTitle: "Din vægt på planeterne - Hvor meget vejer du på Mars?",
      metaDescription: "Gratis beregner: se din vægt på Månen, Mars, Jupiter og alle planeterne. Indtast din vægt på Jorden. Sjov og lærerig om tyngdekraft for børn og skole.",
      keywords: ["vægt på planeterne", "vægt på månen", "vægt på mars", "tyngdekraft beregner", "vægt på jupiter"],
      ogTitle: "Din vægt på planeterne",
      ogDescription: "Se hvor meget du ville veje på Månen, Mars, Jupiter og de andre planeter.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Vægt på planeterne beregner",
      schemaDescription: "Beregn din vægt på Månen, Solen og planeterne ud fra din vægt på Jorden.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvorfor vejer man forskelligt på planeterne?", answer: "Vægt er den kraft, tyngdekraften trækker i dig med, og tyngdekraften er forskellig på hver planet. Din masse er den samme, men vægten ændrer sig med tyngdekraften." },
        { question: "Hvor meget vejer man på Månen?", answer: "På Månen vejer du cirka en sjettedel (16,6 %) af din vægt på Jorden. En person på 75 kg vejer omkring 12,5 kg på Månen." },
        { question: "Hvor ville man veje mest?", answer: "Af planeterne vejer du mest på Jupiter — mere end det dobbelte af på Jorden. På Solen (som er en stjerne) ville du veje næsten 28 gange så meget." },
      ],
    },
    "idealvaegt": {
      slug: "idealvaegt",
      title: "Idealvægt for voksne",
      description: `Beregn din idealvægt ud fra højde og køn. Devines og Hamwis formel giver hver sit tal, og du kan se dem begge ved siden af hinanden.`,
      metaTitle: `Idealvægt beregner: ${IDEALVAEGT_EKSEMPEL_175}`,
      metaDescription: `Gratis idealvægtsberegner. Find din idealvægt ud fra højde og køn med Devines (1974) og Hamwis (1964) formel. Ved 175 cm er mandens ${IDEALVAEGT_M_175} kg og kvindens ${IDEALVAEGT_K_175} kg.`,
      keywords: ["idealvægt", "idealvægt beregner", "idealvægt kvinde", "idealvægt mand", "idealvægt mænd", "devine formel", "hamwi formel", "vægtinterval"],
      ogTitle: `Idealvægt beregner: ${IDEALVAEGT_EKSEMPEL_175}`,
      ogDescription: `Beregn din idealvægt med Devines og Hamwis formel og se WHO's BMI-interval for din højde.`,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Idealvægtsberegner",
      schemaDescription: "Beregn din idealvægt ud fra højde og køn med Devines og Hamwis publicerede formler.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvad er idealvægt?", answer: "Idealvægt (IBW) er et estimat af den vægt, der er forbundet med lavest dødelighed for en person af en given højde. Den blev udviklet i 1964 og 1974 til at dosere medicin efter kroppens størrelse, ikke som et slankemål." },
        { question: `Hvor meget er min idealvægt, hvis jeg er ${IDEALVAEGT_CM} cm høj?`, answer: `Som mand vejer du ${IDEALVAEGT_M_DEVINE} kg efter Devines formel og ${IDEALVAEGT_M_HAMWI} kg efter Hamwis — altså et interval på ${IDEALVAEGT_M_SPREDNING} kg. Som kvinde er de ${IDEALVAEGT_K_DEVINE} kg og ${IDEALVAEGT_K_HAMWI} kg. WHO's normalvægtsbånd (BMI 18,5-24,9) svarer for en mand på ${IDEALVAEGT_CM} cm til ${IDEALVAEGT_M_INTERVAL_MIN}-${IDEALVAEGT_M_INTERVAL_MAX} kg.` },
        { question: "Hvorfor giver Devine og Hamwi to forskellige tal?", answer: "De er to uafhængige formler fra henholdsvis 1964 og 1974. De er lineære og bruger forskellige grundværdier og hældninger, så de løber fra hinanden jo længere fra 152 cm, de er lavet ved. Derfor viser værktøjet begge tal og deres gennemsnit i stedet for at udpege én." },
        { question: "Er idealvægt det samme som BMI?", answer: "Nej. BMI regner forholdet mellem din vægt og din højde, så det afhænger af den vægt du har. Idealvægt regner kun højde og køn og ser altså bort fra, hvad du vejer nu. De to kan derfor pege i hver sin retning." },
      ],
    },
    "rumfang": {
      slug: "rumfang",
      title: "Rumfangsberegner",
      description: `Beregn rumfang i m³ og liter for kasse, cylinder, kugle, kegle og pyramide. Alle mål skrives i meter, og værktøjet bruger diameter — ikke radius.`,
      metaTitle: `Rumfangsberegner: cylinder med d = 1 m og h = 2 m er ${RUMFANG_TEKST_DA.cylinder} m³`,
      metaDescription: `Gratis rumfangsberegner. Beregn rumfang af kasse, cylinder, kugle, kegle og pyramide i m³ og liter. Cylinder med d = 1 m og h = 2 m: ${RUMFANG_TEKST_DA.cylinder} m³ = ${RUMFANG_TEKST_DA.cylinderLiter} liter.`,
      keywords: ["rumfangsberegner", "beregn rumfang", "rumfang cylinder", "rumfang kasse", "rumfang kugle", "rumfang formel", "rumfang liter"],
      ogTitle: `Rumfangsberegner: cylinder med d = 1 m og h = 2 m er ${RUMFANG_TEKST_DA.cylinder} m³`,
      ogDescription: `Beregn rumfang i m³ og liter for kasse, cylinder, kugle, kegle og pyramide.`,
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Rumfangsberegner",
      schemaDescription: "Beregn rumfang i m³ og liter for kasse, cylinder, kugle, kegle og pyramide.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan beregner man rumfang?", answer: `Det afhænger af figuren. Kasse er længde × bredde × højde, cylinder er π × (diameter ÷ 2)² × højde, kugle er (4 ÷ 3) × π × (diameter ÷ 2)³, kegle er (1 ÷ 3) × π × (diameter ÷ 2)² × højde, og pyramide er (1 ÷ 3) × grundside² × højde.` },
        { question: "Hvad er rumfanget af en cylinder med diameter 1 meter og højde 2 meter?", answer: `Cylinderens grundareal er π × (1 ÷ 2)² = ${RUMFANG_TEKST_DA.cylinderAreal} m². Gang med højden på 2 m, og du får ${RUMFANG_TEKST_DA.cylinder} m³ — altså ${RUMFANG_TEKST_DA.cylinderLiter} liter.` },
        { question: "Hvorfor skal jeg bruge diameter og ikke radius?", answer: "Fordi det er den fejl, der double-sidens egen. Hvis du har målt 20 cm på tværs og skriver 20 som radius, får du fire gange så stort rumfang. Værktøjet tager derfor diameter direkte." },
        { question: "Hvor mange liter er der i en kubikmeter?", answer: `1 m³ = ${LITER_PR_KUBIKMETER} liter, fordi en kubikmeter er 100 cm × 100 cm × 100 cm = 1.000.000 cm³, og der går 1.000 cm³ på literen. Værktøjet viser derfor begge tal ud fra den samme beregning.` },
        { question: "Hvordan regner man rumfang i Excel?", answer: "Kassens rumfang er bare =A1*B1*C1. Cylinderens er =PI()*(A1/2)^2*B1, hvor A1 er diameteren og B1 højden i meter. Kuglens er =4/3*PI()*(A1/2)^3." },
        { question: "Hvad er forskellet på areal og rumfang?", answer: "Areal er fladens størrelse i m² — det er, hvad /kvadratmeterberegneren regner. Rumfang er pladsen inde i kroppen i m³. En kasse på 2 × 1 × 0,5 m har et areal på 2 m² (gulvet) og et rumfang på 1 m³." },
      ],
    },
    "areal": {
      slug: "areal",
      title: "Arealberegner",
      description: `Beregn arealet i m² og cm² for cirkel, trekant, rektangel, kvadrat, trapez, parallelogram og rombe. Alle mål skrives i meter, og værktøjet tager diameter — ikke radius.`,
      metaTitle: `Arealberegner: trapez med sider 2 og 4 m = ${AREAL_TEKST_DA.trapez} m²`,
      metaDescription: `Beregn areal af cirkel, trekant, rektangel, kvadrat, trapez, parallelogram og rombe i m² og cm². Cirkel med diameter 1 m: ${AREAL_TEKST_DA.cirkel} m² = ${AREAL_TEKST_DA.cirkelCm} cm².`,
      keywords: ["arealberegner", "beregn areal", "areal af cirkel", "areal af trekant", "areal af firkant", "areal formel", "areal trapez", "areal parallelogram", "areal rombe", "areal af rektangel"],
      ogTitle: `Arealberegner: trapez med sider 2 og 4 m = ${AREAL_TEKST_DA.trapez} m²`,
      ogDescription: `Beregn arealet i m² og cm² for cirkel, trekant, rektangel, kvadrat, trapez, parallelogram og rombe.`,
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Arealberegner",
      schemaDescription: "Beregn arealet i m² og cm² for cirkel, trekant, rektangel, kvadrat, trapez, parallelogram og rombe.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan beregner man areal?", answer: "Det afhænger af figuren. Cirkel er π × (diameter ÷ 2)², trekant er (grundlinje × højde) ÷ 2, rektangel er længde × bredde, kvadrat er side × side, trapez er ((a + b) ÷ 2) × højde, parallelogram er grundlinje × højde, og rombe er (d1 × d2) ÷ 2." },
        { question: "Hvad er arealet af en cirkel med diameter 1 meter?", answer: `Radius er 0,5 m, så arealet er π × 0,5² = ${AREAL_TEKST_DA.cirkel} m² — altså ${AREAL_TEKST_DA.cirkelCm} cm². Værktøjet halverer diameteren selv, så du skriver bare 1.` },
        { question: "Hvorfor skal jeg bruge diameter og ikke radius?", answer: "Fordi det er den fejl, der firedobler svaret. Måler du 20 cm på tværs og skriver 20 som radius, bliver arealet fire gange for stort — kvadratet i πr² gør fejlen firedobbelt. Værktøjet tager derfor diameter direkte." },
        { question: "Hvordan regner man arealet af en trekant?", answer: "Arealet af en trekant er (grundlinje × højde) ÷ 2 — altså halvdelen af et rektangel med samme grundlinje og højde. En trekant med grundlinje 2 m og højde 3 m har arealet 3 m²." },
        { question: "Hvad er forskellen på areal og rumfang?", answer: "Areal er fladens størrelse i m² — gulvet, væggen, grundstykket. Rumfang er pladsen inde i kroppen i m³ — det regner /rumfang. En kasse på 2 × 1 × 0,5 m har 2 m² gulv, men kun 1 m³ rumfang." },
        { question: "Hvor mange cm² er en m²?", answer: `1 m² = ${AREAL_TEKST_DA.cmPrM2} cm², fordi 1 m er 100 cm, og 100 × 100 = ${AREAL_TEKST_DA.cmPrM2}. Værktøjet viser derfor begge enheder ud fra den samme beregning.` },
        { question: "Hvordan regner man areal i Excel?", answer: "Rektangel: =A1*B1. Cirkel: =PI()*(A1/2)^2, hvor A1 er diameteren. Trekant: =A1*B1/2. Trapez: =(A1+B1)/2*C1, hvor A1 og B1 er de parallelle sider og C1 højden." },
        { question: "Hvad er forskellen på et parallelogram og et rektangel?", answer: "De har samme formel — grundlinje × højde — men i et parallelogram står siderne skævt, så højden er den vinkelrette afstand mellem de to grundlinjer, ikke sidelængden. Måler du sidelængden i stedet for højden, bliver arealet for stort." },
      ],
    },
    "omkreds": {
      slug: "omkreds",
      title: "Omkredsberegner",
      description: `Beregn omkredsen i m og cm for cirkel, kvadrat, rektangel, trekant, trapez, parallelogram og rombe. Alle mål skrives i meter.`,
      metaTitle: `Omkredsberegner: cirkel med diameter 1 m = ${OMKREDS_TEKST_DA.cirkel} m`,
      metaDescription: `Beregn omkreds af cirkel, trekant, rektangel og flerkanter i m og cm. Cirkel med diameter 1 m er ${OMKREDS_TEKST_DA.cirkel} m = ${OMKREDS_TEKST_DA.cirkelCm} cm.`,
      keywords: ["omkredsberegner", "beregn omkreds", "omkreds af cirkel", "omkreds af trekant", "omkreds af firkant", "omkreds formel", "omkreds af rektangel", "omkreds af rombe", "omkreds cirkel diameter"],
      ogTitle: `Omkredsberegner: cirkel med diameter 1 m = ${OMKREDS_TEKST_DA.cirkel} m`,
      ogDescription: `Beregn omkredsen i m og cm for cirkel, trekant, rektangel og flerkanter.`,
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Omkredsberegner",
      schemaDescription: "Beregn omkredsen i m og cm for cirkel, kvadrat, rektangel, trekant, trapez, parallelogram og rombe.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan beregner man omkreds?", answer: "Det afhænger af figuren. Cirkel er π × diameter, kvadrat er 4 × side, rektangel er 2 × (længde + bredde), trekant er a + b + c, trapez er a + b + c + d, parallelogram er 2 × (a + b), og rombe er 4 × side." },
        { question: "Hvad er omkredsen af en cirkel med diameter 1 meter?", answer: `Omkredsen er π × 1 = ${OMKREDS_TEKST_DA.cirkel} m, altså ${OMKREDS_TEKST_DA.cirkelCm} cm. Værktøjet ganger diameteren med π, så du skriver bare 1.` },
        { question: "Hvorfor skal jeg bruge diameter og ikke radius?", answer: "Fordi radius giver det halve svar. Omkredsen er 2 × π × radius = π × diameter. Skriver du radius i diameterfeltet, bliver omkredsen halvt så stor, som den skal være." },
        { question: "Hvordan regner man omkredsen af en trekant?", answer: "Du lægger de tre sider sammen: a + b + c. En trekant med siderne 3, 4 og 5 m har omkredsen 12 m. Det gælder alle trekanter — også den retvinklede — fordi omkredsen kun er kanten rundt." },
        { question: "Hvordan regner man omkredsen af et rektangel?", answer: `Du lægger længden og bredden sammen og ganger med 2, fordi der er to af hver: 2 × (længde + bredde). Et rektangel på 2 × 3 m har omkredsen ${OMKREDS_TEKST_DA.rektangel} m.` },
        { question: "Hvad er forskellen på areal og omkreds?", answer: "Omkreds er længden af kanten rundt om figuren, målt i meter. Areal er fladens størrelse indeni, målt i m² — det regner /areal. To figurer kan have samme omkreds og forskelligt areal: et kvadrat på 2 × 2 m og et rektangel på 1 × 3 m har begge omkredsen 8 m." },
        { question: "Hvordan regner man omkreds i Excel?", answer: "Cirkel: =PI()*A1, hvor A1 er diameteren. Rektangel: =2*(A1+B1). Kvadrat: =4*A1. Trekant: =A1+B1+C1. Trapez: =A1+B1+C1+D1, hvor hver celle er en side." },
        { question: "Hvad er forskellen på omkreds og diameter?", answer: "Diameteren er den lige linje tværs over cirklen gennem midten. Omkredsen er kanten hele vejen rundt, og den er π ≈ 3,14 gange så lang som diameteren. Måler du diameteren til 10 cm, er omkredsen ca. 31,4 cm." },
      ],
    },
    "retvinklet-trekant": {
      slug: "retvinklet-trekant",
      title: "Retvinklet trekant: hypotenuse og vinkler",
      description: `Skriv to af siderne i en retvinklet trekant, og få den tredje side, de to spidse vinkler, arealet og omkredsen. Kateterne 3 og 4 m giver hypotenusen ${RETVINKLET_TEKST_DA.c} m.`,
      metaTitle: `Retvinklet trekant: 3 og 4 m giver hypotenusen ${RETVINKLET_TEKST_DA.c} m`,
      metaDescription: `Beregn hypotenuse, katete, vinkler, areal og omkreds i en retvinklet trekant. Kateterne 3 og 4 m giver hypotenusen ${RETVINKLET_TEKST_DA.c} m og arealet ${RETVINKLET_TEKST_DA.areal} m².`,
      keywords: ["retvinklet trekant", "pythagoras", "hypotenuse beregner", "retvinklet trekant beregner", "pythagoras beregner", "beregn hypotenuse", "retvinklet trekant vinkler", "katete beregner"],
      ogTitle: `Retvinklet trekant: 3 og 4 m giver hypotenusen ${RETVINKLET_TEKST_DA.c} m`,
      ogDescription: `Skriv to sider, og se den tredje side, vinklerne, arealet og omkredsen.`,
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Retvinklet trekant-beregner",
      schemaDescription: "Beregn hypotenuse, katete, vinkler, areal og omkreds i en retvinklet trekant med Pythagoras' læresætning.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan beregner man hypotenusen i en retvinklet trekant?", answer: `Hypotenusen er c = √(a² + b²), hvor a og b er de to kateter. Er kateterne 3 og 4 m, bliver det √(9 + 16) = √25 = ${RETVINKLET_TEKST_DA.c} m. Hypotenusen er altid den længste side og ligger modsat den rette vinkel.` },
        { question: "Hvordan finder man en katete, når man kender hypotenusen?", answer: `Så trækker du i stedet den kendte katete fra: a = √(c² − b²). Kender du hypotenusen 5 m og kateten 4 m, bliver den anden katete √(25 − 16) = √9 = 3 m. Det er den samme formel som hypotenus-formlen, blot vendt om.` },
        { question: "Hvordan regner man vinklerne ud?", answer: `De to spidse vinkler findes med tangens: A = tan⁻¹(a ÷ b) og B = 90° − A. I 3-4-5-trekanten er A = tan⁻¹(3 ÷ 4) = ${RETVINKLET_TEKST_DA.vinkelA}° og B = ${RETVINKLET_TEKST_DA.vinkelB}°. Den tredje vinkel er altid 90°, og de to spidse giver tilsammen 90°.` },
        { question: "Hvad er arealet af en retvinklet trekant?", answer: `Arealet er (a × b) ÷ 2 — altså det halve af rektanglet med de to kateter som sider. Med kateterne 3 og 4 m bliver arealet (3 × 4) ÷ 2 = ${RETVINKLET_TEKST_DA.areal} m². Det er den samme formel, /areal bruger for en trekant.` },
        { question: "Hvad er forskellen på en katete og hypotenusen?", answer: "Hypotenusen er den længste side og ligger modsat den rette vinkel. De to andre sider kaldes kateter, og de mødes i den rette vinkel. Bytter du om på dem og skriver en katete i hypotenusfeltet, bliver svaret forkert — derfor regner værktøjet den side ud, du lod stå tom." },
        { question: "Hvad er Pythagoras' læresætning?", answer: "Den siger, at a² + b² = c² i enhver retvinklet trekant: summen af kvadraterne på de to kateter er lig kvadratet på hypotenusen. Er siderne 3 og 4, er 3² + 4² = 9 + 16 = 25, og 5² = 25 — derfor er hypotenusen 5." },
        { question: "Hvordan regner man Pythagoras i Excel?", answer: "Hypotenusen: =KVROD(A1^2+B1^2) med kateterne i A1 og B1. En katete: =KVROD(C1^2-B1^2). Vinklen A i grader: =GRADER(ARCTAN(A1/B1)). På engelsk Excel hedder funktionerne SQRT, DEGREES og ATAN." },
        { question: "Hvilke sider kan værktøjet regne ud?", answer: "Du skriver to af de tre sider, og værktøjet regner den tredje ud — uanset om det er hypotenusen eller en katete. Skriver du alle tre, tjekker det, at de passer med a² + b² = c², og siger til, hvis de ikke gør." },
      ],
    },
    "hundealder": {
      slug: "hundealder",
      title: "Hundeår til menneskeår",
      description: `Hvor gammel er din hund i menneskeår? Skriv alderen og vælg hundens størrelse, og se svaret med AVMA's metode: 15 menneskeår det første år, 9 det andet, og 4-7 pr. år derefter.`,
      metaTitle: `Hundeår til menneskeår: 7 år = ${HUNDEALDER_TEKST_DA.syvAarMellem} (mellemstor)`,
      metaDescription: `Omregn hundeår til menneskeår. En mellemstor hund på ${HUNDEALDER_TEKST_DA.eksempelAar} år er ${HUNDEALDER_TEKST_DA.eksempelMenneske} menneskeår; en stor hund på 10 år er ${HUNDEALDER_TEKST_DA.tiAarStor}, en lille er ${HUNDEALDER_TEKST_DA.tiAarLille}.`,
      keywords: ["hundeår", "hundeår til menneskeår", "hvor gammel er min hund", "hund alder i menneskeår", "hundealder", "hundens alder", "hvor gammel er hunden i menneskeår", "beregn hundeår", "hund alder beregner"],
      ogTitle: `Hundeår til menneskeår: 7 år = ${HUNDEALDER_TEKST_DA.syvAarMellem} (mellemstor)`,
      ogDescription: `Skriv hundens alder og størrelse, og se hvor gammel den er i menneskeår efter AVMA's metode.`,
      category: "Praktisk",
      breadcrumbCategory: "Praktisk",
      breadcrumbCategoryHref: "/kategori/praktisk",
      schemaName: "Hundealderberegner",
      schemaDescription: "Omregn hundeår til menneskeår efter AVMA's størrelsesjusterede metode: 15 + 9, derefter 4-7 pr. år.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan regner man hundeår om til menneskeår?", answer: `Det første hundår er ca. 15 menneskeår, det andet lægger 9 til, så en hund på to år er 24 menneskeår. Derefter lægger hvert år 4 menneskeår til for en lille hund, 5 for en mellemstor, 6 for en stor og 7 for en kæmpehund. En mellemstor hund på ${HUNDEALDER_TEKST_DA.eksempelAar} år er derfor ${HUNDEALDER_TEKST_DA.eksempelRegnestykke} menneskeår.` },
        { question: "Er en hund på 7 år 49 i menneskeår?", answer: `Kun hvis den er mellemstor. 15 + 9 + 5 × 5 = 49 for en hund på 10-25 kg. Er den lille (under 10 kg), bliver den 44, er den stor (25-45 kg) 54, og er den kæmpe (over 45 kg) 59 — størrelsen afgør takten efter det andet år.` },
        { question: "Hvorfor er reglen om 7 hundår forkert?", answer: "Fordi en hund ikke ældes jævnt. En etårig hund er allerede udvokset og kønsmoden — nærmest en teenager på 15, ikke et barn på 7. Reglen rammer heller ikke størrelsesforskellen: en stor hund på 10 år er 72 menneskeår, en lille hund på 10 år kun 56." },
        { question: "Hvor gammel er en stor hund på 10 år i menneskeår?", answer: `En stor hund (25-45 kg) på 10 år er ${HUNDEALDER_TEKST_DA.tiAarStor} menneskeår efter AVMA's tabel. En kæmpehund (over 45 kg) på samme alder er ${HUNDEALDER_TEKST_DA.tiAarKaempe}, mens en lille hund kun er ${HUNDEALDER_TEKST_DA.tiAarLille}.` },
        { question: "Hvornår er en hund senior?", answer: "Små og mellemstore hunde regnes som seniorer ved 7 år, store hunde ved 6 og kæmpehunde allerede ved 5. Grænsen følger AVMA's tommelfingerregel: store racer har kortere levetid og ældes hurtigere efter de første år." },
        { question: "Hvor mange menneskeår er et hundår?", answer: "Der er ikke ét tal. Det første hundår er ca. 15 menneskeår, det andet ca. 9, og derefter 4-7 afhængigt af størrelsen. Derfor kan man ikke gange med et fast tal — værktøjet regner de tre led hver for sig." },
        { question: "Hvad hvis hunden er under to år?", answer: "Så er de to første led lineære: en hvalp på et halvt år er 15 × 0,5 = 7,5 menneskeår, og en hund på halvandet år er 15 + 9 × 0,5 = 19,5. Det er den samme interpolation, de offentliggjorte tabeller bruger mellem hele år." },
        { question: "Gælder metoden også for katte?", answer: "Nej. Katte følger 15 menneskeår det første år, 9 det andet, og derefter 4 pr. år — uden størrelsesopdeling, fordi katteracer ikke varierer i størrelse på samme måde som hunde." },
      ],
    },
    "soevnbehov": {
      slug: "soevnbehov",
      title: "Søvnbehov",
      description: `Hvor meget søvn har du brug for? Se den anbefalede søvn for din alder — en ${SOEVN_EKSEMPEL.aar}-årig har brug for ${soevnInterval(SOEVN_EKSEMPEL)} timer, et skolebarn 9-12 og en voksen 7-9.`,
      metaTitle: `Søvnbehov: en ${SOEVN_EKSEMPEL.aar}-årig skal sove ${soevnInterval(SOEVN_EKSEMPEL)} timer`,
      metaDescription: `Hvor meget søvn har du brug for? Se anbefalingen for din alder: en ${SOEVN_EKSEMPEL.aar}-årig ${soevnInterval(SOEVN_EKSEMPEL)} timer, et skolebarn 9-12. Kilde: Sleep Foundation.`,
      keywords: ["søvnbehov", "hvor meget søvn skal man have", "hvor meget søvn skal jeg have", "søvn behov alder", "hvor meget søvn skal børn have", "søvnberegner", "hvor mange timers søvn", "søvn pr. alder"],
      ogTitle: `Søvnbehov: en ${SOEVN_EKSEMPEL.aar}-årig skal sove ${soevnInterval(SOEVN_EKSEMPEL)} timer`,
      ogDescription: "Skriv din alder, og se hvor meget søvn du har brug for efter anbefalingerne fra Sleep Foundation.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Søvnbehovsberegner",
      schemaDescription: "Se hvor meget søvn du har brug for, og hvornår du bør gå i seng, ud fra din alder og søvncyklusser på 90 minutter.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget søvn skal man have?", answer: "Det afhænger af alderen. Babyer sover 14-17 timer i døgnet, spædbørn 12-16, småbørn 11-14, børnehavebørn 10-13, skolebørn 9-12 og teenagere 8-10. Voksne har brug for 7-9 timer. Anbefalingerne kommer fra American Academy of Sleep Medicine, gengivet af Sleep Foundation." },
        { question: "Hvor meget søvn skal en 13-årig have?", answer: soevnbehovFaqSvar(13, "da") },
        { question: "Hvor meget søvn skal en 15-årig have?", answer: soevnbehovFaqSvar(15, "da") },
        { question: "Hvor meget søvn skal et skolebarn have?", answer: soevnbehovFaqSvar(9, "da") },
        { question: "Hvor meget søvn skal en voksen have?", answer: `${soevnbehovFaqSvar(40, "da")} De fleste voksne har brug for mindst 7 timer; får du mindre, går det ud over koncentration, humør og immunforsvar.` },
        { question: "Er 6 timers søvn nok?", answer: "Nej, ikke for de fleste voksne. Anbefalingen er mindst 7 timer, og 7-9 timer er det typiske behov. Fast søvnunderskud er forbundet med blandt andet nedsat immunforsvar, dårligere koncentration og øget risiko for hjerte-kar-sygdom." },
        { question: "Hvornår bør jeg gå i seng, hvis jeg skal op kl. 07:00?", answer: "Søvnen skifter i cyklusser på cirka 90 minutter. Regner man baglæns fra 07:00 i hele cyklusser og med cirka 15 minutter til at falde i søvn, ligger sengetiderne omkring 21:45 (6 cyklusser), 23:15 (5) og 00:45 (4). Vælg den, der passer til dig." },
        { question: "Hvor mange søvncyklusser har man om natten?", answer: "De fleste har 4-6 cyklusser om natten, hver på cirka 90 minutter. Det svarer til 6-9 timers søvn. Vågner du midt i en cyklus, føles det ofte som at blive vækket midt i en drøm." },
      ],
    },
    "koffein": {
      slug: "koffein",
      title: "Koffein",
      description: `Hvor meget koffein får du om dagen? Se koffeinen i kaffe, te, cola, energidrik og chokolade — og sammenlign med EFSA's anbefalede grænser. En filterkaffe på 200 ml giver cirka ${koffeinBeregning([{ kilde: "filterkaffe", gram: 200 }], "voksen").totalMg} mg.`,
      metaTitle: `Koffeinberegner: ${koffeinBeregning([{ kilde: "filterkaffe", gram: 200 }], "voksen").totalMg} mg i en filterkaffe`,
      metaDescription: `Hvor meget koffein får du om dagen? Se koffeinen i kaffe, te, cola, energidrik og chokolade. Sammenlign med EFSA: 400 mg voksne, 200 mg gravide.`,
      keywords: ["koffein", "koffeinberegner", "hvor meget koffein", "koffein i kaffe", "koffein i cola", "koffein grænse", "koffein gravid", "koffein i energidrik"],
      ogTitle: `Koffeinberegner: ${koffeinBeregning([{ kilde: "filterkaffe", gram: 200 }], "voksen").totalMg} mg i en filterkaffe`,
      ogDescription: "Se hvor meget koffein du får om dagen fra kaffe, te, cola, energidrik og chokolade. Sammenlign med EFSA's anbefalede grænser.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Koffeinberegner",
      schemaDescription: "Beregn dit daglige koffeinindtag fra kaffe, te, cola, energidrik og chokolade. Sammenlign med EFSA's anbefalede grænser.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor meget koffein er der i en kop kaffe?", answer: "En filterkaffe på 200 ml giver cirka 90 mg koffein, en espresso på 60 ml giver cirka 80 mg. Koffeinen varierer med kaffesort, brygning og størrelse." },
        { question: "Hvor meget koffein er der i en cola?", answer: "En cola på 355 ml giver cirka 40 mg koffein. Det er cirka halvdelen af en filterkaffe." },
        { question: "Hvor meget koffein er der i en energidrik?", answer: "En energidrik på 250 ml giver cirka 80 mg koffein — det svarer til en espresso. EFSA anbefaler højst 200 mg i én enkeltdosis." },
        { question: "Hvor meget koffein må jeg have om dagen?", answer: koffeinFaqSvar("voksen", "da") },
        { question: "Hvor meget koffein må en gravid have?", answer: koffeinFaqSvar("gravid", "da") },
        { question: "Hvor meget koffein er der i chokolade?", answer: "50 g mørk chokolade giver cirka 25 mg koffein, 50 g mælkechokolade giver cirka 10 mg. Det er mindre end i kaffe, men det løber sammen." },
        { question: "Hvor meget koffein er der i te?", answer: "En kop sort te på 220 ml giver cirka 50 mg koffein, grøn te giver cirka 26 mg. Te har mindre koffein end kaffe, men mere end cola." },
        { question: "Hvornår påvirker koffein søvnen?", answer: "EFSA skriver, at en enkeltdosis på 100 mg kan påvirke søvnen, især når den indtages tæt på sengetid. Koffein har en halveringstid på cirka 4-6 timer." },
      ],
    },
    "laantype": {
      slug: "laantype",
      title: "Annuitetslån: serielån eller stående lån?",
      description: `Sammenlign de tre lånetyper på samme beløb, rente og løbetid. Serielånet på ${LAANETYPE_TEKST.hovedstol} kr. over ${LAANETYPE_TEKST.loebetid} år til ${LAANETYPE_TEKST.aarligRente} % koster ${LAANETYPE_TEKST.forskelFoerste} kr. mere i måned 1, men sparer ${LAANETYPE_TEKST.renteBesparelse} kr. i rente.`,
      metaTitle: `Annuitetslån vs serielån: ${LAANETYPE_TEKST.forskelFoerste} kr. dyrere i måned 1`,
      metaDescription: `Sammenlign annuitetslån, serielån og stående lån på ${LAANETYPE_TEKST.hovedstol} kr. over ${LAANETYPE_TEKST.loebetid} år. Se første ydelse, månedsafdrag og samlet rente.`,
      keywords: ["annuitetslån vs serielån", "annuitetslån serielån", "serielån beregner", "stående lån", "annuitetslån beregner", "serielån formel", "forskel annuitetslån serielån"],
      ogTitle: "Annuitetslån, serielån eller stående lån?",
      ogDescription: "Sammenlign de tre lånetyper på samme beløb, rente og løbetid.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Lånetypeberegner",
      schemaDescription: "Sammenlign annuitetslån, serielån og stående lån på første ydelse, månedsafdrag og samlet rente.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvad er forskellen på annuitetslån og serielån?", answer: `Et annuitetslån har konstant ydelse: du betaler det samme beløb hver måned, men i starten går næsten alt til renter, og i slutningen går næsten alt til afdrag. Et serielån har konstant afdrag: du afdrager det samme beløb på hovedstolen hver måned, mens renten falder, så ydelsen starter højt og bliver lavere. På ${LAANETYPE_TEKST.hovedstol} kr. over ${LAANETYPE_TEKST.loebetid} år til ${LAANETYPE_TEKST.aarligRente} % er serielånets første ydelse ${LAANETYPE_TEKST.serielaanFoerste} kr. mod annuitetslånets ${LAANETYPE_TEKST.annuitetYdelse} kr., og dens sidste ydelse er kun ${LAANETYPE_TEKST.serielaanSidste} kr.` },
        { question: "Hvilken lånetype er billigst?", answer: `Serielånet er billigst over hele løbetiden, fordi gælden bliver nedbragt hurtigere og derfor løber mindre rente på restgælden. På ${LAANETYPE_TEKST.hovedstol} kr. over ${LAANETYPE_TEKST.loebetid} år til ${LAANETYPE_TEKST.aarligRente} % er den samlede rente ${LAANETYPE_TEKST.serielaanRente} kr. mod ${LAANETYPE_TEKST.annuitetRente} kr. i et annuitetslån — altså ${LAANETYPE_TEKST.renteBesparelse} kr. mindre. Til gengæld er startydelsen ${LAANETYPE_TEKST.forskelFoerste} kr. højere, og det er startydelsen, banken vurderer dit rådighedsbeløb på.` },
        { question: "Hvornår er serielånet billigere end annuitetslånet?", answer: `Serielånets ydelse falder måned for måned, mens annuitetslånets er konstant, så de to krydser. På ${LAANETYPE_TEKST.hovedstol} kr. over ${LAANETYPE_TEKST.loebetid} år til ${LAANETYPE_TEKST.aarligRente} % er serielånet dyrere frem til måned ${LAANETYPE_TEKST.kryds} og billigere derfra. Krydsmåneden afhænger af renten og løbetiden, så værktøjet regner den for de tal, du indtaster.` },
        { question: "Hvad er forskellen på et stående lån og et afdragsfrit lån?", answer: `Der er ingen forskel i tallene — et stående lån er blot det danske navn for et afdragsfrit lån. Du betaler kun renter hele løbetiden, og hovedstolen står uændret til den dag du indfrier den. På ${LAANETYPE_TEKST.hovedstol} kr. over ${LAANETYPE_TEKST.loebetid} år til ${LAANETYPE_TEKST.aarligRente} % er ydelsen ${LAANETYPE_TEKST.staendeYdelse} kr. hver måned, men den samlede rente bliver ${LAANETYPE_TEKST.staendeRente} kr., fordi renterne løber på hele beløbet hele vejen.` },
        { question: "Må et boliglån afdrages langsommere end et 30-årigt annuitetslån?", answer: "Nej for ejerboliger til helårsbrug og fritidshuse. Realkreditlovens § 4 siger ordret, at sådanne lån \"uanset den sikkerhedsmæssige placering ikke kan ydes, så de amortiseres langsommere end et 30-årigt lån, der amortiseres over løbetiden med en ydelse, som udgør en fast procentdel af hovedstolen (annuitetslån)\". Stk. 2 giver dog tilladelse til at fravige kravet for en periode på op til 10 år — og det er grundlaget for afdragsfrihed i en periode, altså for at lånet i den periode er et stående lån. I andre ejendomskategorier er der principielt ingen grænse for afdragsfrihed." },
        { question: "Hvad betyder lånetypen for mit rentefradrag?", answer: "Fradraget følger renteudgiften, ikke afdraget. Et annuitetslån har den højeste renteudgift i starten og derfor det største fradrag de første år. Serielånets renteudgift falder fra dag 1, så fradraget falder med det." },
      ],
    },
    "sparemaal": {
      slug: "sparemaal",
      title: "Sparemålsberegner - hvor meget skal jeg spare op om måneden?",
      description: "Beregn hvor meget du skal spare op hver måned for at nå dit sparemål inden for et bestemt antal år.",
      metaTitle: "Sparemålsberegner - Hvor meget skal jeg spare op om måneden?",
      metaDescription: "Gratis sparemålsberegner. Find ud af hvor meget du skal spare op hver måned for at nå dit mål. Angiv mål, antal år, rente og startbeløb.",
      keywords: ["sparemål beregner", "hvor meget skal jeg spare op", "månedlig opsparing", "opsparingsmål", "spare op beregner"],
      ogTitle: "Sparemålsberegner - Hvor meget skal jeg spare op?",
      ogDescription: "Beregn hvor meget du skal spare op hver måned for at nå dit sparemål.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Sparemålsberegner",
      schemaDescription: "Beregn den månedlige opsparing der skal til for at nå et sparemål.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvordan beregner jeg min månedlige opsparing?", answer: "Indtast dit sparemål, antal år og en forventet rente. Beregneren bruger renters rente-formlen og viser, hvor meget du skal indbetale hver måned for at nå målet." },
        { question: "Tæller renter med?", answer: "Ja. Renten tilskrives månedligt, så jo højere rente og længere tid, jo mindre skal du selv indbetale. Beregneren viser, hvor meget af målet der kommer fra renter." },
        { question: "Kan jeg medregne en eksisterende opsparing?", answer: "Ja. Indtast dit nuværende opsparede beløb som startbeløb, så trækker beregneren det fra — inklusive den rente, det selv når at give." },
      ],
    },
    "kropsfedt": {
      slug: "kropsfedt",
      title: "Kropsfedtprocent - beregn med U.S. Navy-metoden",
      description: "Estimer din kropsfedtprocent ud fra dine kropsmål. Et mere nuanceret mål end BMI, der skelner mellem fedt og muskler.",
      metaTitle: "Kropsfedtprocent beregner: sundt niveau for dig",
      metaDescription: "Kropsfedtprocent beregner: estimer din fedtprocent ud fra højde, talje og hals med U.S. Navy-metoden, og se om du ligger i et sundt niveau.",
      keywords: ["kropsfedtprocent", "beregn kropsfedt", "fedtprocent beregner", "body fat beregner", "navy metoden"],
      ogTitle: "Kropsfedtprocent - Beregn med U.S. Navy-metoden",
      ogDescription: "Estimer din kropsfedtprocent ud fra dine kropsmål.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kropsfedtprocent beregner",
      schemaDescription: "Estimer kropsfedtprocent ud fra kropsmål med U.S. Navy-metoden.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvordan beregnes kropsfedtprocent?", answer: "Beregneren bruger U.S. Navy-metoden, der estimerer fedtprocenten ud fra omkredsen af talje, hals og højde (samt hofte for kvinder). Det er en enkel og rimeligt præcis metode, der ikke kræver udstyr." },
        { question: "Hvad er en sund kropsfedtprocent?", answer: "Vejledende ligger et sundt niveau på 14-24 % for mænd og 21-31 % for kvinder. Atleter ligger ofte lavere. Meget lave eller høje niveauer kan påvirke helbredet." },
        { question: "Er kropsfedtprocent bedre end BMI?", answer: "Kropsfedtprocent skelner mellem fedt og muskler, hvilket BMI ikke gør. En muskuløs person kan have højt BMI men lavt kropsfedt. Begge er dog kun estimater — brug dem som pejlemærker." },
      ],
    },
    "promille": {
      slug: "promille",
      title: "Promilleberegner",
      description: "4 øl til en mand på 80 kg giver 0,88 ‰. Beregn promille ud fra antal genstande, kropsvægt, køn og timer siden første genstand.",
      metaTitle: "Promille beregner: 4 øl på 80 kg = 0,88 ‰",
      metaDescription: "4 øl på 80 kg = 0,88 ‰ med Widmark-formlen. Beregn promille ud fra genstande og vægt — og se grænsen på 0,5 ‰ her og i Sverige, Tyskland og Norge.",
      keywords: ["promilleberegner", "beregn promille", "alkoholpromille", "promille bil", "promillegrænse"],
      ogTitle: "Promille beregner: 4 øl på 80 kg = 0,88 ‰",
      ogDescription: "4 øl på 80 kg = 0,88 ‰ med Widmark-formlen. Beregn promille ud fra genstande og vægt — og se grænsen på 0,5 ‰ her og i Sverige, Tyskland og Norge.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Promilleberegner",
      schemaDescription: "Beregn alkoholpromille med Widmark-formlen: 4 øl på 80 kg = 0,88 ‰.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvordan beregnes promille?", answer: "Beregneren bruger Widmark-formlen: promille = gram alkohol / (kropsvægt × fordelingsfaktor) − 0,15 × timer. Fordelingsfaktoren er cirka 0,68 for mænd og 0,55 for kvinder. Kroppen forbrænder omkring 0,15 ‰ i timen." },
        { question: "Hvad er promillegrænsen i Danmark?", answer: "Det er ulovligt at køre bil med en promille over 0,5 ‰. Ved høje promiller stiger straffen, og over 2,0 ‰ mister man som udgangspunkt kørekortet ubetinget." },
        { question: "Hvor meget er én genstand?", answer: "Én genstand svarer til 12 gram ren alkohol — cirka en almindelig øl (33 cl), et lille glas vin (12 cl) eller et snapseglas spiritus (4 cl). En stærk øl kan være 1,5-2 genstande." },
        { question: "Hvor mange promille er 2 øl?", answer: "Én pilsner på 33 cl er ca. 12 gram alkohol, altså én genstand. To øl giver derfor ca. 0,44 promille hos en mand på 80 kg, 0,50 hos en mand på 70 kg og 0,73 hos en kvinde på 60 kg. Grænsen på 0,5 promille nås altså forskelligt hurtigt — og efter yderligere en time er der ca. 0,15 promille mindre." },
        { question: "Hvad er promillegrænsen i Tyskland?", answer: "Grænsen er 0,5 promille, som i Danmark. Men under 21 år og i kørekortets prøveperiode må du slet ikke drikke alkohol, før du kører — der er grænsen 0,0 promille." },
        { question: "Hvad er promillegrænsen i Norge og Sverige?", answer: "Begge lande har 0,2 promille — altså halvdelen af den danske grænse på 0,5 promille. Det betyder at 2 øl til en mand på 80 kg (0,44 promille) er lovligt i Danmark, men ulovligt i Norge og Sverige. Polen har også 0,2 promille." },
        { question: "Må jeg køre med 0,4 promille i udlandet?", answer: "Det afhænger af landet. I Sverige, Norge og Polen er 0,4 promille for højt — grænsen er 0,2. I Tyskland, Frankrig, Spanien, Italien, Grækenland, Holland, Østrig og Danmark er 0,4 promille under grænsen på 0,5, men i Storbritannien er grænsen 0,8 promille (0,5 i Skotland). For nye og professionelle bilister er grænsen i de fleste lande lavere — helt ned til 0,0 promille." },
        { question: "Er beregningen præcis?", answer: "Nej, det er et estimat. Mad, stofskifte, medicin og helbred påvirker den faktiske promille. Kør aldrig bil i tvivl — promillen kan være højere end beregnet." },
        { question: "Hvornår kan jeg køre bil igen?", answer: `4 øl på 80 kg = ${PROMILLE_4_OEL_ER}. Der er to forskellige tal, og det er nemlig det kortere, der bestemmer: du må køre bil, når promillen er under 0,5 ‰, og det tager ${formatTimer(PROMILLE_4_OEL.timerTilGraenseDa, "da")}. Helt ædru er du først efter ${formatTimer(PROMILLE_4_OEL.timerTilNul, "da")}, fordi kroppen kun forbrænder omkring 0,15 ‰ i timen. En tommers mortel: du kan godt være lovlig ude at køre klokken 03 og stadig være fuld om morgenen. Morgenstunden efter er den farligste, fordi promillen ofte er højere end man tror.` },
      ],
    },
    "del-regning": {
      slug: "del-regning",
      title: "Del regningen - fordel beløbet mellem flere",
      description: "Del en regning ligeligt mellem flere personer, med mulighed for at lægge drikkepenge oveni. Se beløbet pr. person.",
      metaTitle: "Del regningen - Beregn beløb pr. person med drikkepenge",
      metaDescription: "Gratis beregner til at dele regningen. Indtast beløb, antal personer og evt. drikkepenge og se, hvad hver skal betale. Perfekt til restaurant og fester.",
      keywords: ["del regningen", "beløb pr person", "del regning beregner", "drikkepenge beregner", "split regning"],
      ogTitle: "Del regningen - Beløb pr. person",
      ogDescription: "Del en regning ligeligt mellem flere personer, med drikkepenge.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Del regningen",
      schemaDescription: "Del en regning ligeligt mellem flere personer, med mulighed for drikkepenge.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvordan deler jeg en regning mellem flere?", answer: "Divider regningens beløb med antallet af personer. Eksempel: 500 kr delt på 4 = 125 kr pr. person. Beregneren gør det automatisk og kan også lægge drikkepenge oveni." },
        { question: "Hvor meget skal man give i drikkepenge i Danmark?", answer: "I Danmark er drikkepenge ikke forventet, da betjening er inkluderet i priserne. Mange runder op eller giver 5-10 % ved god service, men det er helt frivilligt." },
        { question: "Kan jeg regne drikkepenge med i delingen?", answer: "Ja. Vælg en drikkepengeprocent (eller indtast din egen), så lægger beregneren dem til regningen, før beløbet fordeles ligeligt mellem jer." },
      ],
    },
    "brok": {
      slug: "brok",
      title: "Brøkberegner - forkort brøk til decimaltal og procent",
      description: "6/8 forkortet = 3/4 = 0,75 = 75 %. Brøkberegneren finder største fælles divisor og viser brøk, decimaltal og procent.",
      metaTitle: "Brøkberegner: forkort brøk, brøk til decimaltal",
      metaDescription: "Forkort brøker og omskriv brøk til decimaltal og procent, eller 0,25 til 1/4. Eksempel: 6/8 = 3/4 = 0,75 = 75 %. Indtast tæller og nævner.",
      keywords: ["brøkberegner", "brøk lommeregner", "forkort brøk", "forkort brøker", "brøk til decimaltal", "brøk til procent", "procent til brøk", "forkorte brøk", "0,25 i brøk"],
      ogTitle: "Brøkberegner: forkort brøk, brøk til decimaltal",
      ogDescription: "Største fælles divisor finder den enkleste form. Eksempel: 6/8 = 3/4 = 0,75 = 75 %.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Brøkberegner",
      schemaDescription: "Forkort en brøk til enkleste form og se den som decimaltal og procent.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan forkorter man en brøk?", answer: "Divider både tæller og nævner med deres største fælles divisor. Fx bliver 6/8 til 3/4, fordi begge tal kan divideres med 2. Beregneren gør det automatisk." },
        { question: "Hvad er 6/8 som decimaltal og procent?", answer: "6/8 = 0,75 = 75 %. Tælleren 6 divideres med nævneren 8, og resultatet ganges med 100 for at give procent. Forkortet er brøken 3/4." },
        { question: "Hvordan laver jeg en brøk om til procent?", answer: "Divider tæller med nævner og gang med 100. Fx er 3/4 = 0,75 = 75 %. Beregneren viser både decimaltal og procent samtidig." },
        { question: "Hvordan laver jeg et decimaltal til en brøk?", answer: "Skriv decimaltallet som en brøk med 10, 100 eller 1000 i nævneren, og forkort. 0,25 er 25/100 = 1/4, og 0,125 er 125/1000 = 1/8. Indtast tæller og nævner i beregneren, så forkorter den for dig." },
        { question: "Hvordan laver jeg procent til en brøk?", answer: "Sæt procenttallet over 100 og forkort. 60 % er 60/100 = 3/5, og 25 % er 25/100 = 1/4." },
        { question: "Kan beregneren håndtere uægte brøker?", answer: "Ja. En uægte brøk, hvor tælleren er større end nævneren (fx 10/4), forkortes og vises også som decimaltal (2,5) og procent (250 %)." },
        { question: "Hvad er regnereglerne for brøker?", answer: "Plus og minus kræver ens nævnere: 1/2 + 1/3 = 3/6 + 2/6 = 5/6. Gange kræver tæller ganges med tæller og nævner med nævner: 1/2 × 2/3 = 2/6 = 1/3. Dele er at bytte om og vende nævneren op og ned: 1/2 ÷ 2/3 = 1/2 × 3/2 = 3/4. Forkort altid til sidst." },
        { question: "Hvad er en brøkdel af et tal?", answer: "En brøkdel af et tal er tælleren gange med tallet, divideret med nævneren. 3/4 af 200 kr. er (3 × 200) ÷ 4 = 150 kr. Samme svar får du via procent: 3/4 er 75 %, og 75 % af 200 er 150 kr." },
        { question: "Hvad er forskellen på en ægte og en uægte brøk?", answer: "En ægte brøk har tælleren mindre end nævneren, så værdien er under 1: 3/4 = 0,75. En uægte brøk har tælleren større end nævneren, så værdien er over 1: 10/4 = 2,5. Beregneren viser begge dele, fordi den også sætter dem i decimaltal og procent." },
      ],
    },
    "enheder": {
      slug: "enheder",
      title: "Enhedsberegner - omregn længde, vægt og volumen",
      description: "Omregn mellem metriske og angelsaksiske enheder: km og mil, meter og fod, kg og pund, liter og gallon.",
      metaTitle: "Enhedsberegner - Omregn km/mil, kg/pund, liter/gallon",
      metaDescription: "Gratis enhedsberegner. Omregn længde, vægt og volumen mellem metriske og angelsaksiske enheder — km til mil, cm til tommer, kg til pund, liter til gallon.",
      keywords: ["enhedsberegner", "km til mil", "kg til pund", "cm til tommer", "liter til gallon", "omregn enheder"],
      ogTitle: "Enhedsberegner - Omregn længde, vægt og volumen",
      ogDescription: "Omregn mellem metriske og angelsaksiske enheder for længde, vægt og volumen.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Enhedsberegner",
      schemaDescription: "Omregn mellem enheder for længde, vægt og volumen — metriske og angelsaksiske.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvor mange kilometer er en engelsk mil?", answer: "En engelsk mil er 1,609 kilometer (1.609 meter). Pas på: en skandinavisk »mil« er derimod 10 kilometer. Beregneren bruger den engelske mil." },
        { question: "Hvor mange kilo er et pund?", answer: "Et engelsk/amerikansk pund (lb) er 0,4536 kg, så 1 kg er cirka 2,2 pund. Bemærk, at det danske pund i daglig tale ofte betyder 500 gram." },
        { question: "Hvor mange centimeter er en tomme?", answer: "En tomme (inch) er præcis 2,54 cm. En fod er 12 tommer = 30,48 cm, og en yard er 3 fod = 91,44 cm." },
      ],
    },
    "nedtaelling": {
      slug: "nedtaelling",
      title: "Hvor mange dage er der til en dato?",
      description: "Vælg datoen og se hvor mange dage og hele uger der er tilbage. Tæl ned til fødselsdag, ferie, eksamen eller jul — dagen i dag tælles ikke med.",
      metaTitle: "Nedtælling - hvor mange dage til en dato?",
      metaDescription: "Se hvor mange dage og uger der er til en fødselsdag, ferie, eksamen eller jul. Vælg datoen og få antallet dage og hele uger.",
      keywords: ["nedtælling", "hvor mange dage til", "dage til dato", "tæl ned til dato", "dage til jul"],
      ogTitle: "Nedtælling - hvor mange dage til en dato?",
      ogDescription: "Vælg datoen og se hvor mange dage og hele uger der er tilbage.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Nedtælling",
      schemaDescription: "Se hvor mange dage og hele uger der er til en valgt dato.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan tæller jeg dage til en dato?", answer: "Vælg datoen, så tæller beregneren automatisk fra dags dato og viser antallet af dage — og hvor mange uger og dage det svarer til." },
        { question: "Tælles dagen i dag med?", answer: "Nej, beregningen tæller antal hele dage fra i dag til den valgte dato. Vælger du morgendagen, viser den 1 dag." },
        { question: "Kan jeg tælle dage siden en dato?", answer: "Ja. Vælger du en dato, der allerede er passeret, viser beregneren, hvor mange dage der er gået siden." },
        { question: "Hvor mange dage er der til jul?", answer: "Juledagen er altid 25. december, så antallet afhænger af, hvornår du ser siden. Siden \"Hvor mange dage er der til juledagen?\" regner det ud for dig hver dag." },
      ],
    },
    "stopur": {
      slug: "stopur",
      title: "Stopur online med omgange",
      description: "Start, stop og tag omgangstider med hundrededele. Mellemrum starter og stopper, og uret går rigtigt, selv om fanen ligger i baggrunden.",
      metaTitle: "Stopur online: gratis stopur med omgangstider",
      metaDescription: "Gratis stopur med hundrededele og omgange. Start og stop med mellemrum, se hurtigste og langsomste omgang, og hold skærmen tændt imens.",
      keywords: ["stopur", "stopur online", "stopwatch", "online stopur", "stopur med omgange", "tidtagning"],
      ogTitle: "Stopur online med omgangstider",
      ogDescription: "Start, stop og tag omgangstider med hundrededele direkte i browseren.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Stopur",
      schemaDescription: "Stopur i browseren med hundrededele, omgangstider og tastaturgenveje.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan starter og stopper jeg stopuret?", answer: "Tryk Start, eller tryk på mellemrumstasten. Samme tast stopper uret igen. O tager en omgang, og N nulstiller, når uret står stille." },
        { question: "Går stopuret rigtigt, hvis jeg skifter fane?", answer: "Ja. Stopuret gemmer det tidspunkt, du trykkede start, og regner tiden ud fra uret, hver gang det vises. Browseren må gerne sænke farten på en fane i baggrunden, men tiden bliver ikke forkert af det." },
        { question: "Hvad er forskellen på omgangstid og samlet tid?", answer: "Omgangstiden er tiden for den ene omgang, fra du trykkede omgang sidst. Den samlede tid (mellemtiden) er hele tiden fra start. Den hurtigste og langsomste omgang bliver markeret, når du har mindst to." },
        { question: "Slukker skærmen, mens stopuret kører?", answer: "Ikke i browsere, der understøtter Wake Lock (fx Chrome, Edge og Safari på nyere iPhones). Så holder siden skærmen tændt, mens uret kører, og slipper igen, når du stopper." },
        { question: "Hvor præcist er et stopur i browseren?", answer: "Uret regner med millisekunder og viser hundrededele. Din egen reaktionstid, når du trykker på knappen, er langt den største usikkerhed." },
      ],
    },
    "timer": {
      slug: "timer",
      title: "Timer online med alarm",
      description: "Sæt en nedtælling på minutter eller timer. Du får en lyd og en notifikation, når tiden er gået, også fra en fane i baggrunden.",
      metaTitle: "Timer online: nedtælling med alarm og lyd",
      metaDescription: "Gratis timer i browseren. Vælg 1, 5 eller 10 minutter, eller din egen tid, og få lyd og notifikation, når tiden er gået, også i baggrunden.",
      keywords: ["timer online", "timer", "nedtællingsur", "æggeur online", "timer 5 minutter", "timer 10 minutter", "countdown timer"],
      ogTitle: "Timer online med alarm og lyd",
      ogDescription: "Sæt en nedtælling og få lyd og notifikation, når tiden er gået.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Timer",
      schemaDescription: "Nedtællingstimer i browseren med lyd, notifikation og hurtigvalg.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Virker timeren, hvis jeg skifter fane?", answer: "Ja. Timeren gemmer, hvornår tiden løber ud, og ser på uret i stedet for at tælle sekunder. Lyden spiller, og notifikationen kommer til tiden, også når fanen ligger i baggrunden." },
        { question: "Hvordan får jeg en notifikation, når tiden er gået?", answer: "Tryk på \"Få en notifikation, når tiden er gået\", og sig ja, når browseren spørger. Siden bruger kun tilladelsen til at sige, at timeren er slut." },
        { question: "Hvorfor kommer der ingen lyd?", answer: "Browseren tillader kun lyd, efter du har trykket på siden. Start timeren med knappen eller mellemrumstasten, og tjek at lyden ikke er slået fra på telefonen eller i fanen." },
        { question: "Kan jeg lægge tid til, mens timeren kører?", answer: "Ja. Knappen +1 min. lægger et minut til, både mens timeren kører, og når den står stille." },
        { question: "Kan timeren bruges som æggeur?", answer: "Ja. Vælg fx 5 eller 10 minutter med hurtigvalget og tryk Start. Timeren holder skærmen tændt imens, hvis din browser understøtter det." },
      ],
    },
    "pomodoro": {
      slug: "pomodoro",
      title: "Pomodoro-timer online",
      description: `Arbejd i fokusblokke på ${POMODORO_STANDARD.arbejdMin} minutter med korte pauser imellem. Timeren skifter selv fase og siger til med lyd og notifikation.`,
      metaTitle: `Pomodoro-timer: ${POMODORO_STANDARD.arbejdMin} min. fokus og ${POMODORO_STANDARD.kortPauseMin} min. pause`,
      metaDescription: `Gratis pomodoro-timer. ${POMODORO_STANDARD.arbejdMin} minutters fokus, ${POMODORO_STANDARD.kortPauseMin} minutters pause og en lang pause efter ${POMODORO_STANDARD.runderFoerLangPause} runder. Ret selv intervallerne.`,
      keywords: ["pomodoro", "pomodoro timer", "pomodoro teknik", "pomodoro metoden", "fokus timer", "studietimer"],
      ogTitle: "Pomodoro-timer online",
      ogDescription: `Fokus i ${POMODORO_STANDARD.arbejdMin} minutter, pause i ${POMODORO_STANDARD.kortPauseMin}. Timeren skifter selv fase.`,
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Pomodoro-timer",
      schemaDescription: "Pomodoro-timer med fokusblokke, korte og lange pauser og egne intervaller.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvad er pomodoro-teknikken?", answer: `En metode til at arbejde koncentreret: ${POMODORO_STANDARD.arbejdMin} minutters fokus på én opgave, så en kort pause på ${POMODORO_STANDARD.kortPauseMinMin}-${POMODORO_STANDARD.kortPauseMin} minutter. Efter ${POMODORO_STANDARD.runderFoerLangPause} runder holder du en længere pause på ${POMODORO_STANDARD.langPauseMin}-${POMODORO_STANDARD.langPauseMaxMin} minutter. Francesco Cirillo udviklede den og opkaldte den efter sit tomatformede køkkenur.` },
        { question: "Hvor lang tid tager et helt pomodoro-sæt?", answer: `Med standardtiderne tager ${POMODORO_STANDARD.runderFoerLangPause} pomodoros inklusive pauser ${pomodoroSaetVarighed() / MS_PR_MINUT} minutter, heraf ${POMODORO_STANDARD.runderFoerLangPause * POMODORO_STANDARD.arbejdMin} minutters fokus.` },
        { question: "Hvor mange pomodoros kan jeg nå på en arbejdsdag?", answer: `På ${formatNumber(NORMAL_ARBEJDSDAG_TIMER, "da")} timer når du ${pomodorosPaa(NORMAL_ARBEJDSDAG_TIMER * MS_PR_TIME)} pomodoros med standardtiderne og alle pauserne. Mange når færre, fordi møder og mails også skal være der.` },
        { question: "Kan jeg ændre tiderne?", answer: "Ja. Under \"Dine intervaller\" kan du sætte fokus, korte pauser, lange pauser og antal runder pr. sæt. En ændring gælder fra næste fase, eller med det samme, hvis fasen ikke er startet." },
        { question: "Hvad gør jeg, hvis jeg bliver afbrudt?", answer: "Cirillos regel er, at en pomodoro er udelelig: bliver du afbrudt for alvor, så start forfra. Små tanker skriver du ned og vender tilbage til i pausen. Tryk Nulstil eller Spring over for at starte en ny fase." },
      ],
    },
    "fart": {
      slug: "fart",
      title: "Fartberegner - beregn fart, distance og tid",
      description: "Beregn fart, distance eller tid ud fra de to andre. Se også dit tempo i minutter pr. kilometer til løb og cykling.",
      metaTitle: "Fartberegner: 100 km/t i 2 timer = 200 km",
      metaDescription: "Gratis fartberegner. Beregn fart, distance eller tid — og omregn km/t til m/s, mph og knop. Se tempo i min/km til løb og cykling.",
      keywords: ["fartberegner", "beregn hastighed", "km/t beregner", "tempo beregner", "min pr km", "gennemsnitsfart", "omregn km/t", "km i timen omregner", "km i timen til m/s", "km i timen til mph", "knop omregner", "omregn mph til km/t", "m/s omregner"],
      ogTitle: "Fartberegner: 100 km/t i 2 timer = 200 km",
      ogDescription: "Beregn fart, distance eller tid ud fra de to andre.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Fartberegner",
      schemaDescription: "Beregn fart, distance eller tid ud fra de to andre og se tempo i min/km.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan beregner jeg gennemsnitsfart?", answer: "Divider distancen med tiden. Eksempel: 100 km på 2 timer giver 50 km/t. Beregneren gør det automatisk — vælg 'Fart' og indtast distance og tid." },
        { question: "Hvordan omregner jeg fart til tempo (min/km)?", answer: "Del 60 med farten i km/t. Eksempel: 10 km/t = 60 / 10 = 6 min/km. Beregneren viser tempoet automatisk, hvilket er nyttigt til løb og cykling." },
        { question: "Hvad er formlen for fart, distance og tid?", answer: "Grundformlen er distance = fart × tid. Deraf følger fart = distance / tid og tid = distance / fart. Vælg blot, hvad du vil beregne." },
        { question: "Hvordan beregner jeg tid ud fra hastighed og distance?", answer: "Del distancen med farten. 300 km ved 100 km/t er 300 / 100 = 3 timer, altså 180 minutter. Husk at svaret kommer i timer, fordi både distance og fart er pr. time." },
        { question: "Er fart og tempo det samme?", answer: "Nej. Farten er i km/t, tempoet i min/km, og de omregnes med tempo = 60 delt i farten. 10 km/t er 6 min/km, 15 km/t er 4 min/km, og 20 km/t er 3 min/km." },
        { question: "Hvor mange m/s er 100 km/t?", answer: `100 km/t er ${FART_OMREGNING.daHundredeMs} m/s. Du kan regne det i hovedet: 1 m/s er præcis ${FART_OMREGNING.daMs} km/t, så del 100 med ${FART_OMREGNING.daMs}. Omregneren under overskriften «Omregn hastighed» svarer begge veje.` },
        { question: "Hvor mange km/t er 60 mph?", answer: `60 mph er ${FART_OMREGNING.daSESSMph} km/t. 1 mil er præcis ${FART_OMREGNING.daMil} km, fordi en yard er præcis 0,9144 m, så du kan altid gangen med 1,609344. Skriv 60 i feltet og vælg «Miles i timen (mph)», så får du svaret sammen med de tre andre enheder.` },
        { question: "Hvad er en knop, og hvor mange km/t er det?", answer: `En knop er én sømil i timen, altså præcis ${FART_OMREGNING.daSomermil} km/t. Derfor er 10 knob ${FART_OMREGNING.daTiKnop} km/t, og 100 km/t er ${FART_OMREGNING.daHundredeKnop} knob. Knop bruges i søfarten og i flyvning, fordi det er den enhed, begge bruger.` },
      ],
    },
    "hjerterytme": {
      slug: "hjerterytme",
      title: "Hjerterytme beregner - beregn din max puls og træningszoner",
      description: "Beregn din maksimale puls ud fra din alder og find de fem træningszoner med pulsintervaller til løb, cykling og træning.",
      metaTitle: "Hjerterytme beregner: Max puls og 5 træningszoner",
      metaDescription: "Gratis hjerterytme beregner. Beregn din maksimale puls med Tanaka-formlen og find dine fem træningszoner med pulsintervaller til løb og cykling.",
      keywords: ["hjerterytme beregner", "puls beregner", "max puls", "træningszoner", "hvor høj puls", "puls løb", "puls cykling", "karvonen"],
      ogTitle: "Hjerterytme beregner: Max puls og 5 træningszoner",
      ogDescription: "Beregn din maksimale puls og find dine fem træningszoner.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Hjerterytme beregner",
      schemaDescription: "Beregn maksimale puls og træningszoner ud fra alder og valgfri hvilepuls.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvad er min maksimale puls?", answer: "Den maksimale puls beregnes med formlen 208 − 0,7 × alder (Tanaka et al. 2001). Eksempel: 40 år giver 208 − 28 = 180 slag/min. Beregneren viser også den simplere formel 220 − alder til sammenligning." },
        { question: "Hvad er de fem træningszoner?", answer: "Zone 1 (50-60 %): genoptræning. Zone 2 (60-70 %): fedtforbrænding. Zone 3 (70-80 %): aerob. Zone 4 (80-90 %): anaerob. Zone 5 (90-100 %): VO2-max. Beregneren beregner dine personlige intervaller ud fra din maksimale puls." },
        { question: "Hvad er Karvonen-formlen?", answer: "Karvonen-formlen tager højde for din hvilepuls: Målpuls = (maks puls − hvilepuls) × procent + hvilepuls. Indtast din hvilepuls i beregneren for at se dine personlige HRR-intervaller for hver zone." },
        { question: "Hvordan måler jeg min hvilepuls?", answer: "Mål din puls om morgenen, før du står op. Læg dig noget minutter og tæl slagene i 60 sekunder. En typisk hvilepuls for voksne er 60-80 slag/min, men trænede personer kan have lavere." },
        { question: "Hvilken zone skal jeg træne i?", answer: "Det afhænger af dit mål. Zone 2 (fedtforbrænding) er god til grundlæggende udholdenhed og fedtforbrænding. Zone 3 (aerob) forbedrer konditionen. Zone 4-5 (anaerob/VO2-max) forbedrer hastighed og præstation. Variér mellem zonerne for bedst resultat." },
      ],
    },
    "graviditetsuge": {
      slug: "graviditetsuge",
      title: "Hvor langt er jeg henne?",
      description: "Vælg din terminsdato, første dag i sidste menstruation eller datoen for ægløsning. Se din graviditetsuge i dag eller på den dato, du skal til scanning.",
      metaTitle: "Graviditetsuge: Hvor langt er jeg henne i dag?",
      metaDescription: "Beregn din graviditetsuge i dag eller på en bestemt dato. Brug din termin, sidste menstruation eller ægløsning, og se, hvad uger og dage betyder.",
      keywords: ["hvor langt er jeg henne", "hvor mange uger er jeg henne", "graviditetsuge beregner", "hvilken uge er jeg i", "graviditet uge beregner", "hvor mange uger er man gravid", "termin beregner"],
      ogTitle: "Graviditetsuge: Hvor langt er jeg henne i dag?",
      ogDescription: "Beregn din graviditetsuge ud fra sidste menstruation, terminsdato eller ægløsning.",
      category: "Familie",
      breadcrumbCategory: "Familie",
      breadcrumbCategoryHref: "/kategori/familie",
      schemaName: "Graviditetsuge beregner",
      schemaDescription: "Beregn hvor langt du er henne i graviditeten ud fra sidste menstruation, terminsdato eller ægløsningsdato.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor mange uger er jeg henne?", answer: "Det afhænger af, hvilken dato du kender. Regner man fra første dag i sidste menstruation, er graviditetsugen antallet af hele uger siden den dag. Værktøjet ovenfor regner det ud, uanset om du kender sidste menstruation, terminsdatoen eller ægløsningen." },
        { question: "Hvordan regner man graviditetsuger ud?", answer: "En graviditet regnes fra første dag i sidste menstruation og varer 280 dage, altså 40 uger (Naegeles regel). Antal uger = antal dage siden den dag delt med 7. Kender du terminsdatoen, trækker du 280 dage fra for at finde første dag i sidste menstruation." },
        { question: "Hvorfor er man allerede 2 uger henne ved undfangelsen?", answer: "Fordi graviditeten regnes fra sidste menstruation, og ægløsningen først sker omkring dag 14. De første to uger er altså, før du blev gravid. Derfor svarer en fødsel i uge 40 til omkring 38 uger fra undfangelsen." },
        { question: "Hvor mange uger er man gravid normalt?", answer: "En normal graviditet varer 40 uger regnet fra sidste menstruation. De fleste føder mellem uge 37 og 42, og fra uge 37 regnes barnet som fuldbårent." },
        { question: "Hvornår skifter man trimester?", answer: "1. trimester til og med uge 12, 2. trimester fra uge 13 til og med uge 26, og 3. trimester fra uge 27. Værktøjet viser dit trimester ud fra den uge, du er i." },
        { question: "Er beregningen præcis?", answer: "Beregningen antager en regelmæssig cyklus på 28 dage. Brug den termin, du har fået ved scanning eller på fertilitetsklinikken, hvis du kender den. Brug resultatet som vejledende." },
      ],
    },
    "gennemsnit": {
      slug: "gennemsnit",
      title: "Gennemsnitsberegner - beregn gennemsnit og median",
      description: "Indtast en række tal og beregn gennemsnit, median, sum, mindste og største værdi med det samme.",
      metaTitle: "Gennemsnitsberegner - Beregn gennemsnit og median",
      metaDescription: "Gratis gennemsnitsberegner. Indtast tal adskilt med komma eller mellemrum og få gennemsnit, median, sum, min og max. Perfekt til karakterer og målinger.",
      keywords: ["gennemsnitsberegner", "beregn gennemsnit", "median beregner", "middelværdi", "gennemsnit karakterer"],
      ogTitle: "Gennemsnitsberegner - Gennemsnit, median og sum",
      ogDescription: "Indtast tal og beregn gennemsnit, median og sum med det samme.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Gennemsnitsberegner",
      schemaDescription: "Beregn gennemsnit, median, sum, min og max af en række tal.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan beregner jeg et gennemsnit?", answer: "Læg alle tallene sammen og divider med antallet af tal. Eksempel: (12 + 15 + 9) / 3 = 12. Beregneren gør det automatisk, uanset hvor mange tal du indtaster." },
        { question: "Hvad er forskellen på gennemsnit og median?", answer: "Gennemsnittet er summen delt med antallet. Medianen er det midterste tal, når værdierne sorteres. Medianen påvirkes mindre af enkelte meget høje eller lave værdier og er ofte mere retvisende ved fx løn." },
        { question: "Hvordan indtaster jeg tallene?", answer: "Skriv tallene adskilt med komma, mellemrum eller linjeskift, fx '12, 15, 9'. Du kan bruge komma som decimaltegn (3,5) — beregneren forstår begge dele." },
      ],
    },
    "temperatur": {
      slug: "temperatur",
      title: "Temperaturberegner - Celsius, Fahrenheit og Kelvin",
      description: "Omregn hurtigt mellem Celsius, Fahrenheit og Kelvin. Indtast en temperatur og se de andre enheder med det samme.",
      metaTitle: "Temperaturberegner - Omregn Celsius, Fahrenheit og Kelvin",
      metaDescription: "Gratis temperaturberegner. Omregn nemt mellem Celsius, Fahrenheit og Kelvin. Perfekt til opskrifter, vejr og skole. Se formlerne og faste punkter.",
      keywords: ["celsius til fahrenheit", "fahrenheit til celsius", "temperatur omregner", "kelvin til celsius", "temperaturberegner"],
      ogTitle: "Temperaturberegner - Celsius, Fahrenheit og Kelvin",
      ogDescription: "Omregn hurtigt mellem Celsius, Fahrenheit og Kelvin.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Temperaturberegner",
      schemaDescription: "Omregn mellem Celsius, Fahrenheit og Kelvin.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan omregner jeg Fahrenheit til Celsius?", answer: "Træk 32 fra og gang med 5/9: °C = (°F − 32) × 5/9. Eksempel: 98,6 °F = (98,6 − 32) × 5/9 = 37 °C. Beregneren gør det automatisk." },
        { question: "Hvordan omregner jeg Celsius til Fahrenheit?", answer: "Gang med 9/5 og læg 32 til: °F = °C × 9/5 + 32. Eksempel: 20 °C = 20 × 9/5 + 32 = 68 °F." },
        { question: "Hvad er Kelvin?", answer: "Kelvin er den absolutte temperaturskala, hvor 0 K er det absolutte nulpunkt (−273,15 °C). Du omregner fra Celsius ved at lægge 273,15 til: K = °C + 273,15." },
      ],
    },
    "enhedspris": {
      slug: "enhedspris",
      title: "Enhedspris beregner - find den billigste vare",
      description: "35 kr. for 2 kg koster 17,50 kr. pr. kg — 12,5 % billigere end 20 kr. for 1 kg. Sammenlign enhedspris, kilopris og literpris.",
      metaTitle: "Enhedspris: 35 kr. for 2 kg = 17,50 kr. pr. kg",
      metaDescription: "35 kr. for 2 kg koster 17,50 kr. pr. kg, 12,5 % billigere end 20 kr. for 1 kg. Sammenlign to varers kilopris, literpris og stykpris.",
      keywords: ["enhedspris", "kilopris beregner", "literpris", "pris pr enhed", "sammenlign priser vare"],
      ogTitle: "Enhedspris: 35 kr. for 2 kg = 17,50 kr. pr. kg",
      ogDescription: "35 kr. for 2 kg koster 17,50 kr. pr. kg, 12,5 % billigere end 20 kr. for 1 kg. Sammenlign to varers kilopris, literpris og stykpris.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Enhedspris beregner",
      schemaDescription: "Sammenlign to varers pris pr. enhed: 35 kr. for 2 kg koster 17,50 kr. pr. kg, 12,5 % billigere end 20 kr. for 1 kg.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvad er enhedspris?", answer: "Enhedsprisen er prisen pr. enhed — fx pr. kilo, pr. liter eller pr. stk. Den beregnes som prisen divideret med mængden og gør det muligt at sammenligne varer i forskellige størrelser retfærdigt." },
        { question: "Er den store pakke altid billigst?", answer: "Nej. Ofte er den store pakke billigst pr. enhed, men ikke altid — tilbud på små pakker kan gøre dem billigere pr. kilo. Beregneren viser det med det samme." },
        { question: "Kan jeg sammenligne forskellige enheder?", answer: "Nej, begge varer skal måles i samme enhed (fx begge i kg eller begge i liter). Omregn selv, hvis den ene er i gram og den anden i kilo." },
        { question: "Hvilken pakke er billigst pr. kilo i praksis?", answer: "Varen til 35 kr. for 2 kg koster 17,50 kr. pr. kg, mens varen til 20 kr. for 1 kg koster 20,00 kr. pr. kg. Den store pakke er altså 12,5 % billigere pr. enhed, selv om den kun koster 15 kr. mere." },
      ],
    },
    "afkast": {
      slug: "afkast",
      title: "Afkastberegner - beregn ROI og årligt afkast",
      description: "Beregn dit afkast (ROI) og det gennemsnitlige årlige afkast (CAGR) ud fra investeret beløb og værdi i dag.",
      metaTitle: "Afkastberegner - Beregn ROI og årligt afkast (CAGR)",
      metaDescription: "Gratis afkastberegner. Beregn dit afkast (ROI) i procent og kroner samt det årlige afkast (CAGR) ud fra investeret beløb, værdi i dag og antal år.",
      keywords: ["afkastberegner", "beregn afkast", "roi beregner", "årligt afkast", "cagr beregner"],
      ogTitle: "Afkastberegner - Beregn ROI og årligt afkast",
      ogDescription: "Beregn dit afkast (ROI) og det gennemsnitlige årlige afkast.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Afkastberegner",
      schemaDescription: "Beregn afkast (ROI) og årligt afkast (CAGR) ud fra investeret beløb og værdi i dag.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvordan beregner jeg afkast (ROI)?", answer: "Træk det investerede beløb fra værdien i dag, og del med det investerede beløb. Eksempel: (13.000 − 10.000) / 10.000 = 30 %. Beregneren gør det automatisk." },
        { question: "Hvad er årligt afkast (CAGR)?", answer: "CAGR (Compound Annual Growth Rate) er den gennemsnitlige årlige vækstrate. Den gør det muligt at sammenligne investeringer over forskellige perioder. Angiv antal år for at få den beregnet." },
        { question: "Er gebyrer og skat med i beregningen?", answer: "Nej. Beregneren viser bruttoafkastet. Gebyrer, kurtage og skat på gevinst reducerer dit reelle afkast og bør trækkes fra separat." },
      ],
    },
    "loen-konverter": {
      slug: "loen-konverter",
      title: "Lønberegner - timeløn, månedsløn og årsløn",
      description: "Omregn hurtigt mellem timeløn, månedsløn og årsløn. Indtast et beløb og se de andre med det samme.",
      metaTitle: "Timeløn til månedsløn og årsløn: omregn din løn",
      metaDescription: "Omregn timeløn, månedsløn og årsløn ud fra dine ugentlige arbejdstimer. Se bruttoløn pr. time, måned og år for at sammenligne jobtilbud.",
      keywords: ["timeløn til månedsløn", "månedsløn til årsløn", "omregn løn", "lønberegner", "timeløn beregner"],
      ogTitle: "Timeløn til månedsløn og årsløn: omregn din løn",
      ogDescription: "Omregn timeløn, månedsløn og årsløn ud fra dine ugentlige arbejdstimer. Se bruttoløn pr. time, måned og år for at sammenligne jobtilbud.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Lønberegner",
      schemaDescription: "Omregn mellem timeløn, månedsløn og årsløn ud fra ugentlige arbejdstimer.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvordan regner jeg timeløn om til månedsløn?", answer: "Gang timelønnen med antal timer du arbejder om ugen og med 52 uger, og del så med 12. Eksempel: 200 kr/time × 37 timer × 52 / 12 = ca. 32.067 kr om måneden. Beregneren gør det automatisk." },
        { question: "Hvor mange timer er en fuldtidsstilling?", answer: "I Danmark er en fuldtidsstilling typisk 37 timer om ugen. Beregneren bruger som standard 37 timer, men du kan ændre det til dine egne timer." },
        { question: "Er beløbet før eller efter skat?", answer: "Alle beløb er bruttoløn før skat og AM-bidrag. Vil du se din udbetaling efter skat, så brug vores løn efter skat-beregner." },
      ],
    },
    "budget": {
      slug: "budget",
      title: "Rådighedsbeløb",
      description: "Beregn dit månedlige rådighedsbeløb. Træk dine faste udgifter fra din indkomst efter skat og se hvor meget du har tilbage at leve for.",
      metaTitle: "Rådighedsbeløb beregner - Hvad har du tilbage?",
      metaDescription: "Beregn dit rådighedsbeløb. Indtast indkomst og faste udgifter (bolig, transport, mad, lån) og se hvad du har tilbage hver måned. Gratis budgetberegner.",
      keywords: ["rådighedsbeløb", "budget beregner", "månedligt budget", "rådighedsbeløb beregner", "privatøkonomi", "faste udgifter"],
      ogTitle: "Rådighedsbeløb beregner - Se hvad du har tilbage",
      ogDescription: "Beregn dit månedlige rådighedsbeløb. Indkomst minus faste udgifter.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Rådighedsbeløb beregner",
      schemaDescription: "Gratis budgetberegner. Beregn dit månedlige rådighedsbeløb ud fra indkomst og faste udgifter.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvad er et rådighedsbeløb?", answer: "Rådighedsbeløbet er det beløb du har tilbage hver måned, når alle faste udgifter er betalt. Det beregnes som din indkomst efter skat minus faste udgifter som bolig, transport, mad, forsikringer og afdrag på lån." },
        { question: "Hvor stort bør mit rådighedsbeløb være?", answer: "Banker regner ofte med et minimum rådighedsbeløb ved låneansøgninger — typisk omkring 5.000-6.000 kr for en enlig og 8.500-10.000 kr for et par, plus tillæg pr. barn. Jo større rådighedsbeløb, jo bedre buffer til uforudsete udgifter og opsparing." },
        { question: "Hvad tæller med som faste udgifter?", answer: "Faste udgifter er tilbagevendende poster som husleje/boliglån, forsikringer, abonnementer (mobil, streaming, internet), transport, dagligvarer og afdrag på lån. Variable udgifter som ferie og gaver hører ikke med i det faste budget." },
      ],
    },
    "bmi": {
      slug: "bmi",
      title: "BMI Beregner for voksne",
      description: "Beregn dit Body Mass Index (BMI) som voksen og se, hvordan vægt og højde forholder sig til hinanden. BMI-formlen bruger kun vægt og højde.",
      metaTitle: "BMI-beregner for voksne: beregn dit BMI",
      metaDescription: "Beregn BMI for voksne ud fra højde og vægt. Se din vægtkategori og det vægtinterval, der svarer til normalvægt for din højde.",
      keywords: ["bmi beregner", "bmi voksne", "bmi", "body mass index", "beregn bmi", "bmi skala", "vægtinterval", "vægtberegner", "sundhed beregner", "overvægt"],
      ogTitle: "BMI-beregner for voksne: beregn dit BMI",
      ogDescription: "Beregn BMI for voksne ud fra højde og vægt. Se din vægtkategori og det vægtinterval, der svarer til normalvægt for din højde.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "BMI Beregner for voksne",
      schemaDescription: "Gratis BMI-beregner for voksne. Beregn dit Body Mass Index ud fra vægt og højde.",
      schemaCategory: "HealthApplication",
      faqItems: [
      { question: "Hvad er en normal BMI for voksne?", answer: "For voksne ligger BMI normalt mellem 18,5 og 24,9. Under 18,5 regnes som undervægt, 25-29,9 som overvægt, og over 30 som fedme." },
      { question: "Er BMI pålidelig for alle?", answer: "BMI er et nyttigt screeningsværktøj, men har begrænsninger. Meget muskuløse personer kan have høj BMI uden at være overvægtige." },
      { question: "Hvordan beregnes BMI?", answer: "BMI = vægt (kg) / højde² (m). En person på 75 kg og 175 cm har BMI = 75 / 1,75² = 24,5. Formlen justeres ikke for alder." },
      { question: "Hvad er mit vægtinterval for voksne?", answer: "Vægtintervallet for voksne med BMI 18,5-24,9 for en højde på 175 cm er ca. 57-76 kg." },
      { question: "Gælder BMI for børn?", answer: "Denne beregner er kun til voksne (18+). Den beregner råt BMI, men ikke børns percentil. Til børn skal du bruge alders- og kønsspecifikke percentiltabeller." },
      { question: "Hvad kan jeg gøre for at forbedre min BMI?", answer: "Ved overvægt: mere bevægelse og sundere kost. Ved undervægt: hyppige, næringsrige måltider og styrketræning." },
      ],
    },
    "kalorier": {
      slug: "kalorier",
      title: "Kalorieberegner",
      description: kalorierOverskrifter("da").description,
      metaTitle: kalorierOverskrifter("da").metaTitle,
      metaDescription: kalorierOverskrifter("da").metaDescription,
      keywords: ["kalorieberegner", "dagligt kaloriebehov", "TDEE beregner", "BMR beregner", "vægttab kalorier", "makroer beregner", "protein beregner", "kalorieunderskud"],
      ogTitle: kalorierOverskrifter("da").ogTitle,
      ogDescription: "BMR og TDEE ud fra alder, køn, vægt, højde og aktivitet — med makrofordeling.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kalorieberegner",
      schemaDescription: "Beregn BMR, TDEE og makrofordeling ud fra alder, køn, vægt, højde og aktivitetsniveau.",
      schemaCategory: "HealthApplication",
faqItems: kalorierFaqItems("da"),
    },
    "vaegttab": {
      slug: "vaegttab",
      title: "Vægttab Beregner",
      description: vaegttabDa.description,
      metaTitle: vaegttabDa.metaTitle,
      metaDescription: vaegttabDa.metaDescription,
      keywords: ["vægttab beregner", "kalorieunderskud", "tab dig", "kalorier vægttab", "sundt vægttab", "kg pr uge"],
      ogTitle: vaegttabDa.metaTitle,
      ogDescription: vaegttabDa.metaDescription,
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Vægttab Beregner",
      schemaDescription: vaegttabDa.schemaDescription,
      schemaCategory: "HealthApplication",
      faqItems: vaegttabFaqItems("da"),
    },
    "procent": {
      slug: "procent",
      title: "Procentberegner",
      description:
        `Hvad er 10 % af ${PROCENT_DA.tyveFaaHundrede} kr.? Det er ${PROCENT_DA.tyveFaaHundredeSvar} kr. Beregn desuden rabat i procent, procentvis stigning og fald mellem to tal.`,
      metaTitle: "Procentberegner: find procent, rabat og stigning",
      metaDescription: "Beregn procent af et tal: 10 % af 100 er 10. Se rabat, og hvor meget et beløb er steget eller faldet i procent. 1 ud af 6 er 16,7 %.",
      keywords: ["procentberegner", "beregn procent", "procent af", "procentvis stigning", "procentvis ændring", "procentregning"],
      ogTitle: "Procentberegner: find procent, rabat og stigning",
      ogDescription: "Beregn procent af et tal: 10 % af 100 er 10. Se rabat, og hvor meget et beløb er steget eller faldet i procent. 1 ud af 6 er 16,7 %.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Procentberegner",
      schemaDescription: `Beregn 10 % af ${PROCENT_DA.tyveFaaHundrede} kr. = ${PROCENT_DA.tyveFaaHundredeSvar} kr., rabat i procent og procentvis stigning.`,
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvordan beregner jeg procent af et tal?", answer: "Gang tallet med X og divider med 100. Eksempel: 25 % af 200 = 50." },
      { question: "Hvordan beregner jeg procentvis stigning?", answer: "((Ny - Gammel) / Gammel) × 100. Fra 100 til 125 = 25 % stigning." },
      { question: "Hvad er procentpoint vs procent?", answer: "Procentpoint er den absolutte forskel mellem to procenttal, procent er den relative ændring. Renten fra 2 % til 3 % er 1 procentpoint, men 50 % stigning. Regn det ud med procentpointberegneren." },
      { question: "Hvad er forskellen på procentpoint og procent?", answer: procentpointForskelFaqSvar("da") },
      { question: "Hvor mange procentpoint er 1 procent?", answer: "Det afhænger af, hvad du regner fra. 2 % til 3 % er 1 procentpoint og 50 %. 20 % til 21 % er også 1 procentpoint, men kun 5 %. Der er ingen fast sats — procentpoint er altid bare de to tal minus hinanden." },
      { question: "Hvorfor stiger en rente 0,25 procentpoint hver gang?", answer: "Fordi Nationalbanken hæver den i skridt af 0,25 procentpoint. Hver hævning er 0,25 procentpoint uanset det niveau, den ligger på — men den procentvise stigning bliver mindre for hver hævning, fordi den regnes på et større tal." },
      { question: "Hvordan lægger jeg procent til?", answer: "Gang med (1 + procent/100). Læg 20 % til 150: 150 × 1,20 = 180. Regn det ud i feltet «Læg til / træk fra» ovenfor." },
      { question: "Hvordan regner man procent i Excel?", answer: `Skriv =A1/B1*100, hvis du vil have procent direkte, og =A1*B1/100, hvis du vil have X procent af et tal. Et fald fra ${PROCENT_DA.normalPris} kr til ${PROCENT_DA.nedsatPris} kr er =(B1-A1)/A1*100 = ${PROCENT_DA.forskel} %. Formater cellen som procent, hvis du ikke skriver *100.` },
      { question: "Hvordan regner man procentforskellen mellem to tal?", answer: `Forskellen er ((nyt tal - gammelt tal) / gammelt tal) × 100. Går en pris fra ${PROCENT_DA.normalPris} kr til ${PROCENT_DA.nedsatPris} kr, er faldet (${PROCENT_DA.nedsatPris} - ${PROCENT_DA.normalPris}) / ${PROCENT_DA.normalPris} = ${PROCENT_DA.forskel} %.` },
      { question: "Hvor stor er rabatten i procent?", answer: `Rabatten er (pris før rabat - pris efter rabat) / pris før rabat × 100. Er en vare på ${RABAT_DA.normalPris} kr. sat ${RABAT_DA.nedsat} kr. ned, er rabatten ${RABAT_DA.nedsat} / ${RABAT_DA.normalPris} = ${RABAT_DA.rabat} %.` },
      { question: "Hvordan regner man rabat i procent?", answer: `Det er tre trin: find forskellen mellem de to priser, del forskellen med den oprindelige pris, og gang med 100. Del med prisen FØR nedsættelsen, ikke med den du betaler — ${RABAT_DA.nedsat} kr. er ${RABAT_DA.modNy} % af den pris, men rabatten er ${RABAT_DA.rabat} %. Har du i stedet en rabatsats, er den nye pris beløb × (1 - sats ÷ 100): ${RABAT_DA.satsBelob} kr. med ${RABAT_SATS_UDLAET} % rabat koster ${RABAT_DA.satsBetaler} kr.` },
      { question: "Hvad er 10 procent af 500?", answer: "10 procent af 500 er 50, fordi du deler 500 med 10. Reglen er altid tallet delt med 10." },
      { question: "Hvad er 10 procent af 1.600?", answer: `10 procent af ${PROCENT_DA.tyveFaaHundrede} er ${PROCENT_DA.tyveFaaHundredeSvar}, fordi du deler ${PROCENT_DA.tyveFaaHundrede} med 10. Det er samme regel som 10 procent af 500 = 50.` },
      { question: "Hvad er 10 procent af 100?", answer: "Svaret er 10. Del tallet med 10, eller gang det med 0,10." },
      { question: "Hvad er 1 ud af 6 i procent?", answer: "1 ud af 6 er 1 ÷ 6 × 100 = 16,7 procent. Samme regel gælder for alle brøker: del tælleren med nævneren, og gang med 100." },
      { question: "Hvad er 1/7, 1/8 og 1/12 i procent?", answer: "1/7 er 14,3 procent, 1/8 er 12,5 procent, og 1/12 er 8,3 procent. Brøkberegneren viser andre brøker som decimaltal og procent." },
      { question: "Hvad er 1 procent af 50?", answer: "1 procent af 50 er 0,5, fordi 50 ÷ 100 = 0,5." },
      { question: "Hvorfor er 10 procent af 75 ikke et helt tal?", answer: "Fordi 75 ikke kan deles lige med 10. 10 procent af 75 er 7,5, og kommaet er korrekt — 10 procent af 80 ville være 8." },
      ],
    },
    "kvadratmeter": {
      slug: "kvadratmeter",
      title: "Kvadratmeterberegner",
      description: `Et rum på ${kvadratmeterEksempelAreal("da")}. Arealet er længde × bredde, så ${kvadratmeterEksempelProdukt("da")}. Skriv pris pr. m², og værktøjet regner prisen på dit gulv, dine fliser eller din maling.`,
      metaTitle: "Kvadratmeter: sådan beregner du m² (længde × bredde)",
      metaDescription: `Hvordan beregner man kvadratmeter? Gang længde med bredde: ${kvadratmeterEksempelProdukt("da")}. Beregn også cirkel, trekant og trapez, og se pris pr. m².`,
      keywords: ["kvadratmeterberegner", "beregn kvadratmeter", "areal beregner", "m2 beregner", "beregn areal", "rum størrelse"],
      ogTitle: "Kvadratmeter: sådan beregner du m² (længde × bredde)",
      ogDescription: `Hvordan beregner man kvadratmeter? Gang længde med bredde: ${kvadratmeterEksempelProdukt("da")}. Beregn også cirkel, trekant og trapez, og se pris pr. m².`,
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Kvadratmeterberegner",
      schemaDescription: `Beregn kvadratmeter: ${kvadratmeterEksempelAreal("da")}. Areal af rektangel, cirkel, trekant og trapez med pris pr. m².`,
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvordan beregner jeg kvadratmeter?", answer: kvadratmeterFaqSvar("da").grundregel! },
      { question: "Hvordan regner man kvadratmeter ud?", answer: kvadratmeterFaqSvar("da").metode! },
      { question: "Hvor mange m² er et værelse på 3 x 4 meter?", answer: kvadratmeterFaqSvar("da").vaerelse! },
      { question: "Hvor meget koster 20 m² gulv?", answer: kvadratmeterFaqSvar("da").gulvpris! },
      { question: "Hvad er forskellen på m² og m?", answer: "Meter måler længde. Kvadratmeter måler areal/flade." },
      { question: "Omregning?", answer: kvadratmeterFaqSvar("da").omregning! },
      { question: "Hvad koster gulv pr. m²?", answer: kvadratmeterFaqSvar("da").materialer! },
      { question: "Hvordan regner man m² ud for en cirkel?", answer: "Arealet er π × radius × radius. En cirkel med radius 2 m er π × 2 × 2 ≈ 3,1416 × 4 ≈ 12,57 m²." },
      { question: "Hvad er forskellen på kvm og m²?", answer: "Ingen. Kvm er en forkortelse for kvadratmeter, og m² er symbolet. 1 kvm er 1 m²." },
      { question: "Hvordan beregner jeg arealet af et rum, der ikke er firkantet?", answer: "Del rummet i rektangler, regn hvert for sig, og læg sammen. Et L-formet rum på 5 × 4 m og 2 × 3 m er 20 + 6 = 26 m²." },
      { question: "Hvor mange m² er en tønde land?", answer: `En tønde land er 14.000 kvadratalen, altså ${TONDE_LAND_I_M2.toLocaleString("da-DK", { maximumFractionDigits: 0 })} m² eller cirka 0,55 hektar. Enheden blev afskaffet i 1907, men står stadig i ældre skøder og matrikelkort.` },
      { question: "Hvor mange m² er en kvadratalen?", answer: `En kvadratalen er én alen i anden. Den danske alen er 0,627707 m, så én kvadratalen er cirka ${KVADRATALEN_I_M2.toLocaleString("da-DK", { maximumFractionDigits: 3 })} m². En tønde land er 14.000 af dem.` },
      { question: "Hvor mange tønde land er en hektar?", answer: `En hektar er 10.000 m², altså cirka ${omregnAreal(1, "hektar", "tonder-land").toLocaleString("da-DK", { maximumFractionDigits: 2 })} tønde land.` },
      { question: "Hvor kommer arealet fra?", answer: "Når du slår en adresse op, henter vi boligareal, antal værelser og byggeår fra BBR (Bygnings- og Boligregistret) og grundarealet fra matriklen via Datafordeleren. For lejligheder bruges den konkrete lejligheds areal. BBR-arealet er målt til ydersiden af ydervæggene, så det er typisk lidt større end dine indvendige mål. Vi gemmer ikke adressen." },
      ],
    },
    "alder": {
      slug: "alder",
      title: "Aldersberegner",
      description: "Hvor gammel er du præcist? Født 15. marts 1990 er du {ALDER} pr. {DATO}. Indtast din fødselsdato, så tæller vi hele år, måneder og dage.",
      metaTitle: "Aldersberegner: født 15. marts 1990 = {AAR} år",
      metaDescription: "Hvor gammel er du præcist? Født 15. marts 1990 = {ALDER} pr. {DATO}. Beregn alder i år, måneder, uger og dage.",
      keywords: ["aldersberegner", "beregn alder", "hvor gammel er jeg", "præcis alder", "alder i dage", "hvor mange dage har jeg levet", "hvor mange dage har jeg været i live", "hvor gammel er jeg i dage", "stjernetegn"],
      ogTitle: "Aldersberegner: født 15. marts 1990 = {AAR} år",
      ogDescription: "Fødselsdato til i dag: alder i år, måneder, uger og dage. Eksempel: født 15. marts 1990 = {ALDER}.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Aldersberegner",
      schemaDescription: "Beregn din alder i år, måneder, uger og dage ud fra din fødselsdato.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvor gammel er jeg præcist?", answer: "Født 15. marts 1990 er du {ALDER} pr. {DATO}. Indtast din egen fødselsdato for at få alderen i år, måneder og dage." },
      { question: "Hvordan beregnes min alder?", answer: "Vi tæller hele år, måneder og dage fra din fødselsdato til i dag." },
      { question: "Hvor gammel er jeg i dage?", answer: "Alderen i dage er antallet af dage mellem fødselsdatoen og i dag. Eksempel: født 15. marts 1990 er der gået {DAGE} pr. {DATO}." },
      { question: "Stjernetegn?", answer: "Dit stjernetegn bestemmes af din fødselsdato. Der er 12 stjernetegn." },
      { question: "Hvor gammel er jeg, hvis jeg er født i 2007?", answer: "Et fødselsår giver to aldre, fordi fødselsdagen ikke altid er nået: født 1. januar 2007 er du den ældste i dit år, født 31. december den yngste. Derfor står der en alder fra og en alder til for hvert år i tabellen på siden, og dage-levet-tallet går fra {DAGE2007} pr. {DATO}." },
      { question: "Hvordan beregner jeg alder i Excel?", answer: "Med DATEDIF. Har fødselsdatoen i A1 og den dato, du vil regne til, i B1, er =DATEDIF(A1;B1;\"Y\") hele år, =DATEDIF(A1;B1;\"M\") måneder og =DATEDIF(A1;B1;\"D\") dage. Født 15. marts 1990 til {DATO} giver {AAR}, {MAANEDER_IALT} og {DAGE_TAL}. Vil du hele alderen i én celle: =DATEDIF(A1;B1;\"Y\")&\" år, \"&DATEDIF(A1;B1;\"YM\")&\" måneder og \"&DATEDIF(A1;B1;\"YD\")&\" dage\". Dansk Excel bruger semikolon." },
      { question: "Kan jeg beregne min alder ud fra CPR-nummeret?", answer: "Ja, men skriv fødselsdatoen ind som en rigtig dato først. CPR'ens seks første cifre er DDMMYY, og hos kvinder er dagen 40 tal højere — så 41. maj er 1. maj. Er der kun en fødselsdato, du regner til, sætter du B1 til =I2(), så Excel regner til dagens dato hver dag." },
      { question: "Kan jeg beregne alder mellem to datoer?", answer: "Ja. Værktøjet har to felter: fødselsdato og 'Beregn alder pr. dato'. Udfylder du begge, tæller det hele år, måneder og dage frem til den dato, du vælger — født 15. marts 1990 giver 20 år, 1 måned og 16 dage pr. 1. maj 2010." },
      { question: "Hvor gammel var jeg den 1. maj 2010?", answer: "Født 15. marts 1990 var du 20 år, 1 måned og 16 dage den 1. maj 2010. Sæt 'Beregn alder pr. dato' til den dato, du vil se alderen på." },
      { question: "Skudår?", answer: "Ja, beregneren tager højde for skudår og varierende månedslængder." },
      { question: "Hvor mange dager har jeg levet?", answer: "Født 15. marts 1990 er der gått {DAGE} pr. {DATO}. Det svarer til {UGER} hele uker og {MAANEDER} måneder, og til {TIMER} timer — 24 pr. døgn, aldrig 23 eller 25. Skriv fødselsdatoen i værktøjet, så får du dit eget tal." },
      { question: "Hvor mange dager har jeg været i live?", answer: "Det er samme spørgsmål som 'hvor mange dage har jeg levet': antallet af kalenderdage siden din fødselsdato. Født 15. marts 1990 har du været i live {DAGE} pr. {DATO}, hvilket er {TIMER} timer. Dagene tælles i kalenderdage, så et døgn hvor uret stilles en time stadig tæller som 1 dag." },
      ],
    },
    "dato": {
      slug: "dato",
      title: "Beregn antal dage mellem to datoer",
      description: "Vælg en startdato og en slutdato. Se straks antal dage, hele uger, ca. måneder, arbejdsdage, helligdage og weekenddage mellem datoerne.",
      metaTitle: "Dageberegner: dage mellem datoer og dage til jul",
      metaDescription: "Tæl dage, uger og hverdage mellem to datoer, eller se hvor mange dage der er til jul, nytår og sommerferie. Gratis og uden login.",
      keywords: ["datoberegner", "antal dage mellem to datoer", "dage mellem datoer", "beregn dage", "arbejdsdage beregner", "helligdage 2026", "tilføj dage til dato", "dato kalkulator", "hvor mange dage er der til", "dage tilbage i året"],
      ogTitle: "Dageberegner: dage mellem datoer og dage til jul",
      ogDescription: "Tæl dage, uger og hverdage mellem to datoer, eller se hvor mange dage der er til jul, nytår og sommerferie. Gratis og uden login.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Datoberegner",
      schemaDescription: "Beregn antal dage mellem to datoer, hele uger, ca. måneder, arbejdsdage og helligdage.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvordan beregner jeg dage mellem to datoer?", answer: "Vælg start- og slutdato. Beregneren viser dage, hele uger, ca. måneder, arbejdsdage, helligdage og weekenddage." },
      { question: "Tæller beregneren arbejdsdage korrekt?", answer: `Ja. Arbejdsdage er mandag-fredag undtagen de offentlige helligdage: ${helligdagsnavne(2026, "da")}. Nytårsaften er heller ikke en arbejdsdag. Store bededag blev afskaffet som helligdag i 2024.` },
      { question: "Hvilke helligdage bruger beregneren?", answer: `De ${getHelligdage(2026, "da").length} danske helligdage: ${helligdagsnavne(2026, "da")}. Påskedagen beregnes af den gregorianske algoritme og kan derfor ligge mellem 22. marts og 25. april, og de tre dage efter påsken — kristi himmelfartsdag, pinsedag og 2. pinsedag — følger med, så de ligger altid på hver sin faste ugedag: torsdag, søndag og mandag.` },
      { question: "Kan jeg trække dage fra?", answer: "Ja! Indtast et negativt tal for at gå tilbage i tid." },
      { question: "Skudår?", answer: "Ja, beregneren håndterer skudår korrekt." },
      { question: "Hvordan beregner jeg dage mellem to datoer i Excel?", answer: "Med =B1-A1. Har startdatoen i A1 og slutdatoen i B1, trækker formlen den korte forskel: 1. januar 2026 til 1. januar 2027 er 365 dage. =DATEDIF(A1;B1;\"d\") giver præcis det samme tal, og med \"m\" får du hele måneder (15. marts 2026 til 25. september 2026 er 194 dage og 6 hele måneder) og med \"y\" hele år. Dansk Excel bruger semikolon." },
      { question: "Kan Excel tælle dage mellem datoer?", answer: "Ja, og det er to formler: =B1-A1 er den korte, mens =DATEDIF(A1;B1;\"d\") tæller i dage, \"m\" i måneder og \"y\" i år. DATEDIF er et skjult navn, så det står ikke i formelassistenten, men virker i alle Excel-versioner. Vil du have arbejdsdage og helligdage med, gør datoberegneren det samme." },
      { question: "Hvor mange dage er der i en måned?", answer: "Mellem 28 og 31 dage. Februar er kortest med 28 dage (29 i skudår), og januar, marts, maj, juli, august, oktober og december har alle 31. En måned har i gennemsnit 30,44 dage, fordi et år gennemsnitligt har 365,2425 dage fordelt på 12 måneder." },
      { question: "Hvordan tæller jeg dage i en måned i Excel?", answer: "Sæt månedens første dag i A1 og første dag i næste måned i B1, så giver =B1-A1 månedens længde: 1. februar 2026 til 1. marts 2026 er 28 dage. Skriv ikke månedens sidste dag — giver du B1 = 28. februar, får du 27, fordi Excel tæller forskellen i hele døgn. =DATEDIF(A1;B1;\"d\") giver samme tal." },
      { question: "Hvor mange dage er der i et år?", answer: "365 dage, eller 366 i et skudår — et år er skudår hvis det er deleligt med 4, med undtagelse af de hundredeårhundreder der ikke er delelige med 400. 365 dage er 52,1 uger, så et kalenderår er altid lidt mere end 52 uger." },
      { question: "Hvor mange arbejdsdage er der i en måned?", answer: "Det afhænger af måneden og af hvilke helligdage der falder i den. En måned med 31 dage har typisk 21 eller 23 arbejdsdage, og en måned med 30 dage typisk 20 eller 21. Tabellen ovenfor viser det præcise tal for hver måned, og hele årets sum står under den." },
      { question: "Hvor mange dage er der fra påske til pinse?", answer: PINSE_FRA_PAASKE_DA },
      { question: "Hvor mange dage er der i pinsen?", answer: PINSE_PERIODE_DA_TEKST },
      ],
    },
    "pace": {
      slug: "pace",
      title: "Løbetidsberegner - beregn tempo og holdtider",
      description: "Beregn tempo i minutter pr. kilometer, løbetid ud fra tempo og holdtider for hver kilometer. Til løb, cykling og triatlon.",
      metaTitle: "Løbetidsberegner: 5 km på 25 min = 5:00 pr. km",
      metaDescription: "Gratis løbetidsberegner. Beregn tempo pr. kilometer, løbetid ud fra tempo og holdtider for hver kilometer. 5 km på 25 min er 5:00 pr. km.",
      keywords: ["løbetidsberegner", "pace beregner", "pace tid beregner", "km tid beregner", "marathon tid beregner", "halvmarathon tid beregner", "ironman tid beregner", "triathlon tid beregner", "cykel tid beregner", "tempo pr kilometer", "holdtider"],
      ogTitle: "Løbetidsberegner: 5 km på 25 min = 5:00 pr. km",
      ogDescription: "Beregn tempo pr. kilometer, løbetid ud fra tempo og holdtider for hver kilometer.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Løbetidsberegner",
      schemaDescription: "Beregn tempo i minutter pr. kilometer, løbetid ud fra tempo og holdtider for hver kilometer.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvordan beregner jeg tempo på en distance?", answer: "Del løbetiden med distancen. 5 km på 25 minutter er 25 divideret med 5 = 5 minutter pr. kilometer, altså 5:00 pr. km. Samme regel for alle distancer." },
      { question: "Hvordan regner jeg løbetiden ud fra tempoet?", answer: "Gang distancen med tempoet. 5 km ved 5:00 pr. kilometer er 5 gange 5:00 = 25 minutter. Vælg 'Løbetid fra tempo' i værktøjet, så får du holdtiderne for hver kilometer." },
      { question: "Hvad er et godt tempo for en halvmaraton?", answer: distanceEksempelFaqSvar("halvmaraton", "da") + " Hvad der er godt for dig, afhænger af din træning og din målsætning." },
      { question: "Hvad er et godt tempo for en marathon?", answer: distanceEksempelFaqSvar("maraton", "da") + " Hvad der er godt for dig, afhænger af din træning og din målsætning." },
      { question: "Hvad er et godt tempo på 10 km?", answer: distanceEksempelFaqSvar("tiaaenkilometer", "da") + " Hvad der er godt for dig, afhænger af din træning og din målsætning." },
      { question: "Hvad er holdtider, og hvorfor summerer de ikke helt?", answer: "Holdtider er den tid hver kilometer tager. Værktøjet lægger afrundingen i den sidste kilometer, så holdtiderne summerer til præcis den løbetid, du har indtastet." },
      { question: "Kan jeg bruge værktøjet til cykling og triatlon?", answer: "Ja. Værktøjet regner i minutter pr. kilometer, så samme tempo kan bruges til løb, cykling, kajak og rulletræning." },
      { question: "Hvor lang tid tager et Ironman?", answer: triatlonTotalFaqSvar("da") },
      { question: "Hvor stor en del af et Ironman er cyklen?", answer: triatlonCykelAndelFaqSvar("da") },
      ],
    },
    "tidsberegner": {
      slug: "tidsberegner",
      title: "Tidsberegner",
      description: "Beregn hvor lang tid der går mellem to klokkeslæt – i timer, minutter og decimaltimer. Træk en pause fra.",
      metaTitle: "Tidsberegner: timer og minutter mellem klokkeslæt",
      metaDescription: "Beregn tiden mellem to klokkeslæt, træk pausen fra og få svaret i timer, minutter og decimaltimer til timesedlen. Gratis og uden login.",
      keywords: ["tidsberegner", "timer mellem tidspunkter", "arbejdstid beregner", "tid beregner", "timer og minutter", "timeregistrering"],
      ogTitle: "Tidsberegner: timer og minutter mellem klokkeslæt",
      ogDescription: "Beregn tiden mellem to klokkeslæt, træk pausen fra og få svaret i timer, minutter og decimaltimer til timesedlen. Gratis og uden login.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Tidsberegner",
      schemaDescription: "Gratis tidsberegner. Beregn tidsrum mellem to klokkeslæt eller mellem to datoer, og se resultatet i timer, minutter, dage, arbejdsdage og decimaltimer.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvor lang tid er der mellem to klokkeslæt?", answer: "Sæt start- og sluttidspunkt i feltet ovenfor. 08:30 til 16:45 er 8 timer og 15 minutter. Er sluttidspunktet tidligere end starttidspunktet, regner beregneren automatisk dagen efter, så 22:00 til 06:00 er 8 timer." },
      { question: "Hvad er 08:30 til 16:45 i timer og minutter?", answer: "8 timer og 15 minutter. Det er netop det eksempel, der står i beskrivelsen af denne side, og det står i tabellen ovenfor." },
      { question: "Hvordan beregner jeg arbejdstid?", answer: "Indtast mødetidspunkt og fyraftenstid, og træk en frokostpause fra. En arbejdsdag fra 08:00 til 16:00 er 8 timer, mens 09:00 til 17:00 med 30 minutters pause er 7 timer og 30 minutter." },
      { question: "Kan jeg trække en pause fra?", answer: "Ja. Angiv pausen i minutter under 'Fratræk pause', så trækkes den fra, før timer, minutter og decimaltimer vises." },
      { question: "Hvad er decimal timer?", answer: "1,5 timer = 1 time og 30 minutter. Bruges til timeregistrering. 08:30 til 16:45 er 8,25 timer." },
      { question: "Tid over midnat?", answer: "Ja, beregneren håndterer tid over midnat automatisk. 22:00 til 06:00 er 8 timer og 0 minutter." },
      { question: "Hvordan beregner jeg tid mellem to klokkeslæt i Excel?", answer: "Sæt starttidspunktet i A1 og sluttidspunktet i B1 som rigtige klokkeslæt. =B1-A1 giver 08:30 til 16:45 som 8 timer og 15 minutter, =(B1-A1)*24 giver 8,25 decimaltimer, og =(B1-A1)*24*60 giver 495 minutter. Dansk Excel bruger semikolon som skilletegn." },
      { question: "Hvorfor får jeg et negativt tal i Excel?", answer: "Fordi Excel trækker sluttiden fra starttiden uden at vide, at nattetimen slutter næste dag. 22:00 til 06:00 giver derfor -0,67 døgn. Brug =MOD(B1-A1;1)*24, så tager den de 24 timer med igen og viser 8 timer — præcis som beregneren gør." },
      { question: "Hvordan beregner jeg tempo i minutter pr. kilometer?", answer: "Del løbetiden i minutter med distancen i kilometer. 5 km på 25 minutter giver 25 ÷ 5 = 5:00 pr. kilometer, og en halvmarathon på 1 time og 45 minutter giver 4:59 pr. kilometer." },
      { question: "Hvad er et godt tempo for et maraton?", answer: "Det afhænger af tiden: 3 timer og 30 minutter på 42,2 km er 4:59 pr. kilometer. Vil du i stedet finde distancen, deler du tiden med tempoet, så 2 timer ved 5:00 pr. kilometer bliver 24 km." },
      { question: "Hvordan regner man minutter om til timer?", answer: "Del minutter med 60. 90 minutter ÷ 60 = 1,50 timer, altså 1 time og 30 minutter. Den anden vej er timer × 60 = minutter, så 7,5 timer × 60 = 450 minutter." },
      { question: "Hvor mange timer er der i et år?", answer: timerIPeriodeFaqSvar("aar", "da") },
      { question: "Hvor mange timer er der i en uge?", answer: timerIPeriodeFaqSvar("uge", "da") },
      { question: "Hvad er 300 minutter i timer?", answer: "300 minutter ÷ 60 = 5,00 timer, altså 5 timer og 0 minutter. 1000 minutter er 16 timer og 40 minutter, og 1500 minutter er 25 timer." },
      { question: "Hvad er 1 time og 30 minutter i decimaltimer?", answer: "1 time og 30 minutter er 90 minutter, og 90 ÷ 60 = 1,50 decimaltimer. Samme regel som værktøjet bruger: minutter ÷ 60 = timer." },
      { question: "Hvor mange minutter er der på et døgn?", answer: "Der er 1.440 minutter på et døgn: 24 timer × 60 minutter. Et døgn er også 86.400 sekunder (1.440 × 60)." },
      { question: "Hvor mange sekunder er 8 timer?", answer: "8 timer er 28.800 sekunder: 8 × 60 × 60. En time er 3.600 sekunder." },
      { question: "Hvor lang tid er der til et bestemt klokkeslæt?", answer: "Sæt det nuværende klokkeslæt som start og målet som slut. Er klokken 14:20, og du skal være der 17:05, er der 2 timer og 45 minutter. Ligger målet efter midnat, regner beregneren automatisk over døgnskiftet." },
      { question: "Hvordan lægger jeg to tidsrum sammen?", answer: "Læg minutterne sammen og del med 60 igen. 8 timer og 15 minutter + 5 timer og 15 minutter er 495 + 315 = 810 minutter, og 810 ÷ 60 = 13,50 timer, altså 13 timer og 30 minutter. I Excel er det =(B1-A1)*24+(D1-C1)*24, og en pause trækkes fra i timer med -(E1+E2), fordi =(B1-A1)*24 ikke kender en frokostpause." },
      { question: "Hvorfor bliver summen forkert når jeg har en pause?", answer: "En pause skal trækkes fra FØR de to tidsrum lægges sammen. En pause på 90 minutter er mere end én time, så 09:00-17:00 med 90 minutters pause er 390 minutter — ikke 480. Trækker du den fra efter summeringen får du enten et negativt tal eller dobbelt så mange minutter." },
      ],
    },
    "tidszone": {
      slug: "tidszone",
      title: "Tidszoneberegner",
      description: "Omregn tid mellem tidszoner og se hvad klokken er i andre lande.",
      metaTitle: "Tidszoner: Danmark er CET (UTC+1), sommertid CEST (UTC+2)",
      metaDescription: "Hvilken tidszone er Danmark i? CET (UTC+1), sommertid CEST (UTC+2). Se tidsforskel til 25 byer, fx 06 i New York, når den er 12 her.",
      keywords: ["tidszoneberegner", "tidszone omregner", "hvad er klokken i", "tidsforskel", "konverter tid", "world clock", "hvad er klokken i usa når den er 21 i danmark", "hvad er klokken i usa når den er 14 i danmark", "hvad er klokken i usa når den er 16 i danmark", "hvad er klokken i usa miami", "hvad er klokken i usa florida", "klokken i usa california", "klokken i usa boston", "hvad er klokken i colorado usa", "hvad er klokken i usa texas", "hvad er klokken i arizona usa"],
      ogTitle: "Tidszoner: Danmark er CET (UTC+1), sommertid CEST (UTC+2)",
      ogDescription: "Tidsforskel til 25 byer plus gratis omregning mellem alle tidszoner.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Tidszoneberegner",
      schemaDescription: "Gratis tidszoneberegner. Omregn tid mellem tidszoner.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Tidsforskel Danmark-USA?", answer: "New York: -6 timer. Los Angeles: -9 timer." },
      { question: "Sommertid i Danmark?", answer: "Sidste søndag i marts til sidste søndag i oktober. UTC+2 sommer, UTC+1 vinter." },
      { question: "Hvad er UTC?", answer: "Coordinated Universal Time - den internationale tidsstandard." },
      { question: "Internationale møder?", answer: "Find et tidspunkt der passer i alle tidszoner." },
      { question: "Hvad er klokken i Thailand, Tyrkiet, Canada og Spanien, når det er 12 i Danmark?", answer: "I dansk sommertid er det 17 i Bangkok, 13 i Istanbul og 06 i Toronto, mens Madrid følger Danmark og også viser 12. I vintertid er det 18, 14 og 06. Tabellen viser alle 25 byer for både dansk vinter- og sommertid." },
      { question: "Hvorfor er der forskel på tidsforskellen om sommeren?", answer: "Byer der skifter samtidig med Danmark, fx Madrid, har altid samme klokkeslæt. Byer der ikke bruger sommertid, fx Bangkok, ligger en time tidligere, når Danmark har somertid." },
      { question: "Hvad er tidsforskellen til Japan, Thailand og Tyrkiet?", answer: "Japan er 7 timer frem, Thailand 6 timer frem og Tyrkiet 2 timer frem i dansk sommertid. I vintertid er det 8, 7 og 3 timer. Tabellen med de ti lande viser både vinter- og sommertid." },
      { question: "Hvad er klokken i USA, når det er 21 i Danmark?", answer: "15 i New York, 14 i Chicago og 12 i Los Angeles. USA ligger 6, 7 og 9 timer bagud Danmark på 337 af årets 365 dage. USA skifter anden søndag i marts og første søndag i november, mens Danmark skifter sidste søndag i marts og sidste søndag i oktober, så i de 28 dage hvor USA står på sommertid mens Danmark står på vintertid, ligger byerne en time tættere på. Tabellen viser klokken i USA for alle fire tidspunkter." },
      { question: "Hvordan regner jeg tidsforskel ud i Excel?", answer: "Sæt tiderne i to celler og brug =B1-A1, eller =(B1-A1)*24 hvis cellerne ikke er formateret som Tid. Hvis sluttidspunktet er tidligere på døgnet end starttidspunktet, lægger du =B1-A1+(B1&lt;A1) til, så et skifte over midnat ikke giver et negativt svar." },
      { question: "Hvad er klokken i Florida, Texas og Californien, når det er 12 i Danmark?", answer: "Florida er 06, Texas 05 og Californien 03, fordi Florida ligger i Eastern Time som New York, mens Texas ligger i Central Time som Chicago og Californien i Pacific Time som Los Angeles. USA har fire tidszoner: Eastern 6 timer bagud, Central 7, Mountain 8 og Pacific 9." },
      { question: "Hvorfor ligger Phoenix en time bagud Denver om sommeren?", answer: "Phoenix ligger i Mountain Time som Denver, men Arizona undtaget fra sommertid siden 1967. Når Danmark går på sommertid flytter Denver sig med og står på 04 hele året, mens Phoenix står på 04 vinter og 03 sommer. Det er den eneste af de ni stater i tabellen, hvor de to kolonner ikke er ens." },
      ],
    },
    "afstand-mellem-adresser": {
      slug: "afstand-mellem-adresser",
      title: "Afstand mellem to adresser",
      description: "Find kørselsafstanden mellem to danske adresser i km.",
      metaTitle: "Afstandsberegner: km mellem to adresser i Danmark",
      metaDescription: "Beregn afstand mellem to adresser i Danmark. Se kørselsafstand i km, færger og betalingsbroer samt tur-retur og pr. år.",
      keywords: [
        "afstand mellem to adresser",
        "beregn afstand mellem adresser",
        "kørselsafstand beregner",
        "afstand beregner adresse",
        "hvor langt er der mellem",
      ],
      ogTitle: "Afstandsberegner: km mellem to adresser i Danmark",
      ogDescription: "Beregn afstand mellem to adresser i Danmark. Se kørselsafstand i km, færger og betalingsbroer samt tur-retur og pr. år.",
      category: "Praktisk",
      breadcrumbCategory: "Praktisk",
      breadcrumbCategoryHref: "/kategori/praktisk",
      schemaName: "Afstandsberegner",
      schemaDescription: "Beregn kørselsafstanden mellem to danske adresser.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        {
          question: "Hvordan beregnes afstanden?",
          answer: `Vi spørger en kortberegner om den korteste bilrute mellem de to adresser. Adresserne slås op hos Adressevælger fra Klimadatastyrelsen, og ruten hentes fra en OpenStreetMap-baseret ruteberegner. Vi gemmer ikke dine adresser. ${ruteCacheSætning()}`,
        },
        {
          question: "Hvorfor får jeg to afstande, når ruten krydser en færge?",
          answer: "Så findes der to veje: den korte uden færge og den med færge. Værktøjet viser dem begge, fordi en bil uden bil på trailer ikke kan vælge frit. Vælg den med færge, hvis du faktisk skal sejles.",
        },
        {
          question: "Er afstanden luftlinje eller kørsel?",
          answer: "Kørsel. Værktøjet viser bilrutens længde ad vej, som næsten altid er længere end luftlinjen mellem de to adresser.",
        },
        {
          question: "Hvordan finder jeg køretiden?",
          answer: "Under afstanden står en anslået køretid, hvis vi ved, at ruten ikke bruger færge. Kender du din gennemsnitsfart, så del afstanden med den: 120 km ved 80 km/t i snit er 1,5 timer. Fartberegneren regner det for dig.",
        },
        {
          question: "Kan jeg bruge afstanden til kørselsfradraget?",
          answer: "Ja. Kørselsfradrag-beregneren bruger præcis samme afstand, så du kan lægge den videre ind i dit fradrag. Skat bruger den normale transportvej, så vælg den kortere rute, hvis din vej ikke kræver en færge.",
        },
      ],
    },
    "rejsebudget": {
      slug: "rejsebudget",
      title: "Rejsebudget Beregner",
      description: "Beregn dit rejsebudget til populære destinationer.",
      metaTitle: "Rejsebudget Beregner - Hvad koster en ferie?",
      metaDescription: "Beregn dit rejsebudget til populære destinationer. Se estimerede udgifter til fly, hotel, mad og oplevelser. Gratis rejsebudget beregner.",
      keywords: ["rejsebudget beregner", "hvad koster en ferie", "ferie budget", "rejse pris", "feriebudget", "rejseudgifter"],
      ogTitle: "Rejsebudget Beregner",
      ogDescription: "Beregn dit samlede rejsebudget med fly, hotel, mad og oplevelser.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Rejsebudget Beregner",
      schemaDescription: "Gratis rejsebudget beregner.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad koster en uges ferie i Sydeuropa?", answer: "Typisk 5.000-8.000 DKK pr. person for en standardrejse." },
      { question: "Hvornår er det billigst at rejse?", answer: "Lavsæson: januar-marts og november for Sydeuropa." },
      { question: "Rejseforsikring?", answer: "Ja, altid. Det blå EU-sygesikringskort dækker kun offentlig behandling i EU." },
      { question: "Spare på rejsebudgettet?", answer: "Book i god tid, vær fleksibel med datoer, spis lokalt." },
      ],
    },
    "bryllup": {
      slug: "bryllup",
      title: "Bryllupsbudget Beregner",
      description: "Beregn dit bryllupsbudget. Se udgifter til venue, mad, fotograf.",
      metaTitle: "Bryllupsbudget Beregner - Hvad koster et bryllup?",
      metaDescription: "Beregn dit bryllupsbudget. Se udgifter til venue, mad, fotograf, musik, kjole og ringe. Gennemsnitlige danske bryllupspriser 2026.",
      keywords: ["bryllupsbudget", "hvad koster et bryllup", "bryllup pris", "bryllup beregner", "bryllup udgifter"],
      ogTitle: "Bryllupsbudget Beregner",
      ogDescription: "Beregn dit samlede bryllupsbudget.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Bryllupsbudget Beregner",
      schemaDescription: "Gratis bryllupsbudget beregner.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad koster et bryllup i Danmark?", answer: "80.000-150.000 DKK med 80-100 gæster." },
      { question: "Største udgiftspost?", answer: "Mad og drikke: 40-50 % af budgettet." },
      { question: "Billigst at holde bryllup?", answer: "November-marts er 20-30 % billigere." },
      { question: "Spare på budgettet?", answer: "Buffet, DIY-dekoration, DJ i stedet for band." },
      ],
    },
    "konfirmation": {
      slug: "konfirmation",
      title: "Konfirmationsbudget Beregner",
      description: "Beregn dit budget til konfirmation.",
      metaTitle: "Konfirmationsbudget Beregner - Hvad koster en konfirmation?",
      metaDescription: "Beregn dit budget til konfirmation. Se udgifter til mad, lokale, tøj og fotograf. Beregn forventede gavebeløb fra familie og venner.",
      keywords: ["konfirmation budget", "konfirmation pris", "hvad koster en konfirmation", "konfirmationsgave beløb", "konfirmation beregner"],
      ogTitle: "Konfirmationsbudget Beregner",
      ogDescription: "Beregn dit samlede budget for konfirmation.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Konfirmationsbudget Beregner",
      schemaDescription: "Gratis konfirmationsbudget beregner.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad koster en konfirmation?", answer: konfirmationFaqSvar("da").koster },
      { question: "Gavebeløb?", answer: konfirmationFaqSvar("da").gavebelob },
      { question: "Hvornår er konfirmation?", answer: "Typisk april-maj i Danmark." },
      { question: "Spare på festen?", answer: "Hold festen hjemme, lav maden selv." },
      ],
    },
    "braendstof": {
      slug: "braendstof",
      title: "Brændstofberegner",
      description: "500 km benzin koster 450 kr. Ved 15 km/l bruger du 33,3 liter, og 33,3 l × 13,50 kr. = 450 kr. — 0,90 kr. pr. km. Beregn pris, forbrug og årlig omkostning for benzin, diesel og el.",
      metaTitle: "Brændstofberegner: 500 km benzin koster 450 kr.",
      metaDescription: "500 km benzin koster 450 kr. ved 15 km/l og 13,50 kr./l — 0,90 kr. pr. km. Beregn pris, forbrug og årlig omkostning for benzin, diesel og el.",
      keywords: ["brændstofberegner", "benzin beregner", "diesel beregner", "el bil beregner", "pris pr km", "brændstofforbrug"],
      ogTitle: "Brændstofberegner: 500 km benzin koster 450 kr.",
      ogDescription: "500 km benzin koster 450 kr. — 0,90 kr. pr. km. Beregn pris, forbrug og årlig omkostning for benzin, diesel og el.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Brændstofberegner",
      schemaDescription: "Beregn pris for benzin, diesel og el: 500 km benzin koster 450 kr. ved 15 km/l og 13,50 kr./l.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvad koster 500 km i benzin?", answer: "Ved 15 km/l bruger turen 500 ÷ 15 = 33,3 liter. 33,3 l × 13,50 kr. = 450 kr., altså 0,90 kr. pr. km eller 90 kr. pr. 100 km." },
      { question: "Beregn brændstofudgifter?", answer: "Distance / km/l × literpris. 200 km / 15 km/l × 13 DKK/l = 173 DKK." },
      { question: "Normal km/liter?", answer: "Benzin: 12-18 km/l. Diesel: 15-22 km/l." },
      { question: "Hvordan regner man benzinforbrug ud?", answer: `Distance delt med km/l. ${braendstofEksempelKm} km ÷ 15 km/l = ${braendstofEksempelBenzin} liter, og ${braendstofEksempelBenzin} l × 13,50 kr. = ${braendstofEksempelBenzinPris} kr. Har du kun l/100 km fra tankinstrumentet, er det 100 divideret med l/100 km: 15 km/l = ${braendstofBenzinPr100} l/100 km.` },
      { question: "Hvor meget benzin bruger en bil?", answer: `Et typisk dansk benzinbil kører 12-18 km/l, altså ${braendstofBenzinLavPr100}-${braendstofBenzinHoejPr100} l/100 km på tankinstrumentet. Find dit eget med fire fulde tankfyld: liter påfyldt delt med km kørt er dit km/l — 40 liter over 380 km er 380 ÷ 40 = ${braendstofEgetKmPrLiter} km/l.` },
      { question: "Er el-biler billigere?", answer: `Ja, når du regner på brændstoffet alene: ${pct(elModBenzinPct)} % billigere pr. km end benzin (${krPrKm(elPris, 2)} mod ${krPrKm(benzinPris, 2)}). Mod diesel er besparelsen ${pct(elModDieselPct)} %, fordi diesel i forvejen er billigere pr. km (${krPrKm(dieselPris, 2)}). Beregningen bruger 13,50 kr./l benzin, 12,80 kr./l diesel og 2,50 kr./kWh el — altså billig el. Ved offentlig opladning til 3-6 kr./kWh bliver el dyrere end diesel over ${pct(elModDieselBreakEven)} kr./kWh.` },
      { question: "Hvad påvirker forbruget?", answer: "Kørestil, hastighed, vejr, dæktryk, aircondition." },
      { question: "Hvorfor er diesel dyrere end benzin?", answer: `Fordi spørgsmålet kan betyde to ting. Pr. liter ligger diesel højere, da energi- og CO2-afgiften er højere pr. liter for diesel end for benzin. Pr. kilometer er det næsten altid benzin, der er dyrest, fordi diesel kører 15-22 km/l mod benzins 12-18 km/l, så det lavere forbrug mere end udligner forskellen. ${braendstofEksempelKm} km med forudsætningerne i værktøjet: benzin ${braendstofEksempelBenzin} l × 13,50 kr. = ${braendstofEksempelBenzinPris} kr. (${krPrKm(benzinPris, 2)}), diesel ${braendstofEksempelDiesel} l × 12,80 kr. = ${braendstofEksempelDieselPris} kr. (${krPrKm(dieselPris, 2)}) — altså ${braendstofDieselBilligere} kr. mindre for diesel.` },
      { question: "Hvad koster diesel pr. kilometer?", answer: `Med 18 km/l og 12,80 kr./l er det 12,80 ÷ 18 = ${krPrKm(dieselPris, 2)}, mens benzin med 15 km/l og 13,50 kr./l er 13,50 ÷ 15 = ${krPrKm(benzinPris, 2)}. Priserne er modelpriser, så skriv dagens pris fra pumperen og dit eget forbrug ind i værktøjet.` },
      ],
    },
    "brokost": {
      slug: "brokost",
      title: "Brokostberegner",
      description: "Beregn hvad det koster at krydse Storebæltsbroen eller Øresundsbroen — eksprespris, kortpris, onlinebillet, ØresundGO og fritidsrabatter.",
      metaTitle: `Brokost: Storebælt ${BROKOST_START_KR} kr. og Øresund fra ${ORESUND_START_GO_KR} kr.`,
      metaDescription: `Bropriser ${BROPRISER_AAR} for Storebælt og Øresund. Personbil 3-6 m: ${BROKOST_START_KR} kr. over Storebælt og ${ORESUND_START_GO_KR} kr. over Øresund med ØresundGO. Beregn turen og årsforbruget.`,
      keywords: ["brokost storebælt", "storebælt pris bil", "brokostberegner", `storebælt ${BROPRISER_AAR}`, "pris for at krydse storebælt", "aftenrabat storebælt", "weekendrabat storebælt", "storebælt med trailer", "øresundsbroen pris", `øresundsbroen pris ${BROPRISER_AAR}`, "hvad koster øresundsbroen", "øresundgo pris", "broafgift øresund"],
      ogTitle: `Brokost: Storebælt ${BROKOST_START_KR} kr. og Øresund fra ${ORESUND_START_GO_KR} kr.`,
      ogDescription: "Beregn hvad det koster at krydse Storebæltsbroen og Øresundsbroen, med betalingsformer, rabatter og årsforbrug.",
      category: "Praktisk",
      breadcrumbCategory: "Praktisk",
      breadcrumbCategoryHref: "/kategori/praktisk",
      schemaName: "Brokostberegner",
      schemaDescription: `Gratis brokostberegner. Se prislisten for ${BROPRISER_AAR} for Storebælt og Øresund for bil, varebil, autocamper og motorcykel, og beregn årsforbruget.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvor meget koster det at køre over Storebælt?", answer: `En personbil 3-6 m koster ${BROKOST_START_KR} kr. for én tur med eksprespris, altså Bizz eller nummerpladebetaling i en grøn ekspresbane. Betaler du med kort eller kontanter, koster samme tur ${BROKOST_KORT_KR} kr.` },
      { question: "Hvor meget koster det at køre over Storebælt tur/retur?", answer: `En personbil 3-6 m koster ${BROKOST_START_KR} kr. hver vej, altså ${BROKOST_RETUR_KR} kr. for tur og retur med eksprespris. Med aftenrabat bliver tur og retur ${BROKOST_AFTEN_KR} kr.` },
      { question: "Hvad er forskellen på eksprespris og kortpris?", answer: `Ekspresprisen kræver et automatisk betalingsmiddel. For en personbil 3-6 m er forskellen ${BROKOST_FORSKEL_KR} kr. pr. overfart, så betaler du med kort i de blå og gule baner, er turen dyrere.` },
      { question: "Hvad er en weekendrabat?", answer: `Weekendrabatten er ${BROKOST_WEEKEND_KR} kr. for tur og retur og gælder fra fredag kl. 12 til søndag kl. 24. Den kræver en Storebælt Privataftale og et køretøj under 6 m.` },
      { question: "Hvad koster en bil med anhænger over Storebælt?", answer: `En personbil med anhænger over 6 m totallængde koster ${BROKOST_ANHAENGER_KR} kr. med eksprespris. Anhængere over 6 m kan ikke bruge fritidsbilletterne, fordi betalingsanlægget måler hele køretøjets længde.` },
      { question: "Hvad koster det at køre over Storebælt med en autocamper?", answer: `En autocamper på 6-10 m og over 2,7 m høj koster ${BROKOST_CAMPER_KR} kr. med eksprespris, mens en autocamper op til 6 m kun koster ${BROKOST_START_KR} kr. En autocamper over 6 m og højst 3.500 kg med autocamperaftale koster ${BROKOST_CAMPERAFTALE_KR} kr., men kun med betalingsmiddel.` },
      { question: "Hvad koster det at køre over Øresundsbroen?", answer: `En personbil på max 6 m koster ${ORESUND_START_GO_KR} kr. for én overfart med ØresundGO, ${ORESUND_START_ONLINE_KR} kr. som onlinebillet og ${ORESUND_START_NORMAL_KR} kr. i betalingsanlægget. Priserne er i danske kroner inklusive moms.` },
      { question: "Hvad koster ØresundGO?", answer: `ØresundGO er en rabataftale med en årsafgift på ${ORESUND_GO_AARSAFGIFT_KR} kr., der giver den laveste pris pr. overfart. For en personbil på max 6 m er årsafgiften tjent ind allerede på den første tur tur/retur, fordi hver overfart bliver billigere.` },
      { question: "Hvad koster det at køre over Øresundsbroen tur/retur?", answer: `En personbil på max 6 m koster ${ORESUND_START_RETUR_KR} kr. tur/retur til normalpris i betalingsanlægget. Med ØresundGO koster ${ORESUND_START_TURE} ture tur/retur ${ORESUND_START_AAR_GO_KR} kr. om året mod ${ORESUND_START_AAR_NORMAL_KR} kr. til normalpris.` },
      ],
    },
    "bil": {
      slug: "bil",
      title: "Bilomkostningsberegner",
      description: "Beregn hvad det reelt koster at eje og køre bil.",
      metaTitle: "Bilomkostningsberegner - Se hvad din bil koster",
      metaDescription: "Se hvad din bil reelt koster. Typisk: 2,50-4,50 kr/km inkl. værditab, brændstof, forsikring og afgifter. Gratis beregner.",
      keywords: ["bil beregner", "bilomkostninger", "biludgifter", "elbil vs benzin", "bil pris pr km", "værditab bil"],
      ogTitle: "Bilomkostningsberegner",
      ogDescription: "Gratis bilberegner. Beregn de reelle omkostninger ved at eje bil.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Bilomkostningsberegner",
      schemaDescription: "Gratis bilberegner. Beregn bilomkostninger.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad koster det at eje bil?", answer: "Typisk 2,50-4,50 DKK/km. For 15.000 km/år = ca. 4.000-6.000 DKK/md." },
      { question: "Største udgift?", answer: "Værditab: en ny bil mister 20-25 % det første år." },
      { question: "Elbil billigere?", answer: "Lavere drift, men højere købspris. Over tid ofte billigere." },
      { question: "Pris per km?", answer: "Saml alle årlige udgifter og divider med kørte km." },
      ],
    },
    "porto": {
      slug: "porto",
      title: "Portoberegner",
      description: "Beregn hvad et brev koster hos dao efter vægt og destination — almindeligt brev, hurtigt PLUS-brev og udlandsbrev.",
      metaTitle: `Portoberegner: Et brev i Danmark koster ${PORTO_DA_100.pris} kr.`,
      metaDescription: `Hvad koster det at sende et brev? Almindeligt brev i Danmark ${PORTO_DA_100.pris} kr. op til 100 g og ${PORTO_DA_250.pris} kr. op til 250 g, PLUS ${PORTO_PLUS_100.pris} kr., udland ${PORTO_UDLAND_100.pris} kr. Dao's brevpriser ${PORTO_AAR}.`,
      keywords: ["porto beregner", "portoberegner", "hvad koster et brev", `brevporto ${PORTO_AAR}`, "hvad koster det at sende et brev", `frimærke pris ${PORTO_AAR}`, "dao brevpriser", "porto til udlandet", "porto sverige", "porto tyskland"],
      ogTitle: `Portoberegner: Et brev i Danmark koster ${PORTO_DA_100.pris} kr.`,
      ogDescription: `Se dao's brevpriser og beregn porto efter vægt og destination. Almindeligt brev ${PORTO_DA_100.pris} kr. op til 100 g, udland ${PORTO_UDLAND_100.pris} kr.`,
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Portoberegner",
      schemaDescription: `Gratis portoberegner. Beregn hvad et brev koster hos dao efter vægt og destination, med dao's brevpriser gældende fra 1. januar ${PORTO_AAR}.`,
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvad koster det at sende et brev i Danmark?", answer: `Et almindeligt brev op til 100 g koster ${PORTO_DA_100.pris} kr., og et brev på 101-250 g koster ${PORTO_DA_250.pris} kr. Prisen er den samme uanset om modtageren bor i København eller i Thy, for dao leverer til hele landet.` },
      { question: "Hvad koster et hurtigt brev?", answer: `Et PLUS-brev til dansk adresse koster ${PORTO_PLUS_100.pris} kr. op til 100 g og ${PORTO_PLUS_250.pris} kr. op til 250 g. Forskellen på ${PORTO_PLUS_100.pris - PORTO_DA_100.pris} kr. op til 100 g er leveringsfristen: et almindeligt brev ligger fremme inden for ${PORTO_DA_100.levering}, et PLUS-brev inden for ${PORTO_PLUS_100.levering}.` },
      { question: "Hvad koster det at sende et brev til udlandet?", answer: `Et almindeligt brev til udlandet koster ${PORTO_UDLAND_100.pris} kr. op til 100 g og ${PORTO_UDLAND_250.pris} kr. op til 250 g. Det er den samme pris til Tyskland, Norge, Sverige og resten af verden, og leveringstiden er typisk ${PORTO_UDLAND_100.levering} afhængig af landet.` },
      { question: "Hvor meget må et brev veje?", answer: `Et brev må højst veje ${PORTO_DA_250.vaegtKlasse} g og være højst 1 cm tykt. Vejer det mere, skal det sendes som pakke, og så bestemmer pakkens format — ikke brevets prisliste. Derfor er ${PORTO_DA_250.pris} kr. det dyreste brev i beregneren.` },
      { question: "Hvem leverer breve i Danmark nu?", answer: `Fra 1. januar 2026 leverer dao breve i hele landet. PostNord stoppede brevomdelingen samme dato og står kun for pakker og for værdiforsendelser. Et rekommanderet brev til dansk adresse koster ${PORTO_REKOMMANDERET_FRA_KR} kr. op til 250 g og købes hos dao, mens et rekommanderet brev til udlandet stadig indleveres hos PostNord.` },
      { question: "Kan jeg købe ti frimærker?", answer: `Ja, dao sælger brevmærker i ark à 10 og 50, opdelt i vægtklasserne op til 100 g og 101-250 g. Sæt mærket på brevets øverste højre hjørne og aflever brevet i den røde kasse i en daoSHOP. Ti almindelige breve til dansk adresse koster ${PORTO_JULEKORT.total} kr. i alt.` },
      { question: "Hvad skal jeg gøre med gamle Post Danmark-frimærker?", answer: `De kan ikke bruges fra 1. januar 2026, for brevomdelingen er flyttet til dao. PostNord refunderer ubrugte frimærker i en begrænset periode — kontakt kundeservice, hvis du har ubrugte frimærker hjemme.` },
      { question: "Er portoet med i prisen når jeg sender fra en daoSHOP?", answer: `Ja. Du køber portoet som brevkode online eller i appen, eller som fysisk brevmærke. Skriver du koden øverst til højre på kuverten, er afsendelsen frankeret. Aflevering i den røde kasse i en daoSHOP koster ikke ekstra.` },
      ],
    },
    "valuta": {
      slug: "valuta",
      title: "Valutaomregner",
      description: "Omregn mellem DKK, EUR, USD, GBP, SEK, NOK og mange flere.",
      metaTitle: "Valutaomregner: omregn DKK, EUR, USD, SEK og NOK",
      metaDescription: "Omregn kroner til euro, dollar, svenske og norske kroner med Nationalbankens officielle kurser. Byt valutaerne om med ét klik, og se dagens kurs.",
      keywords: ["valutaomregner", "valutaberegner", "valutakurser", "omregn valuta", "dkk til euro", "dollar kurs", "sek til dkk", "veksle penge"],
      ogTitle: "Valutaomregner: omregn DKK, EUR, USD, SEK og NOK",
      ogDescription: "Omregn kroner til euro, dollar, svenske og norske kroner med Nationalbankens officielle kurser. Byt valutaerne om med ét klik, og se dagens kurs.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Valutaomregner",
      schemaDescription: `Omregn mellem danske kroner og ${VALUTAER.length - 1} andre valutaer med Danmarks Nationalbanks officielle kurser.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvor kommer kurserne fra?", answer: `Vi bruger Danmarks Nationalbanks officielle valutakurser. De fastsættes hver bankdag kl. ${KURS_FAKTA.fastsaettesKl} og offentliggøres omkring kl. ${KURS_FAKTA.offentliggoeresKl}. Datoen for kurserne står ved resultatet. Svarer Nationalbanken ikke, bruger vi Den Europæiske Centralbanks kurser (ECB) i stedet.` },
      { question: "Hvorfor svinger euroen næsten ikke over for kronen?", answer: `Danmark fører fastkurspolitik. Nationalbanken holder kronen tæt på centralkursen på ${formatKurs(KURS_FAKTA.centralkursEur)} kr. pr. euro. Andre valutaer som dollar, pund, svenske og norske kroner flyder frit.` },
      { question: "Hvorfor får jeg en anden kurs i banken?", answer: "Kurserne her er midtkurser mellem køb og salg. Banker, vekselkontorer og kortudstedere lægger en kursmargin og ofte et gebyr oveni, så du får lidt færre penge, end omregneren viser." },
      { question: "Skal jeg betale i kroner eller lokal valuta i udlandet?", answer: "Vælg altid den lokale valuta, når kortterminalen spørger. Vælger du kroner, omregner butikkens bank med sin egen kurs, og den er næsten altid dårligere end din egen banks." },
      { question: "Hvordan regner jeg valuta om i hånden?", answer: "Fra valuta til kroner ganger du beløbet med kursen (kroner pr. enhed). Fra kroner til valuta dividerer du med kursen. Mellem to fremmede valutaer regner du først om til kroner." },
      { question: "Hvornår opdateres kurserne?", answer: "Én gang hver bankdag. I weekender og på helligdage gælder den seneste bankdags kurs, og vi viser altid datoen, kursen er fra." },
      ],
    },
    "renteberegner": {
      slug: "renteberegner",
      title: "Renteberegner",
      description: `${formatBelob(renteHoved.hovedstol, "da")} kr. i ${renteHoved.loebetid} år til ${renteHoved.aarsrente} % rente koster ${formatBelob(renteHoved.maanedligBetalning, "da")} kr. om måneden i et annuitetslån. Samlet rente: ${formatBelob(renteHoved.samletRante, "da")} kr.`,
      metaTitle: `Renteberegner: ${formatBelob(renteHoved.hovedstol, "da")} kr. i ${renteHoved.loebetid} år = ${formatBelob(renteHoved.maanedligBetalning, "da")} kr./md.`,
      metaDescription: `Annuitetslån på ${formatBelob(renteHoved.hovedstol, "da")} kr. med ${renteHoved.aarsrente} % rente i ${renteHoved.loebetid} år: ${formatBelob(renteHoved.maanedligBetalning, "da")} kr. i måneden og ${formatBelob(renteHoved.samletRante, "da")} kr. i samlet rente. Beregn også serielån.`,
      keywords: ["renteberegner", "lånberegner", "beregn lån", "månedlig ydelse", "annuitetslån", "rente beregning"],
      ogTitle: `Renteberegner: ${formatBelob(renteHoved.hovedstol, "da")} kr. i ${renteHoved.loebetid} år = ${formatBelob(renteHoved.maanedligBetalning, "da")} kr./md.`,
      ogDescription: `${formatBelob(renteHoved.hovedstol, "da")} kr. i ${renteHoved.loebetid} år til ${renteHoved.aarsrente} %: ${formatBelob(renteHoved.maanedligBetalning, "da")} kr. i måneden og ${formatBelob(renteHoved.samletRante, "da")} kr. i samlet rente.`,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Renteberegner",
      schemaDescription: "Beregn månedsydelse og samlet rente på et annuitetslån eller serielån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Annuitetslån vs serielån?", answer: "Annuitetslån: fast ydelse. Serielån: fast afdrag, faldende ydelse." },
      { question: `Hvad er ydelsen på ${formatBelob(renteHoved.hovedstol, "da")} kr. med ${renteHoved.aarsrente} % rente i ${renteHoved.loebetid} år?`, answer: `Ca. ${formatBelob(renteHoved.maanedligBetalning, "da")} kr. om måneden i et annuitetslån, i alt ${formatBelob(renteHoved.samletRante, "da")} kr. i rente over de ${Math.round(renteHoved.antalMaaneder)} terminer.` },
      { question: "Hvad er ÅOP, og hvordan adskiller den sig fra renten?", answer: "ÅOP (årlige omkostninger i procent) er renten og alle gebyrer regnet om til én årlig rente. Debitorrenten er kun renten på restgælden. Har lånet gebyrer, er ÅOP højere end debitorrenten, og det er ÅOP, du skal sammenligne lån på. Under beregneren kan du taste stiftelsesgebyr og månedsgebyr og se ÅOP." },
      { question: "Hvad er en amortiseringsplan?", answer: `En amortiseringsplan viser for hver måned, hvor meget af ydelsen der er rente, hvor meget der er afdrag, og hvad restgælden er bagefter. På et annuitetslån er ydelsen den samme hver måned, men afdraget stiger, fordi renten falder med restgælden. På ${formatBelob(renteHoved.hovedstol, "da")} kr. i ${renteHoved.loebetid} år til ${renteHoved.aarsrente} % er renterne ${formatBelob(renteSammenligning.annuitet.samletRente, "da")} kr. på annuitetslånet og ${formatBelob(renteSammenligning.serielaan.samletRente, "da")} kr. på serielånet.` },
      { question: "Fradrag?", answer: "Se vores rentefradragsberegner for den aktuelle fradragsværdi." },
      { question: "Hvilken formel beregner et annuitetslån, og hvordan gør man det i Excel?", answer: `Ydelsen er P × r ÷ (1 − (1 + r)^-n), hvor r er den månedlige rente og n antal måneder. Et lån på ${formatBelob(renteFormel.hovedstol, "da")} kr. til ${renteFormel.aarsrente} % i ${renteFormel.loebetid} år giver ${formatBelob(renteFormel.maanedligBetalning, "da", 2)} kr. pr. måned. I Excel er det =YDELSE(${formatBelob(renteFormel.aarsrente / 100, "da", 2)}/12;${Math.round(renteFormel.antalMaaneder)};-${renteFormel.hovedstol}) — lånebeløbet skal ind som et negativt tal.` },
      { question: "Hvad er forskellen på nominel og effektiv rente?", answer: "Den nominelle rente er den, banken oplyser, fx 4 % om året. Den effektive rente regner også med månedlig tilskrivning, så 4 % nominelt er 4,07 % effektivt. Omvendt er 1 % pr. måned 12,68 % om året. Sammenlign altid lån på den effektive rente." },
      ],
    },
    "opsparing": {
      slug: "opsparing",
      title: "Renters rente beregner til din opsparing",
      description: "Renters rente betyder, at du også får rente af den rente, du allerede har tjent. Skriv startbeløb, månedlig indbetaling og rente, og se hvad din opsparing vokser til.",
      metaTitle: "Renters rente beregner og opsparingsberegner",
      metaDescription: `Renters rente beregner: Sparer du ${formatBelob(MAANEDSOPSPARING_EKSEMPEL.maanedlig, "da")} kr. op om måneden i ${MAANEDSOPSPARING_EKSEMPEL.aar} år til ${MAANEDSOPSPARING_EKSEMPEL.rente} % om året, har du ${formatBelob(MAANEDSOPSPARING_EKSEMPEL.slutSaldo, "da")} kr. Regn på din egen opsparing.`,
      keywords: ["opsparingsberegner", "renters rente", "beregn opsparing", "compound interest", "investering beregner"],
      ogTitle: "Renters rente beregner og opsparingsberegner",
      ogDescription: "Beregn hvad din opsparing vokser til med renters rente.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Opsparingsberegner",
      schemaDescription: "Gratis opsparingsberegner. Beregn renters rente.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad er renters rente?", answer: "Du tjener rente på renten. Over tid accelererer dette din opsparing." },
      { question: "Hvor meget spare?", answer: "10-20 % af indkomsten. Selv små beløb vokser." },
      { question: "Realistisk rente?", answer: "Aktier: ~7 %. Obligationer: 2-4 %. Bank: under 1 %." },
      { question: "Hvad er realværdien af min opsparing?", answer: "Realværdien er opsparingen i nutidens købekraft, altså efter inflation. Slår du inflationsjustering til, er standardsatsen den seneste årlige inflation fra Danmarks Statistik (forbrugerprisindekset), men du kan selv rette den." },
      ],
    },
    "laaneberegner": {
      slug: "laaneberegner",
      title: "Låneberegner",
      description: "Beregn månedlig ydelse og sammenlign lån.",
      metaTitle: "Låneberegner: beregn månedsydelse og sammenlign lån",
      metaDescription: "Beregn månedlig ydelse og sammenlign lån. Gratis beregner.",
      keywords: ["laaneberegner", "låneberegner", "beregner", "gratis", String(AKTIVT_SATS_AAR)],
      ogTitle: "Låneberegner: beregn månedsydelse og sammenlign lån",
      ogDescription: "Beregn månedlig ydelse og sammenlign lån.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Låneberegner",
      schemaDescription: "Gratis låneberegner. Beregn månedlig ydelse og sammenlign lån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan bruger jeg denne beregner?", answer: "Indtast dine data og se resultatet med det samme. Låneberegner er gratis og nem at bruge." },
      { question: "Er resultaterne præcise?", answer: "Beregneren giver et godt estimat. Individuelle forhold kan påvirke det endelige resultat." },
      { question: "Kan jeg bruge beregneren på mobil?", answer: "Ja, beregneren er fuldt responsiv og fungerer på alle enheder." },
      ],
    },
    "billaan": {
      slug: "billaan",
      title: "Billånsberegner",
      description: "Beregn dit billån. Se månedlig ydelse og ÅOP.",
      metaTitle: "Billånsberegner: månedsydelse, ÅOP og samlet pris",
      metaDescription: "Billånsberegner: se månedlig ydelse, ÅOP og samlet pris for dit billån, og sammenlign med leasing. Gratis og uden tilmelding.",
      keywords: ["billånsberegner", "billån", "billån beregner", "månedsydelse billån", "ÅOP billån"],
      ogTitle: "Billånsberegner: månedsydelse, ÅOP og samlet pris",
      ogDescription: "Beregn månedsydelse, ÅOP og samlet pris for dit billån.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Billånsberegner",
      schemaDescription: "Gratis billånsberegner. Beregn dit billån. Se månedlig ydelse og ÅOP.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan bruger jeg denne beregner?", answer: "Indtast dine data og se resultatet med det samme. Billånsberegner er gratis og nem at bruge." },
      { question: "Er resultaterne præcise?", answer: "Beregneren giver et godt estimat. Individuelle forhold kan påvirke det endelige resultat." },
      { question: "Kan jeg bruge beregneren på mobil?", answer: "Ja, beregneren er fuldt responsiv og fungerer på alle enheder." },
      ],
    },
    "leasing": {
      slug: "leasing",
      title: "Leasing Beregner",
      description: "Beregn leasingydelse og sammenlign leasing vs. billån.",
      metaTitle: "Leasing beregner: leasingydelse og leasing vs. billån",
      metaDescription: "Leasing beregner: regn månedlig ydelse ud og se, om leasing eller billån er billigst, når du medregner bilens restværdi. Gratis og uden tilmelding.",
      keywords: ["leasing beregner", "leasing af bil", "leasingydelse", "leasing vs billån", "restværdi leasing", "privatleasing"],
      ogTitle: "Leasing beregner: leasingydelse og leasing vs. billån",
      ogDescription: "Beregn leasingydelsen og se, om leasing eller billån er billigst, når restværdien regnes med.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Leasing Beregner",
      schemaDescription: "Gratis leasing beregner. Beregn leasingydelse og sammenlign leasing vs. billån med restværdien regnet med.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan beregnes leasingydelsen?", answer: "Ydelsen er afskrivningen plus renter af den gennemsnitlige gæld. Afskrivningen er bilprisen minus udbetaling og restværdi, delt med antal måneder. Renten beregnes af gennemsnittet af (bilpris minus udbetaling) og restværdien." },
      { question: "Er leasing billigere end et billån?", answer: leasingSammenlignFaqSvar(LEASING_SAMMENLIGN, "da") },
      { question: "Hvorfor skal restværdien med i sammenligningen?", answer: "Med billån ejer du bilen, når lånet er betalt. Sammenligner du kun de samlede betalinger, ser leasing billigere ud, fordi du ikke har en bil at sælge bagefter. Beregneren trækker derfor bilens restværdi fra billånets udgift, så de to kan sammenlignes på prisen for at bruge bilen." },
      { question: "Hvad regner beregneren ikke med?", answer: "Skat, leasingselskabets gebyrer, forsikring og overkørsel ud over den aftalte kilometergrænse. Priser og vilkår står i tilbuddet fra leasingselskabet, og det er dem, der gælder." },
      ],
    },
    "forbrugslaan": {
      slug: "forbrugslaan",
      title: "Forbrugslån Beregner",
      description: "Beregn ydelse, samlede renter og ÅOP på et forbrugslån med gebyrer, og se amortiseringsplanen.",
      metaTitle: "Forbrugslån beregner: månedsydelse, ÅOP og afdragsplan",
      metaDescription: `Beregn forbrugslån med gebyrer: månedlig ydelse, samlede renter og ÅOP. Eksempel: ${formatBelob(FORBRUGSLAAN_EKSEMPEL.hovedstol, "da")} kr. i ${FORBRUGSLAAN_EKSEMPEL.loebetidAar} år til ${FORBRUGSLAAN_EKSEMPEL.aarsrente} % giver ${formatBelob(forbrugEks.foersteYdelse, "da")} kr. om måneden.`,
      keywords: ["forbrugslån beregner", "beregn forbrugslån", "låneberegner forbrugslån", "forbrugslån ÅOP", "forbrugslån ydelse", "afdragsplan"],
      ogTitle: "Forbrugslån beregner: månedsydelse, ÅOP og afdragsplan",
      ogDescription: "Beregn månedlig ydelse, samlede renter og ÅOP på et forbrugslån, inklusive gebyrer.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Forbrugslån beregner",
      schemaDescription: "Beregn månedlig ydelse, samlede renter og ÅOP på et forbrugslån med gebyrer, og se amortiseringsplanen.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan beregner man et forbrugslån?", answer: `Et forbrugslån er normalt et annuitetslån: du betaler den samme ydelse hver måned, og i starten går det meste til renter. Ydelsen er hovedstol × r ÷ (1 − (1 + r)^−n), hvor r er månedsrenten og n antal måneder. Et lån på ${formatBelob(FORBRUGSLAAN_EKSEMPEL.hovedstol, "da")} kr. til ${FORBRUGSLAAN_EKSEMPEL.aarsrente} % i ${FORBRUGSLAAN_EKSEMPEL.loebetidAar} år giver ${daKomma2(forbrugEks.foersteYdelse)} kr. om måneden og ${formatBelob(forbrugEks.samletRente, "da")} kr. i renter.` },
      { question: "Hvad er forskellen på debitorrente og ÅOP?", answer: `Debitorrenten er den rente, du betaler på restgælden. ÅOP (årlige omkostninger i procent) tæller også gebyrer med og gør det til én årlig rente, så lån kan sammenlignes. I eksemplet med ${formatBelob(FORBRUGSLAAN_EKSEMPEL.hovedstol, "da")} kr. og ${FORBRUGSLAAN_EKSEMPEL.aarsrente} % i rente er ÅOP ${daKomma2(forbrugEksUdenGebyr.aop)} % uden gebyrer og ${daKomma2(forbrugEks.aop)} % med et stiftelsesgebyr på ${formatBelob(FORBRUGSLAAN_EKSEMPEL.stiftelsesgebyr, "da")} kr.` },
      { question: "Hvad koster et forbrugslån i alt?", answer: `Du betaler hovedstolen tilbage plus renter og gebyrer. I eksemplet er det ${formatBelob(forbrugEks.samletTilbagebetaling, "da")} kr. for at låne ${formatBelob(FORBRUGSLAAN_EKSEMPEL.hovedstol, "da")} kr. Det er et regneeksempel og ikke et tilbud: din rente afhænger af långiveren og af din økonomi. Det koster penge at låne penge.` },
      { question: "Hvad er forskellen på annuitetslån og serielån?", answer: `Et annuitetslån har en fast ydelse, et serielån har et fast afdrag, så ydelsen falder over tid. På eksemplet er serielånets første ydelse ${daKomma2(forbrugEksSerie.foersteYdelse)} kr. og den sidste ${daKomma2(forbrugEksSerie.sidsteYdelse)} kr., og renterne er ${formatBelob(forbrugEksSerie.samletRente, "da")} kr. mod ${formatBelob(forbrugEks.samletRente, "da")} kr. for annuitetslånet. Forbrugslån udbydes langt oftest som annuitetslån.` },
      { question: "Hvordan kan jeg sænke prisen på et forbrugslån?", answer: "Vælg den korteste løbetid, du har råd til, for så betaler du rente i færre måneder. Sammenlign ÅOP og ikke kun renten, og se på gebyrer for oprettelse, administration og ekstra afdrag. Spørg om du kan indfri lånet før tid uden ekstra omkostning." },
      { question: "Er der et loft over renten på forbrugslån?", answer: "Ja. Forbrugerkreditloven sætter et loft over de årlige omkostninger i procent (ÅOP) på forbrugslån. Loftets størrelse følger loven og kan ændres, så tjek den gældende grænse hos Forbrugerombudsmanden eller i loven, før du underskriver." },
      { question: "Er resultaterne præcise?", answer: "Tallene er regnet med månedlige ydelser og de gebyrer, du selv indtaster. Din långivers tilbud kan afvige på grund af terminsdatoer, afrunding og andre gebyrer, så brug beregneren til at sammenligne og læs altid tilbuddets ÅOP." },
      ],
    },
    "gaeldsfri": {
      slug: "gaeldsfri",
      title: "Gældsfri Beregner",
      description: "Beregn din vej ud af gæld. Sammenlign lavine- og snebold-metoden.",
      metaTitle: "Gældsfri beregner: lavine eller snebold, hvad er billigst?",
      metaDescription: "Se hvornår du er gældsfri, og om lavine eller snebold er billigst for din gæld. Regn med dine egne tal.",
      keywords: ["gaeldsfri", "gældsfri beregner", "gældsafvikling", "lavine metoden gæld", "snebold metoden gæld", "gratis", String(AKTIVT_SATS_AAR)],
      ogTitle: "Gældsfri beregner: lavine eller snebold, hvad er billigst?",
      ogDescription: "Beregn din vej ud af gæld. Sammenlign lavine- og snebold-metoden.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Gældsfri Beregner",
      schemaDescription: "Gratis gældsfri beregner. Beregn din vej ud af gæld. Sammenlign lavine- og snebold-metoden.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan bruger jeg gældsfri beregneren?", answer: "Skriv hver gæld ind med restgæld, årlig rente og minimumsafdrag pr. måned. Tilføj det ekstra beløb, du kan afsætte pr. måned, og vælg lavine eller snebold. Beregneren viser, hvornår du er gældsfri, og hvad det koster i renter." },
      { question: "Hvad er forskellen på lavine og snebold?", answer: "Lavine lægger det ekstra afdrag på gælden med den højeste rente og giver de laveste renteomkostninger. Snebold lægger det på den mindste gæld først, så du får hurtigere delsejre." },
      { question: "Hvor meget gør et ekstra afdrag?", answer: "Renten løber kun af den restgæld, du stadig skylder, så hvert ekstra afdrag gør både tiden og renten kortere. Prøv beregneren med og uden et ekstra beløb, og sammenlign." },
      { question: "Hvilken metode skal jeg vælge?", answer: "Vil du betale mindst muligt i renter, så vælg lavine. Har du brug for motivation fra hurtige delsejre, så vælg snebold." },
      { question: "Er resultaterne præcise?", answer: "Beregneren lægger månedens rente (årsrenten delt med 12) til restgælden, trækker minimumsafdraget og bruger resten af det ekstra beløb efter den valgte metode. Gebyrer, rentesatser der ændrer sig, og nye lån er ikke med, så tallene er et estimat." },
      ],
    },
    "boliglaan": {
      slug: "boliglaan",
      title: "Boliglånsberegner",
      description: "Beregn dit boliglån. Se månedlig ydelse og skattefradrag.",
      metaTitle: "Boliglånsberegner: månedsydelse og skattefradrag",
      metaDescription: "Beregn dit boliglån. Se månedlig ydelse og skattefradrag. Gratis beregner.",
      keywords: ["boliglaan", "boliglånsberegner", "beregner", "gratis", String(AKTIVT_SATS_AAR)],
      ogTitle: "Boliglånsberegner: månedsydelse og skattefradrag",
      ogDescription: "Beregn dit boliglån. Se månedlig ydelse og skattefradrag.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Boliglånsberegner",
      schemaDescription: "Gratis boliglånsberegner. Beregn dit boliglån. Se månedlig ydelse og skattefradrag.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvor meget kan jeg låne?", answer: "Op til 80 % i realkredit, 15 % banklån, 5 % udbetaling." },
      { question: "Fast vs variabel rente?", answer: "Fast: fast ydelse hele løbetiden. Variabel: justeres løbende, ofte lavere." },
      { question: "Rentefradrag?", answer: "Fradragsværdien er 33,6 % på de første 50.000 kr. renteudgifter (100.000 kr. for par) og 25,6 % på beløbet derudover." },
      { question: "Afdragsfrihed?", answer: "Du betaler kun renter, ikke afdrag. Lavere ydelse men gælden forbliver." },
      ],
    },
    "elberegner": {
      slug: "elberegner",
      title: "Elberegner",
      description: "Beregn dit elforbrug og se hvad dine apparater koster i strøm.",
      metaTitle: "Elberegner: beregn strømforbrug og pris pr. apparat",
      metaDescription: elberegnerMetaBeskrivelse(),
      keywords: ["elberegner", "strømforbrug", "beregn strømforbrug", "elforbrug apparater", "hvad koster strøm"],
      ogTitle: "Elberegner: beregn strømforbrug og pris pr. apparat",
      ogDescription: "Beregn dit elforbrug og se hvad dine apparater koster i strøm.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Elberegner",
      schemaDescription: "Gratis elberegner. Beregn dit elforbrug og se hvad dine apparater koster i strøm.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Beregn elforbrug?", answer: "Watt × timer / 1000 = kWh. 100W × 10t / 1000 = 1 kWh." },
      { question: "Hvad koster en kWh strøm i dag?", answer: "Beregneren henter dagens spotpriser fra Energinets Energi Data Service og lægger nettarif, Energinets tariffer, elafgift og 25 % moms oveni. Standardprisen er dagens gennemsnit for dit prisområde: Vestdanmark (DK1) er Jylland og Fyn, Østdanmark (DK2) er Sjælland, øerne og Bornholm. Dit elselskabs tillæg kommer oveni." },
      { question: "Hvornår er strømmen billigst?", answer: "Som regel om natten og midt på dagen, når der er meget vind- og solstrøm. Nettariffen er højest kl. 17-21, så aftenen er næsten altid dyrest. Grafen markerer dagens fire billigste timer." },
      { question: "Hvornår kommer morgendagens elpriser?", answer: "Spotpriserne for næste døgn fastsættes på elbørsen og offentliggøres normalt omkring kl. 13. Derefter kan du se morgendagens timer i grafen." },
      { question: `Hvor stor er elafgiften i ${AKTIVT_SATS_AAR}?`, answer: "Elafgiften er midlertidigt sat ned til EU's minimum på 0,8 øre pr. kWh ekskl. moms i 2026 og 2027 (Den juridiske vejledning E.A.4.3.6.1). Tidligere lå den på omkring 72 øre." },
      { question: "Største strømslugere?", answer: "Tørretumblere (3000W), ovne (2500W), elkedler (2000W)." },
      { question: "Spare strøm?", answer: "Sluk standby, vælg A+++-mærkede apparater, LED-pærer." },
      ],
    },
    "elpris-i-dag": {
      slug: "elpris-i-dag",
      title: "Elpris i dag",
      description: "Dagens og morgendagens elpris time for time i Vest- og Østdanmark, med og uden afgifter.",
      metaTitle: "Elpris i dag time for time: DK1 og DK2 inkl. afgifter",
      metaDescription: "Se elprisen lige nu og time for time i dag og i morgen for DK1 og DK2, med og uden afgifter. Find de billigste timer til opvask, vask og elbil.",
      keywords: ["elpris i dag", "elpris", "strømpris", "kwh pris", "elpris time for time", "elpris i morgen", "spotpris"],
      ogTitle: "Elpris i dag time for time: DK1 og DK2 inkl. afgifter",
      ogDescription: "Elprisen lige nu, time for time i dag og i morgen, og de billigste timer til opvask, vask og elbil.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Elpris i dag",
      schemaDescription: "Dagens og morgendagens elpris time for time og kvarter for kvarter for DK1 og DK2, med og uden afgifter, og de billigste sammenhængende timer.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvad koster strøm i dag?", answer: `Prisen skifter hvert kvarter. Øverst på siden står prisen lige nu for dit prisområde med spotpris, nettarif, Energinets tariffer, elafgift og ${procentTekst(ELPRIS_SATSER.moms)} moms. Elselskabets eget tillæg og abonnement kommer oveni, og dem kender kun din elaftale.` },
      { question: "Hvornår kommer morgendagens elpriser?", answer: `Spotpriserne for næste døgn fastsættes på elbørsen og offentliggøres normalt ca. kl. ${ELPRIS_SATSER.offentliggoerelseTime}. Før det viser siden kun dagens priser. Siden henter nye priser oftere omkring det tidspunkt.` },
      { question: "Hvornår er strømmen billigst?", answer: `Som regel om natten og midt på dagen, når der er meget vind- og solstrøm. Nettariffen er højest kl. ${ELPRIS_SATSER.tarifTimer.spidsFra}-${ELPRIS_SATSER.tarifTimer.spidsTil} og lavest kl. ${ELPRIS_SATSER.tarifTimer.lavFra}-${ELPRIS_SATSER.tarifTimer.lavTil}, så aftenen er næsten altid dyrest med afgifter. Siden viser de billigste sammenhængende 1, 2 og 3 timer fra nu.` },
      { question: "Hvor stor er elafgiften?", answer: `Elafgiften er midlertidigt sat ned til EU's minimum på ${oereTekst(elafgiftFor(`${aar}-01-01`))} øre pr. kWh ekskl. moms for ${ELPRIS_SATSER.elafgift[0].fra.slice(0, 4)} og ${Number(ELPRIS_SATSER.elafgift[0].til.slice(0, 4)) - 1}. I ${ELPRIS_SATSER.elafgiftFoerNedsaettelse.aar} var den ca. ${oereTekst(ELPRIS_SATSER.elafgiftFoerNedsaettelse.krPrKwh)} øre.` },
      { question: "Hvad er forskellen på DK1 og DK2?", answer: "Danmark er delt i to prisområder ved Storebælt. DK1 (Vestdanmark) er Jylland og Fyn, DK2 (Østdanmark) er Sjælland, øerne og Bornholm. Priserne er ofte ens, men kan skille, når forbindelserne til nabolandene er fyldt op." },
      { question: "Hvorfor er der priser pr. kvarter?", answer: `Elbørsen har handlet strøm til næste dag i kvarterer siden ${datoTekst(ELPRIS_SATSER.kvarterpriserFra)}. Timeprisen på siden er gennemsnittet af de fire kvarterer. Har du en elaftale med kvartersafregning, betaler du kvarterets pris.` },
      { question: "Er spotprisen det samme som det, jeg betaler?", answer: "Nej. Spotprisen er kun råvaren. Oveni kommer nettarif til dit netselskab, Energinets tariffer, elafgift, moms og elselskabets tillæg. Vælg Med afgifter og moms for at se prisen pr. kWh uden elselskabets tillæg." },
      ],
    },
    "solceller": {
      slug: "solceller",
      title: "Solcelle Beregner",
      description: "Beregn besparelse og tilbagebetalingstid for solceller.",
      metaTitle: "Solcelle Beregner: besparelse og tilbagebetalingstid",
      metaDescription: "Beregn besparelse og tilbagebetalingstid for solceller. Gratis beregner.",
      keywords: ["solceller", "solcelle beregner", "beregner", "gratis", String(AKTIVT_SATS_AAR)],
      ogTitle: "Solcelle Beregner: besparelse og tilbagebetalingstid",
      ogDescription: "Beregn besparelse og tilbagebetalingstid for solceller.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Solcelle Beregner",
      schemaDescription: "Gratis solcelle beregner. Beregn besparelse og tilbagebetalingstid for solceller.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Pris i Danmark?", answer: "60.000-100.000 DKK for 4-8 kWp inkl. montering." },
      { question: "Tilbagebetalingstid?", answer: `Typisk 7-12 år. Anlægget producerer typisk strøm i ${SOLCELLE_LEVETID_AAR_MIN}-${SOLCELLE_LEVETID_AAR_MAX} år i alt, så der er typisk 13-23 år tilbage med gratis strøm, når investeringen er betalt.` },
      { question: "Hvor kommer produktionstallet fra?", answer: "Når du indtaster postnummer, henter beregneren den forventede årsproduktion fra EU-Kommissionens PVGIS 5.3 ud fra placering, tagretning og hældning med 14 % systemtab. Uden postnummer bruges et estimat på 950 kWh pr. kWp." },
      { question: "Hvad får jeg for overskudsstrøm?", answer: "Overskud sælges typisk til spotpris uden afgifter. Beregneren bruger som standard den gennemsnitlige spotpris de seneste 12 måneder i dit prisområde. Den strøm, du selv bruger, sparer dig for den fulde elpris inkl. nettarif, afgifter og moms." },
      { question: "Nettoafregning?", answer: "Du kan sælge overskudsstrøm til elnettet." },
      { question: "Batteri?", answer: "Øger selvforsyningsgrad fra 30 % til 60-70 %, men øger tilbagebetalingstiden." },
      ],
    },
    "timepris": {
      slug: "timepris",
      title: "Timeprisberegner",
      description: "Find din freelance timepris inkl. skat, ferie og drift.",
      metaTitle: "Timeprisberegner: inkl. skat, ferie og drift",
      metaDescription: "Find din freelance timepris inkl. skat, ferie og drift. Gratis beregner.",
      keywords: ["timepris", "timeprisberegner", "beregner", "gratis", String(AKTIVT_SATS_AAR)],
      ogTitle: "Timeprisberegner: inkl. skat, ferie og drift",
      ogDescription: "Find din freelance timepris inkl. skat, ferie og drift.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Timeprisberegner",
      schemaDescription: "Gratis timeprisberegner. Find din freelance timepris inkl. skat, ferie og drift.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Beregn timepris som freelancer?", answer: "Start med ønsket nettoløn, tillæg skat (~45 %), drift, ferie, sygdom og admin-tid." },
      { question: "Normal konsulent-timepris?", answer: markedsprisFaqSvar("da") },
      { question: "Moms på timepris?", answer: "Ja, 25 % moms hvis omsætning over 50.000 DKK/år." },
      { question: "Fakturerbare timer?", answer: "Realistisk 100-130 timer/måned." },
      ],
    },
    "termin": {
      slug: "termin",
      title: "Terminsdato Beregner",
      description: "Beregn din terminsdato og se graviditetsuge.",
      metaTitle: "Terminsberegner: find terminsdato og graviditetsuge",
      metaDescription: "Find din terminsdato ud fra første dag i din sidste menstruation, og se, hvor langt du er i graviditeten.",
      keywords: ["termin", "terminsdato beregner", "beregner", "gratis", String(AKTIVT_SATS_AAR)],
      ogTitle: "Terminsberegner: find terminsdato og graviditetsuge",
      ogDescription: "Find din terminsdato ud fra første dag i din sidste menstruation, og se, hvor langt du er i graviditeten.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Terminsdato Beregner",
      schemaDescription: "Gratis terminsdato beregner. Beregn din terminsdato og se graviditetsuge.",
      schemaCategory: "HealthApplication",
      faqItems: [
      { question: "Hvordan beregnes terminsdatoen?", answer: "280 dage (40 uger) fra første dag i sidste menstruation." },
      { question: "Hvor præcis?", answer: "Ca. 5 % fødes på terminsdatoen. De fleste mellem uge 38 og 42." },
      { question: "Barsel i Danmark?", answer: `Mor har ret til ${BARSEL_VIST.motherBeforeBirthWeeks} uger før termin. Når forældrene bor sammen ved fødslen, har hver ${BARSEL_VIST.afterBirthWeeks} uger efter fødslen, hvoraf ${BARSEL_VIST.earmarkedWeeks} uger er øremærkede. Op til ${BARSEL_VIST.maxTransferableWeeks} uger kan overdrages under særlige betingelser.` },
      { question: "Tre trimestre?", answer: "1. trimester: uge 1-12. 2. trimester: uge 13-26. 3. trimester: uge 27-40." },
      ],
    },
    "moms": {
      slug: "moms",
      title: "Momsberegner",
      description: "Beregn dansk moms på 25 %. Læg moms til 1.000 kr. og få 1.250 kr. Træk også moms fra en pris inkl. moms, eller find momsandelen.",
      metaTitle: "Momsberegner: læg moms til, eller træk den fra",
      metaDescription: "Regn mellem priser med og uden dansk moms. Indtast et beløb, og se, hvor meget momsen udgør i kroner.",
      keywords: ["moms", "momsberegner", "moms baglæns", "moms excel", "MOMS-funktion", "hvordan beregner man moms", "moms uden moms", "beregner", "gratis", String(AKTIVT_SATS_AAR)],
      ogTitle: "Momsberegner: læg moms til, eller træk den fra",
      ogDescription: "Regn mellem priser med og uden dansk moms. Indtast et beløb, og se, hvor meget momsen udgør i kroner.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Momsberegner",
      schemaDescription: "Gratis momsberegner. Beregn dansk moms på 25 % med priser inkl. og ekskl. moms.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad er den danske momssats?", answer: "Den danske moms er 25 %. Varer og ydelser pålægges 25 % moms." },
      { question: "Hvordan beregner man moms?", answer: "Læg til: gang med 1,25. Træk fra: divider med 1,25. 100 kr ekskl. = 125 kr inkl." },
      { question: "Hvad er momsandelen?", answer: "Momsandelen i en pris inkl. moms er 20 % (25/125 = 0,20)." },
      { question: "Hvornår kan virksomheder trække moms fra?", answer: "Momsregistrerede virksomheder kan trække købsmoms fra og afregner med Skattestyrelsen." },
      { question: "Er der moms på bøger i Danmark?", answer: "Nej. Bøger, aviser og tidsskrifter er undtaget fra momsloven, så der betales ingen moms: en bog til 249 kr. koster 249 kr. I Sverige er bøger derimod 6 % moms." },
      { question: "Hvorfor er fødevarer ikke billigere med lavere moms?", answer: "Danmark har kun én momssats på 25 % og ingen reducerede satser, så fødevarer er 25 % moms: 80 kr. ekskl. moms koster 100 kr. inkl. moms. I Sverige er mad 12 % moms, fordi Sverige har satsen 25 %, 12 % og 6 %." },
      { question: "Hvordan trækker man 25 % moms fra et beløb?", answer: "Divider beløbet med 1,25: 1.250 kr. inkl. moms ÷ 1,25 = 1.000 kr. ekskl. moms. Momsbeløbet er forskellen på 250 kr., og momsandelen i en pris inkl. moms er 20 %, ikke 25 %." },
      { question: "Hvilke varer og ydelser er momsfrie?", answer: "Sundhedsydelser, undervisning, finansielle tjenesteydelser, udlejning af bolig, personbefordring i Danmark samt bøger, aviser og tidsskrifter er undtaget fra momsloven. Resten af handelsvarerne er 25 % moms — også forbrugsudstyr, telefoner og møbler." },
      { question: "Hvordan beregner man moms baglæns?", answer: "Del prisen med 1,25: 1.250 kr. inkl. moms ÷ 1,25 = 1.000 kr. ekskl. moms, og momsen var de 250 kr. Forskellen er den hurtigere vej, fordi momsen er 20 % af prisen med moms (1.250 × 0,20 = 250), men den giver et rundt tal på 499 kr. — 499 ÷ 1,25 = 399,20 kr. ekskl. moms." },
      { question: "Hvordan bruger man MOMS-funktionen i Excel?", answer: "Skriv =MOMS(A1;25;0;0) på et beløb uden moms — på 1.000 kr. giver den 250 kr. Prisen med moms er =A1+MOMS(A1;25;0;0), altså 1.250 kr. Til prisen baglæns kan du bruge =A1/1,25, og momsen i en pris med moms er =A1-A1/1,25. På dansk og svensk Excel bruger formler semikolon mellem argumenterne, på engelsk Excel bruges komma." },
      { question: "Hvorfor er der kun én momssats, når nogle lande har flere?", answer: "Danmark har kun satsen på 25 % og derfor ingen reducerede satser. Når en dansk pris er mindst 25 % dyrere end den udenlandske, må virksomheden opkræve dansk moms af forskellen. Den skal beregnes med 25 %, ikke med 20 % gentaget: 1,25 i fjerde potens er 2,4414, mens 20 % fratrukket fire gange kun giver 0,4096." },
      { question: "Hvad er momssatsen i Tyskland?", answer: landSvarSprogholdig("DE", "da", MOMS_FAQ_FORMAT.da) },
      { question: "Hvad er momssatsen i Holland?", answer: landSvarSprogholdig("NL", "da", MOMS_FAQ_FORMAT.da) },
      { question: "Hvilken momssats har EU's laveste og højeste land?", answer: satsUdenraekkeSvar("da", MOMS_FAQ_FORMAT.da) },
      { question: "Hvad er momssatsen i Norge?", answer: landSvarSprogholdig("NO", "da", MOMS_FAQ_FORMAT.da) },
      { question: "Hvad er momssatsen i Sverige?", answer: "Sverige har tre satser: 25 % standard, 12 % på mat, restaurang og hotell samt 6 % på bøger, kollektivtrafik og kultur. 100 kr. ekskl. moms koster 125 kr. inkl. moms på standard-satsen, 112 kr. ved 12 % og 106 kr. ved 6 %. Danmark har derimod kun 25 % og 0 % på bøger, aviser og tidsskrifter." },
      { question: importmomsSvar("da").spg1, answer: importmomsSvar("da").svar1 },
      { question: importmomsSvar("da").spg2, answer: importmomsSvar("da").svar2 },
    ],

    },
    "loen-efter-skat": {
      slug: "loen-efter-skat",
      title: `Løn efter skat ${aar} - Beregn din nettoløn gratis`,
      description: `Beregn din nettoløn ${aar}. Nyt skattesystem med mellemskat og topskat. Personfradrag ${loenBelob(PERSONFRADRAG)} Se hvad du får udbetalt efter skat, AM-bidrag (${AM_BIDRAG}) og pension. Gratis lønberegner.`,
      metaTitle: `Lønberegner ${aar}: beregn løn efter skat`,
      metaDescription: `Beregn din nettoløn pr. måned i ${aar}. Se, hvordan AM-bidrag, pension, fradrag, kommuneskat, mellemskat og topskat påvirker din udbetaling.`,
      keywords: ["løn efter skat", "lønberegner", "nettoløn", "beregn løn efter skat", "hvad får jeg udbetalt", "skat beregner", "bruttoløn til nettoløn", `løn ${aar}`, "skatteberegner", "am-bidrag"],
      ogTitle: `Lønberegner ${aar}: beregn løn efter skat`,
      ogDescription: loenEfterSkatOgBeskrivelse(),
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Lønberegner - Løn efter skat",
      schemaDescription: "Gratis lønberegner. Se hvad du får udbetalt efter skat, AM-bidrag og pension.",
      schemaCategory: "FinanceApplication",
      faqItems: loenEfterSkatFaqItems(KOMMUNESKAT_SNIT_PCT),
    },
    "brutto-netto": {
      slug: "brutto-netto",
      title: "Bruttoløn fra nettoløn",
      description: `Beregn hvilken bruttoløn du skal have for at få en bestemt udbetaling. Perfekt til lønforhandling. Opdateret med ${aar}-skattesatser.`,
      metaTitle: `Bruttoløn fra nettoløn: beregn før skat i ${aar}`,
      metaDescription: `Beregn hvilken bruttoløn du skal have for at få en bestemt udbetaling. Perfekt til lønforhandling. Opdateret med ${aar}-skattesatser.`,
      keywords: ["brutto netto beregner", "netto til brutto", "løn beregner", "hvad skal jeg tjene", "lønforhandling beregner", "bruttoløn beregner", "omvendt skatteberegning"],
      ogTitle: `Brutto/Netto Beregner ${aar}`,
      ogDescription: "Beregn hvilken bruttoløn du behøver for din ønskede udbetaling.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: `Brutto/Netto Beregner ${aar}`,
      schemaDescription: `Beregn hvilken bruttoløn du behøver for at få din ønskede udbetaling. Opdateret med ${aar}-satser.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan beregner jeg brutto fra netto?", answer: "Indtast din ønskede månedsløn efter skat, og beregneren finder den bruttoløn der giver dig netop denne udbetaling efter AM-bidrag, bundskat, kommuneskat og eventuel mellemskat/topskat." },
      { question: "Hvad er forskellen på brutto og netto?", answer: `Bruttoløn er din løn før skat og afgifter. Nettoløn er det du faktisk får udbetalt. Forskellen er AM-bidrag (8 %), bundskat (${bundskatPct(aar)}), kommuneskat (ca. 25 %) og eventuel mellemskat/topskat.` },
      { question: "Hvor meget skal jeg tjene for at få 25.000 kr. udbetalt?", answer: `Med gennemsnitlig kommuneskat (${formatNumber(SATSER_VIST.kommuneskatSnit * 100, "da", { maximumFractionDigits: 3 })} %) og uden kirkeskat skal du tjene ca. 40.000-42.000 kr. brutto for at få ca. 25.000 kr. udbetalt. Det præcise beløb afhænger af din kommune.` },
      { question: "Kan jeg bruge beregneren til lønforhandling?", answer: "Ja! Indtast den udbetaling du ønsker, og se hvilken bruttoløn du skal forhandle dig til. Husk at pension, fradrag og andre forhold også påvirker din udbetaling." },
      ],
    },
    "feriepenge": {
      slug: "feriepenge",
      title: `Feriepenge Beregner ${aar} - Se hvad du får udbetalt`,
      description: "Gratis feriepenge beregner. Beregn hvor meget du får udbetalt i feriepenge baseret på din løn. Se både brutto og netto feriepenge med aktuelle skattesatser.",
      metaTitle: `Feriepenge Beregner ${aar} - Se hvad du får udbetalt`,
      metaDescription: "Gratis feriepenge beregner. Beregn hvor meget du får udbetalt i feriepenge baseret på din løn. Se både brutto og netto feriepenge med aktuelle skattesatser.",
      keywords: ["feriepenge beregner", "beregn feriepenge", `feriepenge ${aar}`, "ferieberegner", "feriepenge udbetaling", "hvor meget i feriepenge", "feriekonto", "ferie med løn", "ferietillæg"],
      ogTitle: `Feriepenge Beregner ${aar}`,
      ogDescription: "Beregn dine feriepenge og se hvad du får udbetalt. Gratis ferieberegner.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Feriepenge Beregner",
      schemaDescription: "Gratis feriepenge beregner. Beregn hvor meget du får udbetalt i feriepenge.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan beregnes mine feriepenge?", answer: "Du optjener 12,5 % af din ferieberettigede løn i feriepenge. Det svarer til 2,08 feriedag per måned eller 25 dage om året (5 ugers ferie). Ved udbetaling trækkes AM-bidrag (8 %) og A-skat." },
      { question: "Hvornår kan jeg få mine feriepenge udbetalt?", answer: "Du kan anmode om udbetaling fra feriekonto.dk tidligst 1 måned før feriens start. Ved jobskifte kan ikke-afholdt ferie overføres eller udbetales. 5. ferieuge kan udbetales uden at afholde ferie efter ferieåret." },
      { question: "Hvad er forskellen på feriepenge og ferie med løn?", answer: "Timelønnede får feriepenge (12,5 % af lønnen opspares i FerieKonto). Månedslønnede funktionærer får ferie med løn - altså normal løn under ferie plus et ferietillæg på typisk 1 %." },
      { question: "Hvornår er ferieåret?", answer: "Med den nye ferielov (fra 2020) er optjeningsperioden 1. september til 31. august, og ferieåret løber fra 1. september til 31. december året efter. Du kan afholde ferie løbende." },
      { question: "Hvad sker der med mine feriepenge hvis jeg skifter job?", answer: "Ved jobskifte indbetaler din arbejdsgiver dine optjente feriepenge til FerieKonto. Du kan vælge at få dem udbetalt eller overføre dem til brug ved din nye arbejdsgiver." },
      { question: "Bliver feriepenge beskattet?", answer: "Ja, feriepenge beskattes som almindelig A-indkomst. Først trækkes AM-bidrag (8 %), derefter A-skat efter dit skattekort. Pengene indberettes automatisk til Skattestyrelsen." },
      { question: "Hvad er ferieberettiget løn?", answer: "Ferieberettiget løn inkluderer fast løn, bonus, provision, overtid og tillæg. Det inkluderer IKKE arbejdsgiverbetalt pension, skattefrie godtgørelser (kørsel, rejse) og lignende." },
      { question: "Kan jeg få feriepenge udbetalt uden at holde ferie?", answer: "Din 5. ferieuge kan udbetales uden at du holder ferie, men først efter ferieårets udløb. De første 4 ugers ferie skal som udgangspunkt afholdes som faktisk ferie." },
      ],
    },
    "dagpenge": {
      slug: "dagpenge",
      title: `Dagpengeberegner ${aar} - Beregn dine dagpenge`,
      description: DAGPENGE_BESKRIVELSE,
      metaTitle: `Dagpenge ${aar}: beregn din dagpengesats`,
      metaDescription: `Beregn dine dagpenge før skat i ${aar} ud fra din løn. Se satser for fuldtids- og deltidsforsikrede samt dimittender.`,
      keywords: ["dagpenge beregner", `dagpenge ${aar}`, "beregn dagpenge", "dagpenge sats", "a-kasse beregner", "arbejdsløshedsdagpenge", "dagpenge efter skat", `max dagpenge ${aar}`, `dagpenge sats ${aar}`, `dagpenge sats ${aar} nyuddannet`, "dagpenge nyuddannet sats", `dagpenge sats ${aar} efter skat`, `dimittendsats ${aar}`],
      ogTitle: `Dagpenge ${aar}: beregn din dagpengesats`,
      ogDescription: `Beregn dine dagpenge før skat i ${aar} ud fra din løn. Se satser for fuldtids- og deltidsforsikrede samt dimittender.`,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: `Dagpengeberegner ${aar}`,
      schemaDescription: "Beregn hvad du kan få i dagpenge baseret på din tidligere løn",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan beregnes dagpenge?", answer: `Dagpenge beregnes som ${DAGPENGE_PROCENT_TEKST} % af din løn efter fradrag af ${DAGPENGE_AM_PROCENT_TEKST} % AM-bidrag, dog højst maxsatsen på ${DAGPENGE_MAX_TEKST}/md i ${aar}. Din A-kasse ser på din gennemsnitlige indtægt de seneste 12 måneder.` },
      { question: `Hvad er maxsatsen for dagpenge i ${aar}?`, answer: `I ${aar} er den maksimale dagpengesats ${DAGPENGE_MAX_TEKST}/md før skat for fuldtidsforsikrede. Med beskæftigelsestillæg kan satsen de første 3 måneder være op til ${DAGPENGE_TILLAEG_TEKST}/md.` },
      { question: "Hvad er beskæftigelsestillægget?", answer: `Beskæftigelsestillægget er et ekstra tillæg de første 3 måneders ledighed, som kan give op til ${DAGPENGE_TILLAEG_TEKST}/md i ${aar}. Tillægget kræver at du opfylder visse beskæftigelseskrav.` },
      { question: "Hvor længe kan jeg få dagpenge?", answer: `Dagpengeperioden er normalt 2 år (${DAGPENGE_PERIODE_TIMER_TEKST} timer) inden for ${DAGPENGE_VIST.indkomstkravAar} år. Perioden kan forlænges ved arbejde eller uddannelse.` },
      { question: "Skal jeg betale skat af dagpenge?", answer: dagpengeEfterSkatFaqSvar(aar) },
      { question: "Hvornår har jeg ret til dagpenge?", answer: `Du skal have været medlem af en A-kasse i mindst ${DAGPENGE_VIST.aKasseMedlemskabMdr} måneder, have haft en vis indkomst (indkomstkravet på ca. ${DAGPENGE_INDKOMSTKRAV_TEKST} over ${DAGPENGE_VIST.indkomstkravAar} år), og være aktivt jobsøgende og tilmeldt jobcentret.` },
      { question: `Hvad er dagpengesatsen for nyuddannet i ${aar}?`, answer: dagpengeNyuddannetFaqSvar(aar) },
      { question: "Hvor længe har nyuddannede ret til dagpenge?", answer: dagpengeNyuddannetPeriodeFaqSvar(aar) },
      ],
    },
    "sygedagpenge": {
      slug: "sygedagpenge",
      title: `Sygedagpenge ${aar}`,
      description: `Beregn dine sygedagpenge for ${aar}. Se din ugentlige sats, arbejdsgiverperiode, kommunal udbetaling og løntab ved sygdom.`,
      metaTitle: `Sygedagpenge Beregner - Beregn din sats ${aar}`,
      metaDescription: `Beregn dine sygedagpenge for ${aar}. Se din ugentlige sats, arbejdsgiverperiode, kommunal udbetaling og løntab ved sygdom.`,
      keywords: ["sygedagpenge beregner", `sygedagpenge ${aar}`, "sygedagpenge sats", "sygdom løn", "sygemelding", "arbejdsgiverperiode", "mulighedserklæring", "sygedagpenge selvstændig"],
      ogTitle: `Sygedagpenge Beregner - Beregn din sats ${aar}`,
      ogDescription: "Beregn sygedagpenge, se arbejdsgiverperiode og løntab ved sygdom.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Sygedagpenge Beregner",
      schemaDescription: `Beregn dine sygedagpenge for ${aar}. Se ugentlig sats, arbejdsgiverperiode og løntab.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad er sygedagpenge?", answer: "Sygedagpenge er en ydelse, der erstatter din løn, når du er syg og ikke kan arbejde. Lønmodtagere, selvstændige og ledige kan modtage sygedagpenge, hvis de opfylder beskæftigelseskravet." },
      { question: "Hvor meget får jeg i sygedagpenge?", answer: `Sygedagpenge svarer til din timeløn efter AM-bidrag gange dit ugentlige timetal, dog højst ${kr(SYGEDAGPENGE_VIST.maxUgeSats)} kr. pr. uge og ${formatNumber(SYGEDAGPENGE_VIST.maxTimeSats, "da", { minimumFractionDigits: 2 })} kr. pr. time i ${aar}${FL_SYGEDAGPENGE}. Mange arbejdsgivere supplerer op til fuld løn ifølge overenskomst.` },
      { question: "Hvad er arbejdsgiverperioden?", answer: "Arbejdsgiverperioden er de første 30 kalenderdage af sygefraværet, hvor din arbejdsgiver betaler sygedagpengene. Herefter overtager kommunen udbetalingen." },
      { question: "Hvad er en mulighedserklæring?", answer: "En mulighedserklæring er et dokument, som din arbejdsgiver kan bede om fra dag 1 af dit sygefravær. Den beskriver dine muligheder for at arbejde helt eller delvist under sygdommen og udfyldes af dig, din arbejdsgiver og din læge." },
      { question: "Hvor længe kan jeg få sygedagpenge?", answer: "Kommunen revurderer din sag efter 22 uger inden for de seneste 9 måneder. Sygedagpengene kan forlænges, f.eks. hvis du afventer behandling, er under revalidering, eller der afventes afklaring til fleksjob eller førtidspension." },
      { question: "Kan selvstændige få sygedagpenge?", answer: "Ja, selvstændige kan få sygedagpenge efter 2 ugers sygdom (med mindre de har tegnet en sygedagpengeforsikring, der giver ret fra 1. eller 3. fraværsdag). Satsen beregnes ud fra den seneste årsopgørelse." },
      ],
    },
    "pension": {
      slug: "pension",
      title: "Pensionsberegner",
      description: pensionDa.description,
      metaTitle: pensionDa.metaTitle,
      metaDescription: pensionDa.metaDescription,
      keywords: ["pension"],
      ogTitle: pensionDa.ogTitle,
      ogDescription: pensionDa.ogDescription,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Pensionsberegner - Beregn din pension",
      schemaDescription: `Gratis pensionsberegner. Beregn folkepensionen for ${aar} og se hvor meget din opsparing giver pr. måned, når du går på pension.`,
      schemaCategory: "FinanceApplication",
      faqItems: pensionFaqItems(),
    },
    "folkepension": {
      slug: "folkepension",
      ...folkepensionSideTekst(aar),
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaCategory: "FinanceApplication",
    },
    "aeldrecheck": {
      slug: "aeldrecheck",
      ...aeldrecheckSideTekst(aar),
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaCategory: "FinanceApplication",
    },
    "pensionsalder": {
      slug: "pensionsalder",
      title: "Beregn din folkepensionsalder",
      description:
        "Beregn din folkepensionsalder ud fra din fødselsdato. Se din kohort, hvornår du fylder alderen, og den første dag du kan få udbetalt folkepension.",
      metaTitle: `Pensionsalder beregner: født i ${PENSIONSALDER_EKSEMPEL.getFullYear()} giver ${pensionsalderEksempel().alderTekst}`,
      metaDescription:
        "Find din folkepensionsalder ud fra fødselsdatoen: 67 år født 1955-1962, 68 år 1963-1966, 69 år 1967-1970 og 70 år fra 1971. Kilde: borger.dk.",
      keywords: [
        "folkepensionsalder",
        "pensionsalder beregner",
        "pensionsalder født 1964",
        "pensionsalder født 1967",
        "hvornår kan jeg gå på pension",
        "pensionsalder danmark",
        "folkepensionsalder 2026",
        "pensionsalderskema",
      ],
      ogTitle: "Folkepensionsalder beregner - se din alder ud fra din fødselsdato",
      ogDescription:
        "Slå din folkepensionsalder op i skemaet fra borger.dk og se, hvornår du kan få udbetalt folkepension.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Folkepensionsalder beregner",
      schemaDescription:
        "Beregn din folkepensionsalder ud fra fødselsdatoen og se den første dag, du kan få udbetalt folkepension.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        {
          question: "Hvornår kan jeg gå på folkepension?",
          answer:
            "Det afhænger af, hvornår du er født. Alderen følger fødselårgangene: 67 år for dem født fra 1955 til 1962, 68 år for 1963-1966, 69 år for 1967-1970 og 70 år for dem født i 1971 eller senere. Indtast din fødselsdato i beregneren, og den viser både alderen og den første dag, du kan få udbetalt.",
        },
        {
          question: "Hvad er min folkepensionsalder, hvis jeg er født i 1967?",
          answer:
            "Hvis du er født i 1967 eller senere i perioden frem til 1970, er din folkepensionsalder 69 år — uanset hvilken dag i året du er født. Folkepension kan udbetales fra den 1. i måneden efter, at du fylder 69 år.",
        },
        {
          question: "Hvad gælder der, hvis jeg er født i 1971 eller senere?",
          answer:
            "Ifølge skemaet fra borger.dk er folkepensionsalderen 70 år for årgangene fra 1971. Så sent som 2026 er tallet 70 år for disse årgange, men folkepensionsalderen tilpasses løbende den gennemsnitlige levealder, så alderen kan blive sat op igen.",
        },
        {
          question: "Får jeg udbetalt på min fødselsdag?",
          answer:
            "Nej. Du har ret til folkepension fra den 1. i måneden efter, at du når folkepensionsalderen, og den udbetales bagud. Når du alderen den 15. marts, har du altså ret til pension fra 1. april.",
        },
        {
          question: "Kan jeg gå på pension før folkepensionsalderen?",
          answer:
            "Ja, hvis du opfylder kravene til tidlig pension: du kan gå op til 3 år før, hvis du har været længe nok på arbejdsmarkedet, fra du fyldte 16. Er du født i 1963, 1964 eller 1965, kan du fra 2027 gå op til 4 år før. Retten afhænger af din anciennitet, og beregneren til folkepensionsalder viser kun, hvornår folkepensionen kan indgå.",
        },
        {
          question: "Er folkepensionsalderen det samme for alle i min familie?",
          answer:
            "Nej, alderen følger fødselsåret, så du og dine søskende eller din ægtefælle kan have forskellig alder. Når I er født i samme kalenderår, har I derimod samme kohort, også selv I har fødselsdag forskellige dage.",
        },
      ],
    },
    "efterloen": {
      slug: "efterloen",
      title: `Efterløn beregner ${aar} - Se hvad du kan få udbetalt`,
      description: efterloenDescription(),
      metaTitle: `Efterløn beregner ${aar} - Se hvad du kan få udbetalt`,
      metaDescription: efterloenMetaDescription(),
      keywords: ["efterløn", "efterløn beregner", `efterlønssats ${aar}`, "beregn efterløn", "hvornår kan jeg gå på efterløn", "efterløn alder", "efterløn sats", "efterlønsbidrag", "tidlig pension"],
      ogTitle: `Efterløn beregner ${aar}`,
      ogDescription: `Beregn hvad du kan få i efterløn. Gratis beregner med ${aar} satser.`,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Efterløn beregner",
      schemaDescription: "Beregn hvad du kan få i efterløn og se betingelser for ordningen.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad er efterløn?", answer: "Efterløn er en frivillig tilbagetrækningsordning for ældre lønmodtagere og selvstændige. Du kan gå på efterløn nogle år før folkepensionsalderen, hvis du opfylder betingelserne." },
      { question: `Hvad er efterlønssatsen i ${aar}?`, answer: efterloenFaqSvar[`Hvad er efterlønssatsen i ${aar}?`] },
      { question: "Hvornår kan jeg gå på efterløn?", answer: efterloenAldersSvar() },
      { question: "Hvad er betingelserne for efterløn?", answer: "Du skal have betalt efterlønsbidrag i mindst 30 år, være medlem af en a-kasse, være tilmeldt efterlønsordningen, og have ret til dagpenge på overgangstidspunktet." },
      { question: "Kan jeg arbejde mens jeg er på efterløn?", answer: efterloenFaqSvar["Kan jeg arbejde mens jeg er på efterløn?"] },
      { question: "Hvad er efterlønspræmien?", answer: efterloenFaqSvar["Hvad er efterlønspræmien?"] },
      { question: "Kan jeg få efterløn hvis jeg bor i udlandet?", answer: "Du kan som udgangspunkt kun få efterløn, hvis du bor i Danmark eller et andet EØS-land. Der er særlige regler for ophold uden for EØS." },
      { question: "Hvad sker der med min pension hvis jeg vælger efterløn?", answer: "Din pensionsopsparing påvirker ikke din ret til efterløn, men store pensionsudbetalinger kan reducere din efterløn. Udbetaling fra pension tæller som indkomst." },
      ],
    },
    "aldersopsparing": {
      slug: "aldersopsparing",
      title: `Aldersopsparing: Hvor meget må du indbetale?`,
      description: `Du må indbetale ${daKr(VIST.aldersopsparing.grundbeloeb)} kr. i ${aar} til aldersopsparing uden afgift, eller normalt ${daKr(VIST.aldersopsparing.hoejtBeloeb)} kr. fra det syvende år før din folkepensionsalder. Der er intet fradrag, men udbetalingen er skattefri. Beregn din beløbsgrænse og se hvad der kommer ud.`,
      metaTitle: `Aldersopsparing: Beregn din grænse og afgift`,
      metaDescription: `Beregn din grænse for aldersopsparing. Se, hvordan arbejdsgiverens indbetaling tæller med, og hvornår 10-års-reglen kan begrænse dit indskud.`,
      keywords: ["aldersopsparing", "aldersopsparing beregner", "hvor meget må jeg indbetale", "aldersopsparing skat", "aldersopsparing skattefradrag", `aldersopsparing ${aar}`, `${daKr(VIST.aldersopsparing.hoejtBeloeb)} kr.`, `${daKr(VIST.aldersopsparing.grundbeloeb)} kr.`, "skattekode 33", "PAL-skat aldersopsparing", "aldersopsparing udbetaling"],
      ogTitle: `Aldersopsparing: Beregn din grænse og afgift`,
      ogDescription: `Beregn din grænse for aldersopsparing. Se, hvordan arbejdsgiverens indbetaling tæller med, og hvornår 10-års-reglen kan begrænse dit indskud.`,
      category: "Pension",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Aldersopsparing beregner",
      schemaDescription: `Beregn hvor meget du må indbetale til aldersopsparing i ${aar} og hvad du får skattefrit ud.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: `Hvor meget må jeg indbetale til aldersopsparing i ${aar}?`, answer: `Du og din arbejdsgiver kan tilsammen indbetale op til ${daKr(VIST.aldersopsparing.grundbeloeb)} kr. om året i ${aar} uden at betale afgift. Fra det syvende indkomstår før det indkomstår, hvor du når folkepensionsalderen, kan beløbet normalt stige til ${daKr(VIST.aldersopsparing.hoejtBeloeb)} kr.` },
        { question: "Er der fradrag ved indbetaling til aldersopsparing?", answer: "Nej. Det er den store forskel fra ratepension og livrente: der er intet fradrag, og du indbetaler penge, du allerede har betalt skat for. Skattefordelen kommer først ved udbetalingen, som er skatte- og afgiftsfri." },
        { question: "Hvad er skattekode 33?", answer: "Det er den skattekode, Skattestyrelsen registrerer din aldersopsparing med. Selve indbetalingen har ingen fradragskode, fordi den ikke giver fradrag." },
        { question: "Hvordan beskattes afkastet af aldersopsparing?", answer: "Afkastet beskattes med 15,3 % i pensionsafkastskat (PAL) år for år. Skatten beregner og indbetaler dit pensionsselskab, så du skal ikke selv foretage dig noget." },
        { question: "Hvad sker der, hvis jeg indbetaler for meget?", answer: "Som udgangspunkt betaler du 20 % af det beløb, der ligger over din grænse. Er du afskåret fra den høje grænse efter 10-års-reglen, kan afgiften i stedet være 40 % af beløbet over grundbeløbet." },
        { question: "Hvornår kan jeg få min aldersopsparing udbetalt?", answer: "Din tidligste udbetaling afhænger af din fødselsdato og af, hvornår ordningen blev oprettet. Se tabellen for nyere ordninger, og tjek din aftale for eventuelle ældre rettigheder." },
        { question: "Er udbetalingen fra aldersopsparing skattefri?", answer: "Ja. Udbetalingen er skatte- og afgiftsfri, når den sker efter reglerne i ordningen. Den tæller ikke som personlig indkomst og påvirker derfor ikke din trækprocent, mellemskat eller topskat." },
        { question: "Kan jeg både have aldersopsparing og ratepension?", answer: "Ja. Indbetaling til ratepension bruger ikke af grænsen på din aldersopsparing. Det er udbetalinger fra ratepensionen, der kan få betydning for den høje grænse." },
        { question: "Kan jeg indbetale til mine børns aldersopsparing?", answer: `Ja. Beløbsgrænsen beregnes for barnet selv ud fra dets egen folkepensionsalder, så for de fleste børn bliver den ${daKr(VIST.aldersopsparing.grundbeloeb)} kr. om året.` },
      ],
    },
    "topskat": {
      slug: "topskat",
      title: `Topskat ${aar}`,
      description: topskatBeskrivelse(),
      metaTitle: `Topskat ${aar}: skatteberegner og beløbsgrænser`,
      metaDescription: topskatBeskrivelse(),
      keywords: ["topskat beregner", "betaler jeg topskat", `topskat ${aar}`, "topskattegrænse", `mellemskat ${aar}`, "effektiv skat", "marginalskat", "skatteberegner"],
      ogTitle: `Topskat ${aar}: skatteberegner og beløbsgrænser`,
      ogDescription: topskatBeskrivelse(),
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: `Topskat Beregner ${aar}`,
      schemaDescription: `Beregn om du betaler mellemskat eller topskat med ${aar}-satser. Se effektiv og marginal skatteprocent.`,
      schemaCategory: "FinanceApplication",
      faqItems: topskatFaqItems(),
    },
    "skattefradrag": {
      slug: "skattefradrag",
      title: `Skattefradrag ${aar}`,
      description: `Beregn din samlede skattebesparelse fra kørselsfradrag, rentefradrag, håndværkerfradrag, fagforening og a-kasse. Se ${aar}-satser og grænser.`,
      metaTitle: `Skattefradrag Beregner - Beregn alle fradrag ${aar}`,
      metaDescription: `Beregn din samlede skattebesparelse fra kørselsfradrag, rentefradrag, håndværkerfradrag, fagforening og a-kasse. Se ${aar}-satser og grænser.`,
      keywords: ["skattefradrag beregner", `fradrag ${aar}`, "kørselsfradrag", "rentefradrag", "håndværkerfradrag", "fagforening fradrag", "a-kasse fradrag", "skattebesparelse", "boligjobordning"],
      ogTitle: `Skattefradrag Beregner - Beregn alle fradrag ${aar}`,
      ogDescription: "Beregn din samlede skattebesparelse fra kørsel, renter, håndværker, fagforening og a-kasse.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Skattefradrag Beregner",
      schemaDescription: "Beregn din samlede skattebesparelse fra alle fradrag: kørsel, renter, håndværker, fagforening og a-kasse.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad er kørselsfradrag?", answer: `Kørselsfradrag (befordringsfradrag) er et fradrag for transport mellem hjem og arbejde. Du kan få fradrag for kørsel over 24 km dagligt (12 km hver vej), uanset om du kører bil, cykel eller bruger offentlig transport. Satsen er ${koerselsTal(aar).lav} kr./km for 25-120 km og ${koerselsTal(aar).hoej} kr./km derover i ${aar}.` },
      { question: "Hvad er rentefradrag?", answer: "Rentefradrag er et fradrag for renteudgifter på lån — fx boliglån, billån og SU-lån. Fradragsværdien er 33,6 % op til 50.000 kr. renteudgifter og 25,6 % oveni. Det betyder, at du sparer ca. 336 kr. i skat for hver 1.000 kr. du betaler i renter, indtil du når grænsen." },
      { question: "Hvad dækker håndværkerfradraget?", answer: `Boligjobordningen er delt i to ordninger i ${aar}. Håndværkerfradraget dækker arbejdsløn til grønne og energibesparende forbedringer — isolering, energirigtige vinduer og døre, varmepumpe, solceller og ladestander — op til ${daKr(SKATTEFRADRAG_VIST.haandvaerkerMax)} kr. pr. person. Maling og andet almindeligt vedligeholdelse er ikke længere omfattet. Servicefradraget har sit eget loft på ${daKr(SKATTEFRADRAG_VIST.servicefradragMax)} kr. pr. person for private serviceydelser i hjemmet: rengøring, vinduespudsning, havearbejde, snerydning og børnepasning i hjemmet. Kun arbejdsløn — ikke materialer — kan fradrages i begge ordninger.` },
      { question: "Kan jeg trække fagforening fra i skat?", answer: `Ja, du kan trække kontingent til fagforening fra op til ${daKr(SKATTEFRADRAG_VIST.fagforeningMax)} kr. årligt i ${aar}. A-kasse-kontingent kan trækkes fuldt fra uden loft. Begge fradrages som ligningsmæssige fradrag.` },
      { question: "Hvornår skal jeg indberette fradrag?", answer: "De fleste fradrag indberettes automatisk af din arbejdsgiver, bank eller fagforening. Kørselsfradrag og håndværkerfradrag skal du selv indberette via skat.dk. Fristen er typisk 1. maj for årsopgørelsen." },
      ],
    },
    "aktieskat": {
      slug: "aktieskat",
      title: `Aktieskat ${aar}`,
      description: aktieskatBeskrivelse(),
      metaTitle: `Aktieskat Beregner ${aar} - Beregn skat på aktier`,
      metaDescription: aktieskatBeskrivelse(),
      keywords: ["aktieskat beregner", "skat på aktier", "aktieindkomst skat", "aktiesparekonto", "ASK skat", "27 procent aktieskat", "42 procent aktieskat", "progressionsgrænse aktier", "lagerbeskatning", "realisationsbeskatning"],
      ogTitle: `Aktieskat Beregner ${aar} - Frit depot vs. ASK`,
      ogDescription: aktieskatOgBeskrivelse(),
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: `Aktieskat Beregner ${aar}`,
      schemaDescription: aktieskatSchemaBeskrivelse(),
      schemaCategory: "FinanceApplication",
      faqItems: aktieskatFaqItems(),
    },
    "arveafgift": {
      slug: "arveafgift",
      title: "Arveafgiftsberegner",
      description: `Beregn arveafgift i Danmark. Se hvor meget du skal betale i boafgift baseret på din relation til afdøde. Gratis beregner med ${aar} satser og regler.`,
      metaTitle: ARVE_EKSEMPEL_TEKST,
      metaDescription: `Beregn arveafgift i Danmark. Se hvor meget du skal betale i boafgift baseret på din relation til afdøde. Gratis beregner med ${aar} satser og regler.`,
      keywords: ["arveafgift"],
      ogTitle: ARVE_EKSEMPEL_TEKST,
      ogDescription: "Beregn arveafgift i Danmark. Se hvor meget du skal betale i boafgift baseret på din relation til afdøde. Gratis beregner",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Arveafgift beregner - Beregn arveafgift i Danmark",
      schemaDescription: `Gratis arveafgift beregner. Beregn boafgift baseret på din relation: ægtefælle (fritaget), børn (15 %), søskende (${SOESKENDE_NAER ? "15 %" : "15 % + 25 % tillægsafgift"}).`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: `Hvad er arveafgiften i Danmark i ${aar}?`, answer: `I ${aar} betaler nærmeste familie (børn, børnebørn, forældre) 15 % boafgift af arv over bundfradraget på ${ARVE_BUNDFRADRAG_TEKST} kr. Ægtefæller er helt fritaget. ${SOESKENDE_NAER ? "Søskende betaler også kun 15 % boafgift. Andre arvinger" : "Søskende og andre"} betaler 15 % boafgift plus 25 % tillægsafgift af arven efter boafgiften.` },
      { question: "Kan ægtefæller undgå arveafgift?", answer: "Ja, ægtefæller er fuldstændig fritaget for arveafgift i Danmark uanset beløbets størrelse. Det anbefales ofte at oprette ægtepagt, så den længstlevende ægtefælle sikres bedst muligt." },
      { question: "Hvad er tillægsafgift på arv?", answer: "Tillægsafgift er en ekstra afgift på 25 % af arven efter fradrag af boafgiften. Der er intet bundfradrag for tillægsafgiften. Den gælder for andre arvinger, der ikke er i direkte op- eller nedstigende linje, og for søskende ved dødsfald til og med 31. december 2026." },
      { question: `Hvad er bundfradraget for arveafgift i ${aar}?`, answer: `Bundfradraget er ${ARVE_BUNDFRADRAG_TEKST} kr i ${aar}. Det betyder, at de første ${ARVE_BUNDFRADRAG_TEKST} kr af arven er afgiftsfri for alle arvinger undtagen ægtefæller (som er helt fritaget).` },
      { question: "Betaler børnebørn samme arveafgift som børn?", answer: "Ja, børnebørn betaler samme sats som biologiske børn: 15 % boafgift uden tillægsafgift. Der er dog en undtagelse, hvis barnets forældre stadig lever — i så fald arver bedsteforældrenes formue typisk gennem forældrene først." },
      { question: "Hvornår skal arveafgift betales?", answer: "Arveafgiften skal betales til Skattestyrelsen inden 1 år efter dødsfaldet. Boet afvikles typisk gennem en bobestyrer eller advokat, som sørger for at beregne og afregne afgifterne." },
      { question: "Ændres reglerne for søskende i 2027?", answer: "Ja. Tillægsafgiften for søskende er afskaffet fra 1. januar 2027. Er afdøde død den 1. januar 2027 eller senere, betaler søskende kun 15 % boafgift. Ved dødsfald til og med 31. december 2026 er den effektive sats op til 36,25 %." },
      { question: "Skal man betale arveafgift af forsikringer?", answer: "Forsikringsudbetalinger der tilfalder en navngiven begunstiget (fx livsforsikring) indgår som udgangspunkt ikke i boet og er dermed ikke underlagt boafgift. Men beløbet kan i stedet være omfattet af afgiftspligt efter forsikringsaftalelovens regler." },
      ],
    },
    "gaveafgift": {
      slug: "gaveafgift",
      title: `Gaveafgift ${aar} - hvor meget må du give skattefrit?`,
      description: `Giv op til ${GAVE_NAER_TEKST} kr. afgiftsfrit til nær familie i ${aar}. Beregn gaveafgiften, hvis gaven er større. Gratis beregner med ${aar}-satser fra Skattestyrelsen.`,
      metaTitle: GAVE_EKSEMPEL_TEKST,
      metaDescription: `Hvor meget må du give skattefrit i ${aar}? Nær familie: ${GAVE_NAER_TEKST} kr., svigerbørn: ${GAVE_SVIGER_TEKST} kr. Beregn gaveafgiften på det overskydende beløb.`,
      keywords: ["gaveafgift", `gaveafgift ${aar}`, "hvor meget må jeg give i gave", "afgiftsfri gave", "gave til børn afgift", "gaveafgift beregner", `skattefri gave ${aar}`],
      ogTitle: GAVE_EKSEMPEL_TEKST,
      ogDescription: `Beregn gaveafgiften i ${aar}. Nær familie kan modtage ${GAVE_NAER_TEKST} kr. afgiftsfrit, svigerbørn ${GAVE_SVIGER_TEKST} kr.`,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: `Gaveafgift beregner ${aar}`,
      schemaDescription: `Gratis gaveafgift beregner med ${aar}-satser. Se hvor meget du må give afgiftsfrit til nær familie (${GAVE_NAER_TEKST} kr.) og svigerbørn (${GAVE_SVIGER_TEKST} kr.), og hvad afgiften bliver af resten.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: `Hvor meget må jeg give skattefrit i ${aar}?`, answer: `Du kan give op til ${GAVE_NAER_TEKST} kr. afgiftsfrit til et familiemedlem i din nærmeste familie i ${aar}. Det gælder børn, stedbørn og deres børn, forældre, samlever og plejebørn. Beløbet er pr. gavemodtager pr. kalenderår.` },
      { question: `Hvad er gaveafgiften i ${aar}?`, answer: `Gaveafgiften er som hovedregel 15 % af det beløb, der overstiger det afgiftsfrie beløb på ${GAVE_NAER_TEKST} kr. Giver du fx 100.000 kr. til et barn, betaler du 15 % af ${formatNumber(100_000 - GAVE_RELATIONER.naer.bundfradrag, "da")} kr. = ${formatNumber(beregnGaveafgift(100_000, "naer", aar)!.afgift, "da")} kr.` },
      { question: "Hvor meget må jeg give til et svigerbarn?", answer: `For svigerbørn er det afgiftsfrie beløb lavere: ${GAVE_SVIGER_TEKST} kr. i ${aar}. Giver du mere, skal der betales 15 % i gaveafgift af det overskydende beløb.` },
      { question: "Betaler bedsteforældre og stedforældre en anden sats?", answer: `Ja. Er gavemodtageren en bedsteforælder eller stedforælder, er satsen 36,25 % af beløbet over det afgiftsfrie beløb på ${GAVE_NAER_TEKST} kr. i ${aar}.` },
      { question: "Hvornår skal gaven anmeldes?", answer: "Gaver over det afgiftsfrie beløb skal anmeldes til Skattestyrelsen senest 1. maj året efter, at gaven er modtaget. Gaveafgiften skal betales samme dag, som anmeldelsen sendes ind." },
      { question: "Er gaver mellem ægtefæller afgiftsfrie?", answer: "Ja, som hovedregel kan ægtefæller frit give hinanden gaver, også selvom beløbet overstiger det afgiftsfrie beløb. Det gælder dog ikke, hvis ægteskabet er ophørt ved separation eller skilsmisse, når gaven modtages." },
      { question: "Skal gaver til venner og søskende beskattes?", answer: SOESKENDE_NAER
        ? `Gaver til venner, bekendte og fjernere familie som nevøer og niecer er ikke omfattet af gaveafgift. Modtageren skal i stedet skrive beløbet på sin årsopgørelse som anden personlig indkomst. Fra 1. januar 2027 hører søskende til den nærmeste familie: de kan få ${GAVE_NAER_TEKST} kr. afgiftsfrit og betaler 15 % gaveafgift af resten.`
        : "Gaver til venner, bekendte og fjernere familie som søskende, nevøer og niecer er ikke omfattet af gaveafgift. Modtageren skal i stedet skrive beløbet på sin årsopgørelse som anden personlig indkomst. Fra 1. januar 2027 bliver søskende omfattet af de almindelige gaveafgiftsregler." },
      { question: "Er lejlighedsgaver skattefrie?", answer: "Almindelige gaver til jul, fødselsdag, konfirmation, bryllup og lignende af beskeden værdi er skattefrie. Det er de store pengegaver ud over det afgiftsfrie beløb, der udløser gaveafgift." },
      ],
    },
    "kirkeskat": {
      slug: "kirkeskat",
      title: `Kirkeskat ${aar} - hvor meget betaler du i kirkeskat?`,
      description: `Beregn din kirkeskat for ${aar}. Satsen varierer kommune til kommune - København er ${KIRKESKAT_KBH_TEKST} %, Frederiksberg ${KIRKESKAT_FRB_TEKST} % og den gennemsnitlige sats er ${KIRKESKAT_SNIT_TEKST} %. Meld dig ud af folkekirken og spar hele beløbet.`,
      metaTitle: `Kirkeskat ${aar}: ${kr(KIRKESKAT_EKSEMPEL_INDKOMST)} kr. i København = ${kr(beregnKirkeskat(KIRKESKAT_EKSEMPEL_INDKOMST, "København")!.kirkeskat)} kr.`,
      metaDescription: `Beregn din kirkeskat i ${aar}. Satsen varierer kommune til kommune (fx ${KIRKESKAT_KBH_TEKST} % i København), og den gennemsnitlige er ${KIRKESKAT_SNIT_TEKST} %.`,
      keywords: ["kirkeskat", `kirkeskat ${aar}`, "kirkeskat beregner", "hvad er kirkeskat", "hvad koster kirkeskat", "kirkeskat sats", "melde ud af folkekirken", "spare penge kirkeskat"],
      ogTitle: `Kirkeskat ${aar} - beregn din kirkeskat`,
      ogDescription: `Beregn din kirkeskat i ${aar}. Satsen varierer kommune til kommune, og du sparer hele beløbet ved at melde dig ud af folkekirken.`,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: `Kirkeskat beregner ${aar}`,
      schemaDescription: `Gratis kirkeskat beregner med ${aar}-satser. Se din kirkeskat ud fra din skattepligtige indkomst og din kommune, og hvor meget du sparer ved at melde dig ud af folkekirken.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad er kirkeskat?", answer: "Kirkeskat er en skat til den danske folkekirke, som betales af medlemmer af kirken. Satsen varierer kommune til kommune, og grundlaget er din skattepligtige indkomst efter fradrag. Kirkeskat indregnes automatisk i din forskudsopgørelse." },
      { question: `Hvad er kirkeskattesatsen i ${aar}?`, answer: `Satsen varierer kommune til kommune. Her er nogle eksempler: København ${KIRKESKAT_KBH_TEKST} %, Frederiksberg ${KIRKESKAT_FRB_TEKST} %, Aarhus ${KIRKESKAT_AAR_TEKST} %, Odense ${KIRKESKAT_ODD_TEKST} % og Aalborg ${KIRKESKAT_AAL_TEKST} %. Den gennemsnitlige kirkeskattesats i Danmark er ${KIRKESKAT_SNIT_TEKST} %.` },
      { question: "Hvor meget sparer jeg ved at melde mig ud?", answer: `Hvis du melder dig ud af folkekirken, sparer du hele kirkeskatten. For en person med en skattepligtig indkomst på ${kr(KIRKESKAT_EKSEMPEL_INDKOMST)} kr. i København (sats: ${KIRKESKAT_KBH_TEKST} %) er det ${kr(beregnKirkeskat(KIRKESKAT_EKSEMPEL_INDKOMST, "København")!.kirkeskat)} kr. pr. år.` },
      { question: "Hvordan regner man kirkeskat ud?", answer: "Kirkeskatten er din skattepligtige indkomst ganget med satsen for din kommune, afrundet til hele kroner. Eksempler: " + KIRKESKAT_EKSEMPEL_TEKST + "." },
      { question: "Kan man melde sig ud af folkekirken?", answer: "Ja, du kan melde dig ud af folkekirken når som helst, gratis, og altid melde dig ind igen. Det sker via skat.dk eller ved at kontakte din sognepræst." },
        { question: "Hvad er forskellen på skatteprocent og kirkeskat?", answer: "Skatteprocent er den samlede skat af din indkomst. Kirkeskat er én del af den — en skat til folkekirken, som kun medlemmer af folkekirken betaler. Se vores kirkeskat-beregner for at se, hvor meget du sparer ved at melde dig ud." },
      ],
    },
    "kalorier-i-alkohol": {
      slug: "kalorier-i-alkohol",
      title: "Kalorier i alkohol – kcal i øl, vin og sprits",
      description: `Se hvor mange kalorier der er i øl, vin, cider og sprits, og læg en hel aften sammen. En øl på ${ALKOHOL_DRIKKE[0].ml} ml giver ${tal(kcalIServering(ALK))} kcal og ${tal(alkoholGramIServering(ALK) / GRAM_PR_GENSTAND, 2)} genstande.`,
      metaTitle: `Kalorier i alkohol: ${tal(kcalIServering(ALK))} kcal i en øl på ${ALKOHOL_DRIKKE[0].ml} ml`,
      metaDescription: `Hvor mange kalorier er der i alkohol? Se kcal pr. servering for øl, vin, cider, spirit og alkoholfri øl — og læg en aften sammen i kcal og genstande.`,
      keywords: ["kalorier i alkohol", "hvor mange kalorier er der i en øl", "kalorier i øl", "kalorier i vin", "kalorier i alkohol tabell", "kalorier i alkoholfri øl", "kcal i et glas vin", "kalorier i en shot", "alkohol kalorier beregner"],
      ogTitle: `Kalorier i alkohol: ${tal(kcalIServering(ALK))} kcal i en øl`,
      ogDescription: "Kcal pr. servering for øl, vin, cider, spirit og alkoholfri øl, med genstande og gram ren alkohol.",
      category: "Sundhed",
      breadcrumbCategory: "Sundhed",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kalorier i alkohol beregner",
      schemaDescription: "Beregn kalorier og genstande i øl, vin, cider, spirit og alkoholfri øl. Tallene er fra USDA FoodData Central, SR Legacy 2018-04.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hvor mange kalorier er der i en øl?", answer: `En almindelig øl på ${ALKOHOL_DRIKKE[0].ml} ml giver ${tal(kcalIServering(ALK))} kcal, heraf ${tal(alkoholGramIServering(ALK) * 6.93)} kcal fra alkoholen. En let øl giver ${tal(kcalIServering(ALK_LET))} kcal, og en stærk øl ${tal(kcalIServering(ALK_STAERK))} kcal. Se tallene for din egen drik i tabellen ovenfor.` },
        { question: "Hvor mange kalorier er der i et glas vin?", answer: `Et glas rødvin på ${ALK_ROEDVIN.ml} ml giver ${tal(kcalIServering(ALK_ROEDVIN))} kcal, hvidvin ${tal(kcalIServering(ALK_HVIDVIN))} kcal og rosévin ${tal(kcalIServering(ALK_ROSEVIN))} kcal. Sødvin har flere kulhydrater og giver ${tal(kcalIServering(ALK_SOEDVIN))} kcal pr. ${ALK_SOEDVIN.ml} ml.` },
        { question: "Hvor mange kalorier er der i en shot?", answer: `Et shot á ${ALK_SPIRIT.ml} ml spirit giver ${tal(kcalIServering(ALK_SPIRIT))} kcal, og whisky på 43 % giver ${tal(kcalIServering(ALK_WHISKY))} kcal. Alkoholen står for næsten alle kalorierne i en stærk drik — der er ingen kulhydrater i den.` },
        { question: "Hvor mange kalorier er der i alkoholfri øl?", answer: `En alkoholfri øl på ${ALK_ALKOHOLFRI.ml} ml giver ${tal(kcalIServering(ALK_ALKOHOLFRI))} kcal. Alkoholen er næsten væk, men kulhydraterne er tilbage, så den er ikke kaloriefri. Det svarer til ${tal(Math.abs(kcalIServering(ALK_ALKOHOLFRI) - kcalIServering(ALK)))} kcal mindre end en almindelig øl.` },
        { question: "Hvorfor har alkohol kalorier?", answer: `Ét gram ren ethanol giver cirka 7 kcal, så en stærk drik når hurtigt op på samme niveau som et måltid. Alkoholen ryddes i leveren, men kalorierne tæller med i din samlede energiindtag. I en alkoholfri drik er alkoholen næsten væk, mens kulhydraterne bliver tilbage, og derfor giver den stadig kalorier.` },
        { question: "Hvad svarer to øl og et glas vin til?", answer: `To øl og et glas rødvin udgør ${tal(ALK_TO_OEL_EN_VIN.kcal)} kcal, ${tal(ALK_TO_OEL_EN_VIN.alkoholGram, 1)} g ren alkohol og ${tal(ALK_TO_OEL_EN_VIN.genstande, 2)} genstande. Det er omtrent en hel middag i kalorier.` },
        { question: "Er kalorierne i alkohol tomme kalorier?", answer: `Ja, i den forstand at ethanol ikke indeholder vitaminer, mineralstoffer eller protein. Til gengæld tilskrives alkoholen cirka 7 kcal pr. gram — næsten lige så meget som fedt. Kropsvægten afhænger af den samlede balance, ikke af alkoholen alene.` },
      ],
    },
    "skatteprocent": {
      slug: "skatteprocent",
      title: `Skatteprocent ${aar} - hvor meget betaler du i skat?`,
      description: `Beregn din samlede skat for ${aar}. Vælg din kommune og bruttoløn for at se fordelingen på AM-bidrag, bundskat, kommuneskat, kirkeskat, mellemskat og topskat.`,
      metaTitle: `Skatteprocent ${aar}: ${kr(SKATTEPROCENT_EKSEMPEL_INDKOMST)} kr. = ${SKATTEPROCENT_KBH_KR} kr. i skat`,
      metaDescription: `Beregn din skat i ${aar} med din kommunes satser. Se fordelingen på AM-bidrag, bundskat, kommuneskat, kirkeskat, mellemskat og topskat.`,
      keywords: ["skatteprocent", `skatteprocent ${aar}`, "skatteberegner", "hvor meget skat betaler jeg", "kommuneskat", `kommuneskat ${aar}`, "skat af løn", "skatteprocent pr kommune", "skatteopgørelse"],
      ogTitle: `Skatteprocent ${aar} - beregn din skat`,
      ogDescription: `Beregn din samlede skat for ${aar} med din kommunes satser, og sammenlign alle 98 kommuner.`,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: `Skatteprocent beregner ${aar}`,
      schemaDescription: `Gratis skatteprocent beregner med ${aar}-satser. Se din samlede skat ud fra din bruttoløn og kommune, og sammenlign alle 98 kommuner.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvad er skatteprocent?", answer: `Skatteprocent er den samlede skat du betaler af din indkomst, udtrykt i procent. Den består af AM-bidrag (8 %), bundskat (${bundskatPct(aar)}), kommuneskat (${formatNumber(KOMMUNER_LAVESTE.kommuneskat, "da", { minimumFractionDigits: 2 })}-${formatNumber(KOMMUNER_HOEJESTE.kommuneskat, "da", { minimumFractionDigits: 2 })} % afhængig af kommune), kirkeskat (${formatNumber(Math.min(...KOMMUNER.map((k) => k.kirkeskat)), "da", { minimumFractionDigits: 2 })}-${formatNumber(Math.max(...KOMMUNER.map((k) => k.kirkeskat)), "da", { minimumFractionDigits: 2 })} %), mellemskat (7,5 % over ${kr(SATSER_VIST.mellemskatGraense)} kr.${FL_MELLEMSKAT}) og topskat (7,5 % over ${kr(SATSER_VIST.topskatGraense)} kr.).` },
        { question: "Hvor meget skat betaler jeg?", answer: `Det afhænger af din bruttoløn og kommune. Eksempel: Med en bruttoløn på ${kr(SKATTEPROCENT_EKSEMPEL_INDKOMST)} kr. i København (kommuneskat ${pct2(KOEBENHAVN.kommuneskat)} %, kirkeskat ${pct2(KOEBENHAVN.kirkeskat)} %) betaler du ${SKATTEPROCENT_KBH_KR} kr. i skat pr. år — en effektiv skattesats på ${SKATTEPROCENT_KBH_EFFEKTIV} %. Du får ${SKATTEPROCENT_KBH_NETTO} kr. om året efter skat.` },
        { question: "Hvad er kommuneskat?", answer: `Kommuneskat er en skat til din kommune, og satsen varierer fra ${formatNumber(KOMMUNER_LAVESTE.kommuneskat, "da", { minimumFractionDigits: 2 })} % i ${KOMMUNER_LAVESTE.navn} til ${formatNumber(KOMMUNER_HOEJESTE.kommuneskat, "da", { minimumFractionDigits: 2 })} % i ${KOMMUNER_HOEJESTE.navn}. Danmarks gennemsnit er ${KOMMUNER_SNIT_TEKST} %.` },
        { question: "Hvordan regner man skatteprocent ud?", answer: `Skatten beregnes af din skattepligtige indkomst efter fradrag. AM-bidraget er 8 % af bruttolønnen. Bundskatten er ${bundskatPct(aar)} af den personlige indkomst efter AM-bidrag minus personfradraget. Kommuneskat og kirkeskat beregnes med din kommunes satser af den skattepligtige indkomst, hvor også beskæftigelses- og jobfradraget er trukket fra. Mellemskat og topskat betales af indkomst over hhv. ${kr(SATSER_VIST.mellemskatGraense)}${FL_MELLEMSKAT} og ${kr(SATSER_VIST.topskatGraense)} kr. efter AM-bidrag.` },
        { question: "Hvad er forskellen på skatteprocent og kirkeskat?", answer: "Skatteprocent er den samlede skat af din indkomst. Kirkeskat er én del af den — en skat til folkekirken, som kun medlemmer af folkekirken betaler. Se vores kirkeskat-beregner for at se, hvor meget du sparer ved at melde dig ud." },
      ],
    },
    "renteprognose": {
      slug: "renteprognose",
      title: "Renteprognose - se hvad dit boliglån koster om 5, 10 og 30 år",
      description: "Beregn hvad et boliglån koster, hvis renterne stiger eller falder. Vælg renteomlægning, afdragsform og rentesvingning, og se den månedlige ydelse og alle renter til og med hvert år.",
      metaTitle: "Renteprognose - hvad koster boliglånet om 5, 10 og 30 år?",
      metaDescription: "Beregn hvad dit boliglån koster om 5, 10 og 30 år. Vælg renteomlægning, afdragsform og rentesvingning, og fåg den månedlige ydelse år for år.",
      keywords: ["renteprognose", "renteprognose 2026", "renteprognose boliglån", "beregn renteprognose", "renteprognose nykredit", "renteprognose 2030", "renteudvikling boliglån", "hvad koster et boliglån om 10 år", "afdragsfrit boliglån beregning", "rentefrit år"],
      ogTitle: "Renteprognose - hvad koster dit boliglån?",
      ogDescription: "Se den månedlige ydelse og alle renter år for år, hvis renterne stiger eller falder.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Renteprognose",
      schemaDescription: "Beregn den månedlige ydelse og de samlede renter på et boliglån ved forskellige rentesætninger.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvad er en renteprognose?", answer: "En renteprognose viser, hvad et lån koster, hvis rentesættet ændrer sig på låbetiden. Den er en følsomhedsberegning, ikke en forudsigelse: du vælger selv, hvor meget renterne stiger eller falder, og får svaret for hvert år." },
        { question: "Kan man forudse, hvad renterne bliver om 10 år?", answer: "Nej. Ingen offentlig kilde forudsiger danske realkreditrenter, og bankerne vælger den nye rente ved hver renteomlægning ud fra markedet på den dag. Derfor står værktøjet på 0 procentpoint som standard, og du kan selv vælge ±2 procentpoint og op til +3 procentpoint om året." },
        { question: "Hvad er forskellen på en variabel og en 5-årig fastrente i prognosen?", answer: "Renten fastsættes på ny ved hver renteomlægning. En variabel rente og en 1-årig fastrente får én ny rente hvert år, en 3-årig fastrente hvert tredje år og en 5-årig fastrente hvert femte. I værktøjet stiger rentesættet derfor i trin, og du ser præcis hvor i løbetiden de lander." },
        { question: "Hvad er forskellen på et lån med afdrag og et afdragsfrit lån?", answer: "Ved afdrag betaler du en fast månedlig ydelse, der dækker både renter og afdrag, så gælden bliver lavere for hver måned. Ved afdragsfrit gæld betaler du kun renterne, gælden står på 2 mio. kr., og de samlede renter bliver derfor større." },
        { question: "Hvorfor er mine renter højere end forrige år, selv om renten er uændret?", answer: "Fordi gælden er en restgæld, ikke det oprindelige lån. Når du har afdraget, er der mindre gæld til at betale rente på, så renteudgiften falder år for år. I værktøjet ser du derfor også renterne for hvert enkelt år." },
        { question: "Hvad betyder det, når prognosen viser en restgæld?", answer: "Ved et afdragsfrit lån står restgælden på hele beløbet hele løbetiden - det er pointen ved afdragsfrit. Ved et lån med afdrag ender restgælden på 0 kr. efter løbetiden, fordi du har afdraget hele beløbet." },
        { question: "Betyder en lavere rente altid et billigere lån?", answer: "Nej. En lavere rente giver lavere renter, men du afdrager langsommere, så gælden står længere. Derfor viser værktøjet både renterne i alt og restgælden, så du kan se hele billedet." },
        { question: "Kan jeg dele min prognose med min makker?", answer: "Ja. Knappen 'Del beregning' pakker dine valgte tal sammen i et link, så modtageren ser præcis samme forudsætninger. Der gemmes ingen personoplysninger, og linket indeholder kun beløb, rente, løbetid, renteomlægning, rentesætning og afdragsform." },
      ],
    },
    "rentefradrag": {
      slug: "rentefradrag",
      title: `Rentefradrag beregner ${aar} - Se din skattebesparelse`,
      description: rentefradragDescription(),
      metaTitle: `Rentefradrag ${aarstal}: beregn din skattebesparelse`,
      metaDescription: rentefradragMetaDescription(),
      keywords: ["rentefradrag", "rentefradrag beregner", `rentefradrag ${aar}`, "beregn rentefradrag", "skattefradrag renter", "boliglån fradrag", "renteudgifter fradrag", "negativ kapitalindkomst", "fradragsværdi"],
      ogTitle: `Rentefradrag ${aarstal}: beregn din skattebesparelse`,
      ogDescription: rentefradragMetaDescription(),
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Rentefradrag beregner",
      schemaDescription: "Beregn din skattebesparelse fra rentefradrag på lån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad er rentefradrag?", answer: "Rentefradrag er et skattefradrag, du får for dine renteudgifter. Det reducerer din skattepligtige indkomst, så du betaler mindre i skat. Fradraget gælder for renter på boliglån, billån, forbrugslån og andre lån." },
      { question: `Hvad er fradragsværdien i ${aar}?`, answer: RENTEFRADRAG_FAQ_SVAR.fradragsvaerdi() },
      ...(FORRIGE ? [{ question: `Hvad var rentefradraget i ${FORRIGE_AAR}, og hvad er det i ${aar}?`, answer: `I ${FORRIGE_AAR} var fradragsværdien ${pct(FORRIGE.rentefradrag.highRate * 100)} % for de første ${FORRIGE.rentefradrag.highRateLimitSingle.toLocaleString("da-DK")} kr. renteudgifter (${FORRIGE.rentefradrag.highRateLimitCouple.toLocaleString("da-DK")} kr. for par) og ${pct(FORRIGE.rentefradrag.lowRate * 100)} % for beløbet derudover. Beregneren ovenfor kan vise begge år, så du kan sammenligne ${FORRIGE_AAR} og ${aar}.` }] : []),
      { question: "Hvilke renter kan jeg få fradrag for?", answer: "Du kan få fradrag for renter på boliglån (realkreditlån og banklån), billån, studielån, forbrugslån, og kassekreditter. Renter på SU-lån giver også fradrag." },
      { question: "Hvornår får jeg rentefradraget?", answer: "Rentefradraget indregnes automatisk i din forskudsopgørelse, hvis du har indberettet dine lån. Du får dermed lavere skat hen over året. Alternativt får du overskydende skat tilbage ved årsopgørelsen." },
      { question: "Hvordan påvirker rentefradrag min boligøkonomi?", answer: "Rentefradraget gør det billigere at have lån, fordi staten betaler en del af dine renteudgifter via skatten. Det kan gøre det mere attraktivt at låne til bolig frem for at leje." },
      { question: "Skal jeg gøre noget for at få rentefradrag?", answer: "Nej, banker og realkreditinstitutter indberetter automatisk dine renteudgifter til Skattestyrelsen. Du skal dog kontrollere, at beløbene er korrekte i din forskudsopgørelse." },
      { question: "Hvad er negativ kapitalindkomst?", answer: "Negativ kapitalindkomst opstår, når dine renteudgifter er større end dine kapitalindtægter (f.eks. renteindtægter fra opsparing). Det er den negative kapitalindkomst, du får fradrag for." },
      { question: "Falder rentefradraget?", answer: RENTEFRADRAG_FAQ_SVAR.falder() },
      { question: "Er der et loft på rentefradraget?", answer: RENTEFRADRAG_FAQ_SVAR.loft() },
      { question: "Hvad er rentefradraget værd i procent?", answer: RENTEFRADRAG_FAQ_SVAR.effektiv() },
      { question: "Skal par fordele rentefradraget mellem sig?", answer: RENTEFRADRAG_FAQ_SVAR.par() },
      ],
    },
    "boligstoette": {
      slug: "boligstoette",
       title: `Beregn boligstøtte ${aar}: standardmaksima og formue`,
       description: `Beregn boligstøtte ${aar} ud fra husstandsindkomst, formue og areal. Standardmaksima og formuegrænser med kilde. Vejledende. Fortsæt hos Udbetaling Danmark.`,
       metaTitle: `Beregn boligstøtte ${aar}: beløbsgrænser uden login`,
       metaDescription: `Se vejledende maksimum for boligstøtte i ${aar}, og tjek formuegrænserne. Find ud af, hvilke oplysninger du skal bruge hos Udbetaling Danmark.`,
      keywords: ["boligstøtte beregner", `boligstøtte ${aar}`, "beregn boligstøtte", "boligsikring", "huslejetilskud", "boligydelse", "boligstøtte satser", "udbetaling danmark boligstøtte"],
       ogTitle: `Beregn boligstøtte ${aar}: beløbsgrænser uden login`,
       ogDescription: `Se vejledende maksimum for boligstøtte i ${aar}, og tjek formuegrænserne. Find ud af, hvilke oplysninger du skal bruge hos Udbetaling Danmark.`,
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
       schemaName: `Boligstøtte-standardinterval ${aar}`,
      schemaDescription: `Vejledende standardmaksima og formuegrænser for boligstøtte ${aar}. Husstand, areal og indkomst indgår i den officielle beregning.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvem kan få boligstøtte?", answer: "Boligstøtte gælder som udgangspunkt lejere i en egnet bolig med eget køkken, der bor fast i boligen. Udbetaling Danmark vurderer også indkomst, formue, antal børn og voksne, husleje og areal." },
      { question: "Hvad er forskellen på boligstøtte og boligsikring?", answer: `Boligstøtte og boligsikring er to dele af samme ordning — lov om individuel boligstøtte (LBK 229). Boligstøtte beregnes efter fastsatte maksimalbeløb pr. husstand, og det er hvad beregneren her viser: maksimalt ${kr(BOLIGSTOETTE_VIST.maximumMonthly.nonPensioner.noChildren)} kr.${FL_BOLIGSTOETTE} om måneden for en husstand uden børn. Boligsikring beregnes derimod som 60 pct. af den årlige boligudgift fratrukket 18 pct. af husstandsindkomsten over indkomstgrænsen, og formuen medgår (§ 8 a). Begge ordninger administreres af Udbetaling Danmark, og du søger om dem på borger.dk — boligsikring er altså en ydelse, ikke en opsparing. Beløbet kan først fastsættes, når Udbetaling Danmark kender din husleje, din indkomst og din formue. Kilde: LBK 229 § 8 a, § 9 b og § 22.` },
      { question: "Hvordan søger jeg boligstøtte?", answer: "Brug først den officielle vejledende beregner på boligstoette.dk. Du kan fortsætte uden login og senere sende en ansøgning. Udbetaling Danmark afgør det endelige beløb." },
      { question: "Hvornår får jeg boligstøtte udbetalt?", answer: "Når ansøgningen er godkendt, udbetales boligstøtte månedsvist forud. Udbetaling Danmarks beregning og besked om din ansøgning afgør den konkrete udbetaling." },
      { question: "Påvirker min formue boligstøtten?", answer: "Der er ingen øvre ret til at få boligstøtte alene på grund af formue. Formuen kan dog regnes med i vurderingen af indkomsten. Ikke-pensionister og førtidspensionister efter nye regler har én gruppe grænser, mens folkepensionister og førtidspensionister før 2003 har en anden." },
      { question: "Hvad sker der, hvis min indkomst ændrer sig?", answer: "Du skal give Udbetaling Danmark besked om ændringer i indkomst, husstandens størrelse eller husleje. Beregningen og eventuel efterregulering sker derefter ud fra de nye oplysninger." },
      { question: "Hvor kommer arealet fra?", answer: "Hvis du slår din adresse op, henter vi boligens areal fra BBR (Bygnings- og Boligregistret) via Datafordeleren. For lejligheder bruges den konkrete lejligheds areal. Tjek, at tallet passer med din lejekontrakt, og ret det, hvis det ikke gør. Vi gemmer ikke adressen." },
      ],
    },
    "boligsikring": {
      slug: "boligsikring",
      title: `Beregn boligsikring ${aar}: 60 pct. af huslejen minus 18 pct. af indkomsten`,
      description: `Beregn boligsikring ${aar}: ${BOLIGSIKRING_VIST.huslejeandelPct * 100} pct. af huslejen minus ${BOLIGSIKRING_VIST.indkomstandelPct * 100} pct. af husstandsindkomsten over ${kr(BOLIGSIKRING_VIST.indkomstGraense)}. Med arealgrænse, formuegrænser og de ${aar}-satser. Vejledende.`,
      metaTitle: `Boligsikring ${aar}: beregn dit beløb efter lovens formel`,
      metaDescription: `Beregn din boligsikring i ${aar} ud fra husleje, indkomst, børn og formue. Se det vejledende beløb pr. måned efter lovens formel.`,
      keywords: ["beregn boligsikring", "boligsikring beregner", `boligsikring ${aar}`, "boligsikring sats", "boligsikring til pensionister", "boligsikring som førtidspensionist", "boligsikring husleje", "hvor meget kan jeg få i boligsikring", "boligsikring maksimum"],
      ogTitle: `Boligsikring ${aar}: beregn dit beløb efter lovens formel`,
      ogDescription: `Beregn din boligsikring i ${aar} ud fra husleje, indkomst, børn og formue. Se det vejledende beløb pr. måned efter lovens formel.`,
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: `Boligsikringsberegner ${aar}`,
      schemaDescription: `Beregn boligsikring ud fra husleje, husstandsindkomst, børn, formue og areal med de ${aar}-satser fra loven.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvem kan få boligsikring?", answer: "Boligsikring er boligstøtte til lejere, der ikke er pensionister. Førtidspensionister, der er tilkendt efter 1. januar 2003, kan også få den. Boligen skal som udgangspunkt have eget køkken, og du skal søge hos Udbetaling Danmark." },
      { question: "Hvordan beregnes boligsikring?", answer: `Boligsikring er forskellen mellem ${BOLIGSIKRING_VIST.huslejeandelPct * 100} pct. af huslejen og ${BOLIGSIKRING_VIST.indkomstandelPct * 100} pct. af husstandsindkomsten over indkomstgrænsen på ${kr(BOLIGSIKRING_VIST.indkomstGraense)}. Indkomstgrænsen forhøjes med ${kr(BOLIGSIKRING_VIST.indkomstGraensePrBarn)} for hvert barn fra det 2. til det 4. Kilde: LBK 995 § 22.` },
      { question: "Hvor mange kan jeg højst få i boligsikring?", answer: `Højst ${kr(BOLIGSIKRING_VIST.maksBoligsikring)} om året, svarende til ${kr(BOLIGSIKRING_VIST.maksBoligsikring / 12)} pr. måned. Ved fire børn eller flere forhøjes beløbet med 25 pct. Derudover skal du selv betale mindst ${kr(BOLIGSIKRING_VIST.mindstEgenbetaling)} af boligudgiften om året.` },
      { question: "Er der et loft, hvis jeg ikke har børn?", answer: "Ja. Er der ikke børn under 18 år i husstanden, kan boligsikringen uanset indkomst ikke være højere end 15 pct. af huslejen. Undtaget er husstande med førtidpension eller seniorpension, stærkt bevægelseshæmmede i en egnet bolig, og husstande med døgnhjælp." },
      { question: "Tæller min formue med?", answer: `Ja. Er formuen over ${kr(BOLIGSIKRING_VIST.formueGraenseLav)}, regnes 10 pct. af hele formuen som en del af husstandsindkomsten. Er den over ${kr(BOLIGSIKRING_VIST.formueGraenseHoej)} bliver det 20 pct. Kilde: LBK 995 § 8 a.` },
      { question: "Hvor meget af huslejen regnes der med?", answer: `Højst ${kr(BOLIGSIKRING_VIST.maksHusleje)} om året, og beløbet forhøjes med 5 pct. pr. barn op til 4 børn. Desuden medtælles kun 65 m² til den første beboer og 20 m² til hver af de følgende — en bolig på 100 m² med to personer giver altså kun 85 m² i beregningen.` },
      { question: "Er boligsikring det samme som boligstøtte?", answer: "De er to dele af samme ordning, lov om individuel boligstøtte. Boligstøtte beregnes med faste maksimalbeløb pr. husstand, mens boligsikring beregnes med 60 pct. af huslejen og 18 pct. af indkomsten. Udbetaling Danmark vurderer, hvilken del du falder under." },
      { question: "Hvordan søger jeg boligsikring?", answer: "På borger.dk. Der er også en vejledende beregner på boligstoette.dk, hvor du kan fortsætte uden login. Boligsikring udbetales fra den 1. i måneden efter, at ansøgningen er indgivet — ved indflytning fra indflytningsdagen, hvis du søger inden en måned." },
      { question: "Bliver tallene nøjagtige?", answer: "Beregneren er vejledende. Udbetaling Danmark foretager den endelige beregning ud fra din faktiske boligudgift, din husstandsindkomst fra indkomstregisteret og din formue." },
      ],
    },
    "husleje": {
      slug: "husleje",
      title: "Huslejeberegner",
      description: `Hvad har du råd til i husleje? ${huslejeSvaer}. Beregn dit huslejebudget ud fra din indkomst og udgifter. Gratis beregner.`,
      metaTitle: "Husleje Budget Beregner - Hvad har du råd til?",
      metaDescription: `Hvad har du råd til i husleje? ${huslejeSvaer}. Beregn dit huslejebudget ud fra indkomst og udgifter.`,
      keywords: ["husleje beregner", "hvad har jeg råd til i husleje", "husleje budget", "30% reglen husleje", "bolig budget", "lejlighed budget", "hvad må husleje koste", "nettoprisindeks husleje beregner", "nettoprisindeks", "pristalsregulering husleje", "hvad koster en gennemsnitlig husleje", "huslejestigning"],
      ogTitle: "Husleje Budget Beregner - Find din max husleje",
      ogDescription: "Beregn hvor meget du kan bruge på husleje. Baseret på din indkomst og udgifter.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Husleje Budget Beregner - Hvad har du råd til?",
      schemaDescription: "Gratis husleje beregner. Find ud af hvor meget du kan bruge på husleje baseret på din indkomst og udgifter.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvor meget af min løn bør gå til husleje?", answer: `Den klassiske tommelfingerregel er max 30 % af din nettoindkomst — altså ${kr(HUSLEJE_EKSEMPEL.maxBoligudgifter)} kr i husleje, el, vand og varme for en nettoløn på ${kr(HUSLEJE_STANDARD.maanedligNettoLoen)} kr. Nogle eksperter siger 33 %, som ville give ${kr(HUSLEJE_EKSEMPEL.maxBoligudgifter33)} kr. Husk at trække el, vand og varme fra huslejen: beregneren har et eget felt til det, så tallet er huslejen og ikke hele boligbudgettet.` },
      { question: "Hvad inkluderer huslejen typisk?", answer: "Basis husleje inkluderer ofte kun lejen. A conto varme og vand kan være inkluderet. El betaler du næsten altid selv. Internet og TV er sjældent inkluderet." },
      { question: "Hvor meget skal jeg have i depositum?", answer: "Typisk 3 måneders husleje i depositum + eventuelt forudbetalt husleje. Spar op til dette inden du begynder at lede efter bolig." },
      { question: "Skal jeg have opsparing ud over husleje?", answer: "Ja, eksperter anbefaler at have 3-6 måneders udgifter i en nødfond. Plus løbende opsparing på mindst 10 % af din indkomst til fremtiden." },
      { question: "Er det bedre at leje eller købe?", answer: "Det afhænger af din situation. Leje giver fleksibilitet, køb opbygger formue. Som tommelfingerregel: Hvis du bliver 5+ år, kan køb ofte betale sig." },
      { question: "Hvad er typiske boligudgifter ud over husleje?", answer: "El (ca. 300-600 kr/md), internet (ca. 300 kr/md), indboforsikring (ca. 100-200 kr/md). Varme og vand er ofte a conto i huslejen." },
      { question: "Hvor kommer arealet fra?", answer: "I beregningen af husleje pr. m² kan du slå din adresse op, så henter vi boligens areal fra BBR (Bygnings- og Boligregistret) via Datafordeleren. For lejligheder bruges den konkrete lejligheds areal. Arealet i lejekontrakten kan afvige, så du kan altid rette tallet. Vi gemmer ikke adressen." },
      { question: "Hvor meget stiger huslejen efter nettoprisindekset?", answer: `Nettoprisindekset steg ${npiPct(NETTOPRISINDEKS_SENESTE.aarsVaeksningPct)} % i ${NETTOPRISINDELS_MAANED}, så en husleje på 8.000 kr stiger med ${krH(beregnHuslejestigning(8000, NETTOPRISINDEKS_SENESTE.aarsVaeksningPct).stigning)} kr til ${krH(beregnHuslejestigning(8000, NETTOPRISINDEKS_SENESTE.aarsVaeksningPct).efter)} kr om måneden. Nettoprisindekset er forbrugerprisindekset uden moms, told og afgifter, så de to kan stige hver for sig: i de samme 12 måneder steg nettoprisindekset ${npiRetning} forbrugerprisindeksets ${npiPct(FORBRUGERPRISINDEKS_SENESTE.aarsVaeksningPct)} %. Skriv din egen husleje i feltet under "Hvor meget stiger huslejen efter nettoprisindekset?", så regner siden stigningen ud på dit beløb. Kilde: Danmarks Statistik PRIS04 og PRIS01, offentliggjort 10. september 2026.` },
      { question: "Hvad er forskellen på pristalsregulering og nettoprisindeks?", answer: `Nettoprisindekset er prisudviklingen uden moms, told og afgifter — ${npiPct(NETTOPRISINDEKS_SENESTE.aarsVaeksningPct)} % i ${NETTOPRISINDELS_MAANED} — og det er grundlaget for huslejereguleringen: lejeloven § 5 justerer den eksisterende husleje efter nettoprisindekset. Forbrugerprisindekset er samme prisudvikling *med* de indirekte afgifter — ${npiPct(FORBRUGERPRISINDEKS_SENESTE.aarsVaeksningPct)} % — så det også stiger, når en afgiftssats ændrer sig. Når lejeaftaler og aviser skriver "pristallet", er det ofte nettoprisindekset der menes.` },
      { question: "Hvem fastsætter huslejestigningen — huslejenævnet eller udlejeren?", answer: `Huslejestigningen for eksisterende lejemål fastsættes efter lejeloven § 5, som justerer huslejen efter nettoprisindekset. I kommuner med huslejenævnsvedtægt skal udlejeren indberette den påtænkte forhøjelse til huslejenævnet, som vurderer om den er urimelig — nævnet fastsætter altså ikke selv en sats pr. område. I øvrige kommuner afgør lejeaftalen alene, hvor meget huslejen må stige. Beregneren her kan derfor ikke sige, hvad din husleje bliver næste år — den viser, hvad du har til rådighed i dag. Er din husleje steget mere end din aftale tillader, kan du gøre ind på det over for udlejeren.` },
      ],
    },
    "andelsbolig": {
      slug: "andelsbolig",
      title: "Andelsboligberegner",
      description: "Beregn månedlige omkostninger ved køb af andelsbolig. Se boligafgift, lånydelse og sammenlign med lejebolig.",
      metaTitle: "Andelsbolig Beregner - Beregn månedlige omkostninger",
      metaDescription: "Beregn månedlige omkostninger ved køb af andelsbolig. Se boligafgift, lånydelse og sammenlign med lejebolig.",
      keywords: ["andelsbolig beregner", "andelsbolig pris", "køb andelsbolig", "andelsbolig omkostninger", "boligafgift", "andelskrone", "andel vs leje", "andelsbolig lån"],
      ogTitle: "Andelsbolig Beregner - Beregn månedlige omkostninger",
      ogDescription: "Beregn hvad det koster at købe andelsbolig og sammenlign med leje.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Andelsbolig Beregner",
      schemaDescription: "Beregn månedlige omkostninger ved køb af andelsbolig og sammenlign med lejebolig.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad er en andelsbolig?", answer: "En andelsbolig er en bolig i en andelsboligforening, hvor du køber en andel af foreningen — ikke selve lejligheden. Du betaler en andelpris ved køb og en månedlig boligafgift, der dækker foreningens drift og fælleslån." },
      { question: "Hvad er andelskronen?", answer: "Andelskronen er en faktor, der bestemmer boligens værdi i forhold til den oprindelige indskudsværdi. En andelskrone på 1,0 betyder pålydende værdi. Over 1,0 betyder at boligen er steget i værdi. Andelskronen fastsættes årligt på generalforsamlingen." },
      { question: "Hæfter jeg for fælleslånet?", answer: "Ja, som andelshaver hæfter du solidarisk for foreningens fælleslån. Det betyder, at du i yderste konsekvens kan blive ansvarlig for andre andelshaveres andel af gælden. Tjek foreningens gæld og økonomi grundigt før køb." },
      { question: "Kan jeg få lån til andelsbolig?", answer: "Ja, de fleste banker tilbyder andelslån. Du kan typisk låne op til 95 % af købesummen. Renten er ofte lidt højere end på boliglån, da andelsboliger ikke kan belånes med realkreditlån." },
      { question: "Er andelsbolig billigere end ejerbolig?", answer: "Andelsboliger er typisk billigere at købe, men du betaler en løbende boligafgift. Den samlede månedlige udgift kan være lavere end en tilsvarende ejerbolig, men du opbygger ikke egenkapital på samme måde." },
      ],
    },
    "ejendomsvaerdiskat": {
      slug: "ejendomsvaerdiskat",
      title: `Ejendomsværdiskat ${aar}`,
      description: `Beregn ejendomsværdiskat og grundskyld med det nye boligskattesystem fra 2024. 5,1‰ / 14‰ satser, 80 % forsigtighedsfradrag, kommunale grundskyldspromiller. Gratis beregner med ${aar} satser.`,
      metaTitle: `Ejendomsværdiskat beregner ${aar} - Beregn din ejendomsskat`,
      metaDescription: "Beregn ejendomsværdiskat og grundskyld med boligskattesystemet fra 2024. Satser 5,1 ‰ / 14 ‰, 80 % forsigtighedsfradrag og kommunale grundskyldspromiller.",
      keywords: ["ejendomsvaerdiskat"],
      ogTitle: `Ejendomsværdiskat beregner ${aar} - Beregn din ejendomsskat`,
      ogDescription: "Beregn ejendomsværdiskat og grundskyld med det nye boligskattesystem fra 2024. 5,1‰ / 14‰ satser, 80 % forsigtighedsfradr",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: `Ejendomsværdiskat beregner ${aar}`,
      schemaDescription: "Beregn din ejendomsværdiskat og grundskyld med det nye boligskattesystem. 5,1‰ / 14‰ satser og kommunale grundskyldspromiller.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: `Hvad er ejendomsværdiskatten i ${aar}?`, answer: "Ejendomsværdiskatten beregnes som 5,1‰ (0,51 %) af 80 % af ejendomsværdien op til progressionsgrænsen på 9.007.000 kr, og 14‰ (1,4 %) af beløbet derover. De 80 % skyldes forsigtighedsfradraget på 20 %." },
      { question: "Hvad er forsigtighedsfradraget?", answer: "Forsigtighedsfradraget er 20 % af den offentlige vurdering. Du betaler kun skat af 80 % af den vurderede ejendomsværdi og grundværdi. Fradraget kompenserer for usikkerheden i de nye vurderinger." },
      { question: "Hvad er grundskyld?", answer: "Grundskyld er en skat på din grunds værdi (ikke bygningen). Den beregnes som kommunens grundskyldspromille ganget med 80 % af grundværdien. Promillen varierer fra 3,1‰ (Frederiksberg) til 17,7‰ (Varde)." },
      { question: "Hvad er progressionsgrænsen for ejendomsværdiskat?", answer: "Progressionsgrænsen er 9.007.000 kr for 2026-2027 (beskatningsgrundlag efter forsigtighedsfradrag). Det svarer til en ejendomsværdi på ca. 11,3 mio. kr. Beløbet over grænsen beskattes med 14‰ i stedet for 5,1‰." },
      { question: "Hvornår betaler man ejendomsskat?", answer: "Ejendomsskatten betales via din ejendomsskattebillet fra kommunen. Betalingen sker typisk i to rater — marts og september. Ejendomsværdiskatten opkræves via årsopgørelsen." },
      { question: "Hvad er overgangsordningen?", answer: "For at beskytte boligejere mod pludselige skattestigninger er der en overgangsordning. Hvis din skat stiger med det nye system, indfases stigningen gradvist over flere år via en skatterabat." },
      { question: "Gælder de nye regler for sommerhuse?", answer: "Ja, de nye ejendomsværdiskattesatser (5,1‰ / 14‰) og forsigtighedsfradraget gælder også for sommerhuse. Grundskyldspromillen afhænger af den kommune, sommerhuset ligger i." },
      { question: "Hvor finder jeg min ejendomsvurdering?", answer: "Du kan se din ejendomsvurdering på vurderingsportalen.dk. Her finder du både ejendomsværdi og grundværdi, som bruges til at beregne din ejendomsskat." },
      ],
    },
    "boernepenge": {
      slug: "boernepenge",
      title: `Børnepenge Beregner ${aar} - Børne- og ungeydelse`,
      description: boerneBeskrivelse(),
      metaTitle: `Børnepenge ${aar}: beregn børne- og ungeydelse`,
      metaDescription: boerneMetaBeskrivelse(),
      keywords: ["børnepenge", "børnepenge beregner", "børne- og ungeydelse", "børnecheck", `børnepenge ${aar}`, "børnetilskud", "hvad får jeg i børnepenge", "børneydelse beregner", "børnepenge satser", `børnepenge satser ${aar}`, `ungeydelse ${aar}`],
      ogTitle: `Børnepenge ${aar}: beregn børne- og ungeydelse`,
      ogDescription: boerneMetaBeskrivelse(),
      category: "Familie",
      breadcrumbCategory: "Familie",
      breadcrumbCategoryHref: "/kategori/familie",
      schemaName: "Børnepenge Beregner - Børne- og ungeydelse",
      schemaDescription: `Gratis børnepenge beregner. Beregn din børne- og ungeydelse for ${aar}.`,
      schemaCategory: "FinanceApplication",
      faqItems: boernepengeFaqItems(),
    },
    "barselsdagpenge": {
      slug: "barselsdagpenge",
      title: `Barselsdagpenge ${aar}: sats pr. uge og beregner`,
      description: `Hvad får du under barsel? Maks. sats ${aar}: ${BARSEL_VIST.maxWeeklyRate.toLocaleString("da-DK")} kr./uge før skat og ${BARSEL_VIST.maxHourlyRate.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr./time ved ${BARSEL_VIST.fullTimeHours} timer${FL_BARSEL}. Beregn dine barselsdagpenge ud fra din løn og situation. Gratis beregner.`,
      metaTitle: `Barselsdagpenge ${aarstal}: beregn sats før og efter skat`,
      metaDescription: `Beregn dine barselsdagpenge i ${aar} ud fra løn og arbejdstid. Se din ugesats før skat, et skøn efter skat og forskellen på fire og fem ugers udbetaling.`,
      keywords: ["barselsdagpenge", "barselsdagpenge sats", `barselsdagpenge satser ${aar}`, "barsel beregner", `barselsdagpenge ${aar}`, "beregn barselsdagpenge", "hvad får jeg i barselsdagpenge", "dagpenge under barsel", "barselsorlov", "barsel sats", "mors barsel", "fars barsel"],
      ogTitle: `Barselsdagpenge ${aarstal}: beregn sats før og efter skat`,
      ogDescription: `Beregn dine barselsdagpenge i ${aar} ud fra løn og arbejdstid. Se din ugesats før skat, et skøn efter skat og forskellen på fire og fem ugers udbetaling.`,
      category: "Familie",
      breadcrumbCategory: "Familie",
      breadcrumbCategoryHref: "/kategori/familie",
      schemaName: "Barselsdagpenge beregner",
      schemaDescription: "Beregn hvad du får udbetalt i barselsdagpenge under barselsorlov.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvad er barselsdagpenge?", answer: "Barselsdagpenge er en ydelse fra Udbetaling Danmark, du kan få under barselsorlov, hvis du opfylder betingelserne for din situation." },
      ...(FORRIGE ? [{ question: `Hvad var satsen for barselsdagpenge i ${FORRIGE_AAR}, og hvad er den i ${aar}?`, answer: `I ${FORRIGE_AAR} var den maksimale sats ${FORRIGE.barsel.maxWeeklyRate.toLocaleString("da-DK")} kr. om ugen før skat ved ${FORRIGE.barsel.fullTimeHours} timer, svarende til ${FORRIGE.barsel.maxHourlyRate.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr. pr. time før skat. Satsen for ${aar} står i svaret nedenfor.` }] : []),
      { question: `Hvad er satsen for barselsdagpenge i ${aar}?`, answer: `Den maksimale sats er ${BARSEL_VIST.maxWeeklyRate.toLocaleString("da-DK")} kr. om ugen${FL_BARSEL} før skat ved ${BARSEL_VIST.fullTimeHours} timer, svarende til ${BARSEL_VIST.maxHourlyRate.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr. pr. time før skat${FL_BARSEL}. Hvis din timeløn er lavere, udbetales denne timeløn.` },
      { question: "Hvor længe kan jeg få barselsdagpenge?", answer: `Når forældrene bor sammen ved fødslen, har hver forælder som udgangspunkt ${BARSEL_VIST.afterBirthWeeks} uger efter fødslen. Det er ${BARSEL_VIST.earmarkedWeeks} øremærkede uger pr. forælder, og op til ${BARSEL_VIST.maxTransferableWeeks} uger fra hver lønmodtager kan overdrages under særlige betingelser og som udgangspunkt inden for barnets første år. Far/medmor kan efter aftale med arbejdsgiveren fordele de ${BARSEL_VIST.fatherAtBirthWeeks} uger ved fødslen fleksibelt inden for de første ${BARSEL_VIST.firstTenWeeksAfterBirth} uger. Mor kan også holde ${BARSEL_VIST.motherBeforeBirthWeeks} uger før fødslen.` },
      { question: "Skal jeg betale skat af barselsdagpenge?", answer: "Ja, barselsdagpenge er skattepligtig indkomst. Den konkrete skat afhænger af din skattekorttype, ATP og andre forhold." },
      { question: "Hvad er forskellen på barselsdagpenge og løn under barsel?", answer: "Mange overenskomster giver ret til løn under barsel. Hvis din arbejdsgiver betaler løn, kan arbejdsgiveren modtage barselsdagpenge som refusion. Ellers udbetales den direkte til dig." },
      { question: "Hvem har ret til barselsdagpenge?", answer: `Som lønmodtager skal du have arbejdet mindst ${BARSEL_VIST.employmentHours} timer inden for de seneste ${BARSEL_VIST.employmentMonths} hele måneder og mindst ${BARSEL_VIST.monthlyHoursThreshold} timer om måneden i mindst ${BARSEL_VIST.monthsWithMonthlyHours} af dem. Selvstændige og ledige a-kassemedlemmer har egne betingelser, og SU alene giver ikke ret til barselsdagpenge.` },
      { question: "Kan selvstændige og ledige få barselsdagpenge?", answer: `Ja. Selvstændige får en sats ud fra virksomhedens overskud, og fuld sats kræver et årligt overskud på ca. ${BARSEL_VIST.selfEmployedProfitForMaxRate.toLocaleString("da-DK")} kr.${FL_BARSEL && `${FL_BARSEL}.`} Ledige a-kassemedlemmer får samme sats som deres dagpenge, dog højst ${BARSEL_VIST.maxWeeklyRate.toLocaleString("da-DK")} kr. om ugen${FL_BARSEL}. Beregneren regner begge dele som et skøn.` },
      { question: "Hvor mange uger er øremærket til hver forælder?", answer: `Hver forælder har ${BARSEL_VIST.fatherAtBirthWeeks + BARSEL_VIST.earmarkedWeeks} øremærkede uger med barselsdagpenge: ${BARSEL_VIST.fatherAtBirthWeeks} ved fødslen og ${BARSEL_VIST.earmarkedWeeks} efter de første ${BARSEL_VIST.firstTenWeeksAfterBirth} uger. De kan ikke overdrages til den anden forælder, og de ${BARSEL_VIST.earmarkedWeeks} uger skal som udgangspunkt holdes, inden barnet fylder 1 år. Øremærkningen gælder lønmodtagere.` },
      { question: "Betaler min arbejdsgiver løn under barsel?", answer: "Det afgøres af din overenskomst eller kontrakt, ikke af barselsloven. Betaler arbejdsgiveren løn, får arbejdsgiveren barselsdagpengene som refusion, og du får lønnen i stedet for dagpengene i de uger. I beregneren kan du angive antal uger med løn og se et gennemsnit for hele barslen." },
      { question: "Hvordan ansøger jeg om barselsdagpenge?", answer: `Får du løn under barsel, skal du som udgangspunkt søge senest ${BARSEL_VIST.applicationDeadlineWeeks} uger efter, at lønnen stopper. Hvis mor ikke får løn og holder mindst ${BARSEL_VIST.motherBeforeBirthWeeks} uger før fødslen, er fristen ${BARSEL_VIST.applicationDeadlineWeeks} uger efter fødslen. Far/medmor skal søge senest ${BARSEL_VIST.applicationDeadlineWeeks} uger efter første orlovsdag. En for sen ansøgning giver som udgangspunkt først ydelse fra den dag, Udbetaling Danmark modtager ansøgningen.` },
      { question: "Kan jeg arbejde deltid og stadig få barselsdagpenge?", answer: "Ja, du kan genoptage arbejdet delvist og få nedsat barselsdagpenge for de timer, du ikke arbejder. Det skal aftales med din arbejdsgiver." },
      { question: "Hvor mange kroner får jeg i barselsdagpenge efter skat?", answer: `Ved den maksimale sats på ${BARSEL_VIST.maxWeeklyRate.toLocaleString("da-DK")} kr. om ugen${FL_BARSEL} er ydelsen ${Math.round(BARSEL_VIST.maxWeeklyRate * 52 / 12).toLocaleString("da-DK")} kr. om måneden før skat. Trækker du ca. 30 % skat fra, lander du på ca. ${Math.round(estimerNettoMaaned({ loen: 0, ydelse: BARSEL_VIST.maxWeeklyRate * 52 / 12, aar: aar }).netto).toLocaleString("da-DK")} kr. om måneden. Skatten afhænger af din kommuneskat, af om du er under 58 år, og af hvilken anden indkomst du har.` },
      { question: "Er barselsdagpenge AM-bidragspligtig?", answer: `Nej. Barselsdagpenge er ikke AM-bidragspligtige, fordi det er en offentlig ydelse — det er kun løn, der bliver fratrukket 8 % AM-bidrag. Den er derimod skattepligtig som personlig indkomst, så du stadig betaler bundskat, kommuneskat og evt. mellemskat. Regnestykket på siden bruger ${BARSEL_VIST.maxHourlyRate.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr. pr. time × ${BARSEL_VIST.fullTimeHours} timer × 52 uger ÷ 12 måneder${FL_BARSEL}.` },
      ],
    },
    "barselsplanlaegger": {
      slug: "barselsplanlaegger",
      title: `Barselsplanlægger ${aar} – planlæg jeres barsel uge for uge`,
      description: "Læg jeres barselsplan i en kalender, se hvilke uger der er øremærkede, hvad I kan overføre, og hvad det betyder for økonomien måned for måned. Virker for mor og far, to mødre, to fædre, soloforældre, adoption og tvillinger. Gemmes kun i din browser.",
      metaTitle: `Barselsplanlægger ${aar} – kalender, regler og økonomi`,
      metaDescription: "Fordel jeres orlov i en gratis barselsplanlægger. Se øremærkede uger, frister og økonomi uge for uge, og print planen til arbejdsgiveren.",
      keywords: ["barselsplanlægger", "barselsplan", "barsel kalender", "planlæg barsel", `barselsorlov ${aar}`, "øremærket barsel", "fordeling af barsel", "barsel tvillinger", "barsel soloforælder", "barselsplan arbejdsgiver"],
      ogTitle: `Barselsplanlægger ${aar} – planlæg jeres barsel uge for uge`,
      ogDescription: "Kalender, regler, økonomi og besked til arbejdsgiveren – gratis og kun i din browser.",
      category: "Familie",
      breadcrumbCategory: "Familie",
      breadcrumbCategoryHref: "/kategori/familie",
      schemaName: "Barselsplanlægger",
      schemaDescription: "Planlæg barselsorlov uge for uge efter barselsloven med kalender, validering, økonomi, print og besked til arbejdsgiveren.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: `Hvor mange ugers barsel har vi i ${aar}?`, answer: `Når mor og far eller medmor bor sammen, har mor ${BARSEL_VIST.motherBeforeBirthWeeks} uger før fødslen og hver forælder ${BARSEL_VIST.afterBirthWeeks} uger med barselsdagpenge efter fødslen – i alt 52 uger. Soloforældre har 22 ekstra uger, og ved flerlinger får hver forælder 13 ekstra uger.` },
        { question: "Hvad er øremærket barsel?", answer: `Hver forælder har 11 uger, der ikke kan overdrages: de 2 uger lige efter fødslen og ${BARSEL_VIST.earmarkedWeeks} uger efter uge 10. De ${BARSEL_VIST.earmarkedWeeks} uger skal holdes, inden barnet fylder 1 år, ellers går de tabt. Øremærkningen af de ${BARSEL_VIST.earmarkedWeeks} uger gælder lønmodtagere – selvstændige og ledige kan overdrage dem.` },
        { question: "Hvor mange uger kan vi overføre til hinanden?", answer: `Far eller medmor kan overdrage op til ${BARSEL_VIST.maxTransferableWeeks} uger. Mor kan overdrage 5 af sine uger efter uge 10 og derudover op til 8 af sine uger 3-10, hvis hun går tilbage på fuld tid eller i stedet starter sin forældreorlov. Planlæggeren fordeler automatisk ugerne og viser, hvor mange der er overført.` },
        { question: "Kan vi holde barsel på samme tid?", answer: "Ja. I må gerne holde orlov samtidig, fx de første uger efter fødslen. Husk, at uger holdt samtidig bruger af begges uger, så barnet samlet har en forælder hjemme i kortere tid." },
        { question: "Hvornår skal jeg give min arbejdsgiver besked?", answer: "Mor skal give besked senest 3 måneder før forventet fødsel. Far eller medmor skal senest 4 uger før fødslen varsle de 2 uger og anden orlov i de første 10 uger. Orlov efter uge 10 skal varsles senest 6 uger efter fødslen. Planlæggeren beregner datoerne for jer (barselsloven §§ 15-16)." },
        { question: `Hvad får man i barselsdagpenge i ${aar}?`, answer: `Højst ${BARSEL_VIST.maxWeeklyRate.toLocaleString("da-DK")} kr. om ugen${FL_BARSEL} før skat ved ${BARSEL_VIST.fullTimeHours} timer. Satsen beregnes af din timeløn efter AM-bidrag. Mange overenskomster giver løn under barsel i en del af perioden – det kan du lægge ind pr. forælder.` },
        { question: "Hvad gælder for soloforældre?", answer: "Har barnet kun én juridisk forælder, er der 22 ekstra uger med barselsdagpenge, i alt 46 uger efter fødslen. De ikke-øremærkede uger kan overdrages til forælderens egne forældre eller søskende over 18 år, som så varsler deres arbejdsgiver 8 uger før." },
        { question: "Hvad sker der ved tvillinger, eller hvis barnet bliver indlagt?", answer: "Ved flerlinger får hver forælder 13 ekstra uger, uanset antal børn. Er barnet indlagt inden for de første 46 uger, forlænges orloven med indlæggelsestiden – for børn født fra 1. januar 2026 med op til 12 måneder pr. forælder." },
        { question: "Kan man gemme barsel til senere?", answer: "Lønmodtagere kan udskyde op til 5 uger og holde dem, inden barnet fylder 9 år. Flere uger kræver en aftale med arbejdsgiveren. Man kan også aftale at gå delvist tilbage på arbejde, så orloven strækker sig over længere tid." },
        { question: "Gemmer I mine oplysninger?", answer: "Nej. Planen gemmes kun i din egen browser (localStorage), så den er der, når du kommer tilbage. Intet sendes til vores server. Et del-link indeholder planen i selve linket." },
      ],
    },
    "su": {
      slug: "su",
      title: `SU Beregner ${aar} - Beregn din SU og fribeløb`,
      description: `Beregn din SU ${aar}. Udeboende får ${kr(SU_VIST.udeboende)} kr./md før skat, mens hjemmeboende har en samlet sats på ${kr(SU_VIST.homewardBase)}-${kr(SU_VIST.homewardMaximum)} kr. Se også fribeløb.`,
      metaTitle: `SU-beregner ${aarstal}: beregn SU og fribeløb`,
      metaDescription: `Beregn din SU før skat i ${aar} som hjemmeboende eller udeboende. Tjek også, hvor meget du må tjene ved siden af din SU.`,
      keywords: ["su beregner", `su ${aar}`, "beregn su", "fribeløb", "su satser", "hvad får jeg i su", "su udeboende", "su hjemmeboende", "statens uddannelsesstøtte", "su-klip"],
      ogTitle: `SU-beregner ${aarstal}: beregn SU og fribeløb`,
      ogDescription: `Beregn din SU før skat i ${aar} som hjemmeboende eller udeboende. Tjek også, hvor meget du må tjene ved siden af din SU.`,
      category: "Uddannelse",
      breadcrumbCategory: "Uddannelse",
      breadcrumbCategoryHref: "/kategori/uddannelse",
      schemaName: "SU Beregner - Statens Uddannelsesstøtte",
      schemaDescription: `Gratis SU-beregner. Beregn din SU og fribeløb for ${aar}.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
      ...(FORRIGE ? [{ question: `Hvad var SU-satsen i ${FORRIGE_AAR}, og hvad er den i ${aar}?`, answer: `I ${FORRIGE_AAR} var SU'en ${kr(FORRIGE.su.udeboende)} kr. pr. måned før skat for udeboende og ${kr(FORRIGE.su.homewardBase)}-${kr(FORRIGE.su.homewardMaximum)} kr. for hjemmeboende. SU-satserne for ${aar} står i svaret nedenfor.` }] : []),
      { question: `Hvor meget kan jeg få i SU ${aar}?`, answer: `Som udeboende får du ${kr(SU_VIST.udeboende)} kr. pr. måned før skat på videregående uddannelse og fra 20 år på ungdomsuddannelse. Aktuel hjemmeboende ordning er en samlet sats på ${kr(SU_VIST.homewardBase)}-${kr(SU_VIST.homewardMaximum)} kr., svarende til et tillæg på højst ${kr(SU_VIST.homewardMaximumSupplement)} kr.` },
      { question: `Hvad er fribeløbet i ${aar}?`, answer: `Månedsgrænserne gælder indkomst efter AM-bidrag: ${kr(SU_VIST.freeAllowance.youthWithSu)} kr. på ungdomsuddannelse med SU og ${kr(SU_VIST.freeAllowance.videregaaendeWithSu)} kr. på videregående uddannelse med SU, dobbelt SU eller slutlån. En indskrevet studerende uden SU har ${kr(SU_VIST.freeAllowance.enrolledWithoutSu)} kr. Hvert barn under 18 år lægger ${kr(SU_VIST.freeAllowance.childUnder18Annual)} kr. til årsfribeløbet, og en måned med handicaptillæg har et fribeløb på ${kr(SU_VIST.freeAllowance.disabilityMonth)} kr.` },
      { question: "Hvem kan få SU?", answer: "SU kræver en godkendt uddannelse, dansk statsborgerskab eller ligestillet status og overholdelse af studieaktivitetsreglerne. På ungdomsuddannelse starter SU i kvartallet efter det 18. år. Der er ingen nedre aldersgrænse for SU på videregående uddannelse." },
      { question: "Hvor mange SU-klip får jeg?", answer: `Videregående uddannelser har i ${aar} normalt en samlet ramme på ${SU_VIST.suKlip} SU-klip. På ungdomsuddannelser fastsættes antallet efter uddannelsens længde.` },
      { question: "Hvad sker der, hvis jeg tjener over fribeløbet?", answer: "Når årsindkomsten overstiger årsfribeløbet, kan en del af udbetalt SU og slutlån blive nedsat eller tilbagebetalt. Det endelige beløb afhænger af den konkrete situation og beregnes af Udbetaling Danmark." },
      { question: "Kan jeg få SU-lån?", answer: `Du kan optage op til ${kr(SU_VIST.loan.ordinaryMonthly)} kr. i almindeligt SU-lån pr. måned. Slutlån er op til ${kr(SU_VIST.loan.finalMonthly)} kr. pr. måned i de seneste ${SU_VIST.rules.finalLoanStandardMonths} måneder, i nogle tilfælde ${SU_VIST.rules.finalLoanExtendedMonths} måneder. Renten er ${kr(SU_VIST.loan.duringStudyRate * 100)} % under studiet og ${kr(SU_VIST.loan.afterGraduationRate * 100)} % fra ${SU_VIST.loan.afterGraduationRateFrom} efter uddannelsen.` },
      { question: "Hvad er forskellen på udeboende og hjemmeboende SU?", answer: `Udeboende på videregående uddannelse får ${kr(SU_VIST.udeboende)} kr. pr. måned. Hjemmeboende får i den aktuelle ordning en samlet sats på ${kr(SU_VIST.homewardBase)}-${kr(SU_VIST.homewardMaximum)} kr. Den afhænger af forældrenes indkomstgrundlag to år tidligere.` },
      { question: "Hvad afhænger hjemmeboende SU af?", answer: `Hjemmeboende SU er ${kr(SU_VIST.homewardBase)} kr. i grundsats plus et indkomstafhængigt tillæg på højst ${kr(SU_VIST.homewardMaximumSupplement)} kr. Du får fuldt tillæg, hvis forældrenes indkomstgrundlag i ${SU_VIST.parentalIncomeYear} er ${kr(SU_VIST.parentalIncome.maxSupplementAtOrBelow)} kr. eller lavere, og intet tillæg, hvis det er ${kr(SU_VIST.parentalIncome.noSupplementAtOrAbove)} kr. eller højere. For hver søskende under 18 år trækkes ${kr(SU_VIST.parentalIncome.siblingUnder18Deduction)} kr. fra forældrenes indkomst.` },
      { question: "Hvad er forsørgertillægget?", answer: `Forsørgertillægget er ${kr(SU_VIST.singleParentSupplement)} kr. pr. måned før skat til berettigede enlige forsørgere. Det er et tillæg til den øvrige SU, ikke en samlet SU-sats. Bor du sammen med en person på SU eller kontanthjælp efter sociallovens § 16, st. 1, er det ${kr(SU_VIST.singleParentSupplementSharedHome)} kr.` },
      { question: "Kan jeg få et udlandsstudielån?", answer: `Ja. Udlandsstudielånet er op til ${kr(SU_VIST.loan.abroadTotal)} kr. i alt i ${aar} og dækker studieophold og/eller hel uddannelse i udlandet. Det er forudsat, at din egenbetaling er større end det, udlandsstipendiet dækker.` },
      { question: "Hvor er SU-satserne verificeret?", answer: `Se de linkede officielle kilder under SU-satserne, fribeløb og SU-lån. Alle tal er verificeret ${SU_VIST.verifiedAt}.` },
      ],
    },
    "studielaan": {
      slug: "studielaan",
      title: "Tilbagebetaling af SU-lån",
      description: "Beregn din månedlige ydelse og tilbagebetalingstid for SU-lån. Se effekten af ekstra afdrag og total renteomkostning.",
      metaTitle: "SU-lån: beregn ydelse og tilbagebetaling af SU-gæld",
      metaDescription: "Beregn din ydelse, tilbagebetalingstid og samlede renter på SU-lånet. Se, hvor meget du sparer ved at betale ekstra af.",
      keywords: ["studielån beregner", "SU-lån tilbagebetaling", "SU-lån rente", "studiegæld", "SU-lån afbetaling", "studielån ydelse", "tilbagebetal SU-lån"],
      ogTitle: "SU-lån: beregn ydelse og tilbagebetaling af SU-gæld",
      ogDescription: "Beregn din ydelse, tilbagebetalingstid og samlede renter på SU-lånet. Se, hvor meget du sparer ved at betale ekstra af.",
      category: "Uddannelse",
      breadcrumbCategory: "Uddannelse",
      breadcrumbCategoryHref: "/kategori/uddannelse",
      schemaName: "Studielån Beregner",
      schemaDescription: "Beregn månedlig ydelse og tilbagebetalingstid for SU-lån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvornår skal jeg begynde at betale SU-lån tilbage?", answer: `Tilbagebetalingen starter 1. januar året efter det år, hvor du afslutter eller afbryder din uddannelse. Almindelig SU-gæld betales typisk hver ${SU_VIST.loan.repaymentFrequencyMonths}. måned, og løbetiden følger den oprindelige gæld.` },
      { question: "Hvad er renten på SU-lån?", answer: `Pr. ${SU_VIST.loan.afterGraduationRateVerifiedAt} er den ${kr(SU_VIST.loan.duringStudyRate * 100)} % under studiet og ${kr(SU_VIST.loan.afterGraduationRate * 100)} % fra ${SU_VIST.loan.afterGraduationRateFrom} efter uddannelsen. Renten er variabel og kan ændre sig.` },
      { question: "Kan jeg betale SU-lån hurtigere tilbage?", answer: "Ja, du kan til enhver tid betale ekstra af på dit SU-lån uden gebyr. Ekstra afdrag reducerer din restgæld og dermed din samlede renteomkostning. Selv små ekstra beløb gør en forskel." },
      { question: "Hvad sker der, hvis jeg ikke kan betale?", answer: "Kontakt Udbetaling Danmark hurtigst muligt. Du kan søge om nedsat ydelse eller midlertidigt betalingsstop, hvis du har lav indkomst. Ignorer ikke problemet — gælden vokser med renter." },
      { question: "Hvor lang tid har jeg til at betale SU-lån?", answer: `Den officielle løbetid afhænger af den oprindelige gæld: ${SU_VIST.loan.repaymentMinYears} år op til ${SU_VIST.loan.repaymentFirstBandMaxDebt.toLocaleString("da-DK")} kr. og op til ${SU_VIST.loan.repaymentMaxYears} år fra ${SU_VIST.loan.repaymentLastBandMinDebt.toLocaleString("da-DK")} kr. Beregneren kan vise et hypotetisk månedsscenario på ${SU_VIST.loan.repaymentMinYears}-${SU_VIST.loan.repaymentMaxYears} år, men det er ikke Udbetaling Danmarks endelige plan.` },
      ],
    },
    "rabat": {
      slug: "rabat",
      title: "Rabatberegner - beregn pris efter rabat",
      description: "Beregn prisen efter rabat og se, hvor mange procent du sparer. Indtast originalpris og rabatprocent, eller find rabatprocent ud fra tilbudspris.",
      metaTitle: "Rabatberegner - Beregn pris efter rabat & besparelse",
      metaDescription: "Gratis rabatberegner. Beregn pris efter rabat, find rabatprocent og se hvor meget du sparer. Perfekt til tilbud, udsalg og danske prissammenligninger.",
      keywords: ["rabatberegner", "beregn rabat", "pris efter rabat", "rabatprocent", "beregn rabat i procent", "beregn pris", "besparelse beregner", "tilbudspris beregner"],
      ogTitle: "Rabatberegner - Beregn pris efter rabat",
      ogDescription: "Beregn pris efter rabat og se, hvor mange procent du sparer. Indtast originalpris og rabatprocent.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Rabatberegner",
      schemaDescription: "Beregn pris efter rabat eller find rabatprocent mellem original- og tilbudspris.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvordan beregner man rabat?", answer: "Rabat i kroner = originalpris × rabatprocent / 100. Hvis en vare koster 400 kr og der er 25 % rabat, sparer du 100 kr og betaler 300 kr. Beregneren gør det automatisk for dig." },
        { question: "Hvordan finder man rabatprocenten?", answer: "Rabatprocent = (originalpris − tilbudspris) / originalpris × 100. Hvis en vare er sat ned fra 400 kr til 300 kr, er rabatprocenten 25 %. Beregneren regner det ud med det samme." },
        { question: "Hvad er forskellen på rabat og procent?", answer: "Rabat er et afslag i prisen, typisk angivet i procent. Det er det samme som procentregning: 'x% rabat' betyder, at du betaler (100 − x)% af originalprisen. Vores procentberegner kan også hjælpe med andre procentberegninger." },
        { question: "Kan beregneren håndtere decimaltal?", answer: "Ja, du kan indtaste priser og procenter med decimaler. Beregneren viser resultatet med to decimaler, så du får et præcist billede af, hvad du sparer." },
        { question: "Hvad koster en vare med 65 % rabat?", answer: "Du betaler 35 % af originalprisen, så du ganger prisen med 0,35." },
        { question: "Hvor mange procent rabat er det, når en vare er sat ned med et beløb?", answer: "Divider nedsættelsen med den normale pris, og gang med 100." },
        { question: "Hvordan regner jeg billigste vare gratis ud?", answer: "Læg alle varernes priser sammen, divider den billigste med summen, og gang med 100. Så har du rabatten i procent på hele købet." },
        { question: "Hvad er 25 % af 400?", answer: "25 % af 400 er 100: 400 × 25 ÷ 100. På samme måde er 15 % af 600 det samme som 90. Brug procentberegneren til andre procentstykker." },
      ],
    },
    "befordringsfradrag": {
      slug: "befordringsfradrag",
      title: `Befordringsfradrag ${aar} - Beregn dit kørselsfradrag`,
      description: `Beregn dit befordringsfradrag for ${aar}. Se fradrag pr. dag, årlig skattebesparelse og ekstra fradrag. Opdateret med ${aar}-satser: ${koerselsTal(aar).lav} kr./km (25-120 km), ${koerselsTal(aar).hoej} kr./km (over 120 km).`,
      metaTitle: `Kørselsfradrag ${aar}: beregn dit befordringsfradrag`,
      metaDescription: `Beregn dit kørselsfradrag i ${aar} ud fra afstand og antal arbejdsdage. Se dit fradrag pr. dag og den forventede skattebesparelse for hele året.`,
      keywords: ["befordringsfradrag", "kørselsfradrag", `befordringsfradrag ${aar}`, `kørselsfradrag ${aar}`, "skattefradrag kørsel", "beregn befordringsfradrag", "kørsel mellem hjem og arbejde", "km fradrag"],
      ogTitle: `Kørselsfradrag ${aar}: beregn dit befordringsfradrag`,
      ogDescription: `Beregn dit kørselsfradrag i ${aar} ud fra afstand og antal arbejdsdage. Se dit fradrag pr. dag og den forventede skattebesparelse for hele året.`,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Befordringsfradrag beregner",
      schemaDescription: `Beregn befordringsfradrag for kørsel mellem hjem og arbejde med ${aar}-satser. Se fradrag pr. dag, årlig skattebesparelse og ekstra fradrag.`,
      schemaCategory: "FinanceApplication",
      faqItems: befordringsfradragFaq(aar),
    },
    "koerselsgodtgoerelse": {
      slug: "koerselsgodtgoerelse",
      title: "Kørselsgodtgørelse",
      description: "Beregn skattefri kørselsgodtgørelse pr. tur, pr. måned og pr. år med statens takster.",
      metaTitle: `Kørselsgodtgørelse ${koerselsAar}: beregn kilometerpenge`,
      metaDescription: `Beregn skattefri kørselsgodtgørelse pr. tur, måned og år med statens takster for ${koerselsAar}. Se høj og lav sats og grænsen ved ${KG_KM} km.`,
      keywords: ["kørselsgodtgørelse", "kilometerpenge", "kørselsgodtgørelse 2026", "kørselsgodtgørelse 2027", "statens takst kørsel", "skattefri kørselsgodtgørelse", "km penge", "befordringsgodtgørelse"],
      ogTitle: `Kørselsgodtgørelse ${koerselsAar}: beregn kilometerpenge`,
      ogDescription: `Beregn skattefri kørselsgodtgørelse pr. tur, måned og år med statens takster for ${koerselsAar}. Se høj og lav sats og grænsen ved ${KG_KM} km.`,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Kørselsgodtgørelse beregner",
      schemaDescription: "Beregn skattefri kørselsgodtgørelse (kilometerpenge) for erhvervsmæssig kørsel i egen bil, på motorcykel eller cykel med Skatterådets satser.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: `Hvad er satsen for kørselsgodtgørelse i ${KG_AAR[1]}?`, answer: `I ${KG_AAR[1]} er den skattefri kørselsgodtgørelse ${kgKr(KG_S2.bilHoej)} kr. pr. km for de første ${KG_KM} km og ${kgKr(KG_S2.bilLav)} kr. pr. km derover, når du kører i egen bil eller på motorcykel. På cykel, knallert eller EU-knallert er satsen ${kgKr(KG_S2.cykel)} kr. pr. km. Satserne er fastsat af Skatterådet.` },
        { question: `Hvad er satsen i ${KG_AAR[0]}?`, answer: `I ${KG_AAR[0]} er satsen ${kgKr(KG_S1.bilHoej)} kr. pr. km op til ${KG_KM} km og ${kgKr(KG_S1.bilLav)} kr. pr. km derover. For cykel og knallert er den ${kgKr(KG_S1.cykel)} kr. pr. km.` },
        { question: `Hvordan virker grænsen ved ${KG_KM} km?`, answer: `Grænsen gælder pr. arbejdsgiver pr. kalenderår. De første ${KG_KM} km, din arbejdsgiver godtgør i året, får den høje sats, og hver km derefter får den lave sats. Grænsen nulstilles 1. januar.` },
        { question: "Hvad er forskellen på kørselsgodtgørelse og kørselsfradrag?", answer: `Kørselsgodtgørelse er skattefri penge fra din arbejdsgiver for erhvervsmæssig kørsel i din egen bil. Kørselsfradrag (befordringsfradrag) er et fradrag i skatten for turen mellem hjem og arbejde over ${SATSER_VIST.koerselBundgraense} km om dagen. Du kan ikke få begge dele for den samme kørsel.` },
        { question: "Hvad tæller som erhvervsmæssig kørsel?", answer: `Kørsel mellem arbejdspladser for samme arbejdsgiver, kørsel inden for samme arbejdsplads og kørsel mellem hjem og en midlertidig arbejdsplads i højst ${KOERSELSGODTGOERELSE.hjemArbejdeDage} dage inden for ${KOERSELSGODTGOERELSE.hjemArbejdeMaaneder} måneder (${KOERSELSGODTGOERELSE.hjemArbejdeDage}-dages-reglen). Den daglige tur til din faste arbejdsplads er ikke erhvervsmæssig.` },
        { question: "Hvad hvis arbejdsgiveren betaler mere end statens takst?", answer: "Så er hele godtgørelsen skattepligtig, medmindre det beløb, der ligger over satsen, beskattes som almindelig løn. Betaler arbejdsgiveren mindre end satsen, er godtgørelsen stadig skattefri." },
        { question: "Kan jeg få kørselsgodtgørelse som et fast beløb hver måned?", answer: "Ikke skattefrit. Godtgørelsen skal regnes ud fra de kilometer, du faktisk har kørt, og arbejdsgiveren skal have et kørselsregnskab med dato, formål, rute og antal km. Et fast beløb uanset kørsel er skattepligtig løn." },
      ],
    },
    "ugedag": {
      slug: "ugedag",
      title: "Ugedagsberegner - hvilken ugedag er det?",
      description: "Find ugedagen for enhver dato og se hele ugen. Skriv din fødselsdato og se, hvilken ugedag du er født på.",
      metaTitle: `Ugedagsberegner: ${UGEDAG_EKSEMPEL.datoTekst} var en ${UGEDAG_EKSEMPEL.ugedagTekst.toLowerCase()}`,
      metaDescription: `Beregn ugedagen for enhver dato og se hele ugen med ISO-ugenummer. ${UGEDAG_EKSEMPEL.datoTekst} var en ${UGEDAG_EKSEMPEL.ugedagTekst.toLowerCase()}.`,
      keywords: ["ugedag", "hvilken ugedag er jeg født", "hvilken ugedag er det i dag", "ugedag beregner", "hvad ugedag er det", "ugedagsberegner", "find ugedag", "hvilken ugedag var"],
      ogTitle: `Ugedagsberegner: ${UGEDAG_EKSEMPEL.datoTekst} var en ${UGEDAG_EKSEMPEL.ugedagTekst.toLowerCase()}`,
      ogDescription: `Beregn ugedagen for enhver dato og se hele ugen med ISO-ugenummer.`,
      category: "Praktisk",
      breadcrumbCategory: "Praktisk",
      breadcrumbCategoryHref: "/kategori/praktisk",
      schemaName: "Ugedagsberegner",
      schemaDescription: "Beregn hvilken ugedag en dato har, se hele ugen og ISO-ugenummeret.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvilken ugedag er jeg født?", answer: `Skriv din fødselsdato i feltet, så fortaller værktøjet hvilken ugedag du blev født på. Som eksempel: ${UGEDAG_EKSEMPEL.datoTekst} var en ${UGEDAG_EKSEMPEL.ugedagTekst.toLowerCase()}, altså uge ${UGEDAG_EKSEMPEL.uge}.` },
        { question: "Hvilken ugedag er det i dag?", answer: `Beregneren er forudindstillet med dagens dato. Du kan altid trykke på "I dag" for at komme tilbage til den, hvis du har indtastet en anden dato.` },
        { question: "Hvordan beregnes ugedagen?", answer: "Ugedagen følger den gregorianske kalender, og den kan regnes uden nogen undtagelse: 1. januar 2026 var en torsdag, og derfra tæller du syv dage frem for hver uge. Der er ingen forskel på almindelige år og skudår — en skudag er blot en ekstra tirsdag." },
        { question: "Hvad er forskellen på ISO-ugenummeret og kalenderugen?", answer: `ISO-ugenummeret tæller uger fra mandag til søndag, og uge 1 er den uge, der indeholder årets første torsdag. Derfor kan en dato i december tilhøre uge 1 af næste år. ${UGEDAG_JULEAFTEN.datoTekst} ligger i uge ${UGEDAG_JULEAFTEN.uge}, fordi 1. januar 2027 er en fredag.` },
        { question: "Hvor mange dage er der i et år?", answer: `2026 har ${UGEDAG_AAR_2026.dage} dage, fordi 2026 ikke er et skudår. Et skudår har 366 dage: 2024 havde ${dageIAar(2024).dage}, mens 1900 havde ${dageIAar(1900).dage} og 2000 havde ${dageIAar(2000).dage}. Reglen er, at hvert fjerde år er et skudår, undtagen de hundrede år der ikke er delelige med 400.` },
        { question: "Kan jeg finde ud af, hvor mange dage der er gået siden en dato?", answer: `Ja — brug ${"/dage-mellem-datoer"}s beregner, der tæller hele kalenderdage mellem to datoer. Fra 1. januar 2026 til 1. januar 2027 er der ${UGEDAG_DAGE_2026_2027} dage.` },
      ],
    },
    "ugenummer": {
      slug: "ugenummer",
      title: "Ugenummer - hvilken uge er det?",
      description: "Se hvilket ISO-ugenummer en dato har, ugens dag og hvor mange uger året har. Virker for enhver dato også omkring årsskiftet.",
      // /ugenummer replaces the meta and og texts below with today's week in its generateMetadata.
      metaTitle: "Hvilken uge er vi i? Ugenummer i dag og for enhver dato",
      metaDescription: "Gratis ugenummer beregner. Se ISO-ugenummeret for enhver dato — også ved årsskifte, hvor uge 1 kan ligge i december. Inkl. ugedag og uger i året.",
      keywords: ["ugenummer", "hvilken uge er det", "uge beregner", "iso ugenummer", "uge i dag", "uge 2026", "datoer i uge", "datoer i uge 42", "ugens datoer"],
      ogTitle: "Hvilken uge er vi i? Ugenummer i dag og for enhver dato",
      ogDescription: "Se ISO-ugenummeret for enhver dato, ugens dag og uger i året.",
      category: "Praktisk",
      breadcrumbCategory: "Praktisk",
      breadcrumbCategoryHref: "/kategori/praktisk",
      schemaName: "Ugenummer beregner",
      schemaDescription: "Beregn ISO-ugenummer for en dato, se ugens dag og antal uger i året.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvilken uge er det?", answer: "Beregneren viser automatisk ugenummeret for dags dato. Du kan også vælge en anden dato for at se dens ugenummer." },
        { question: "Hvordan beregnes ISO-ugenummeret?", answer: "ISO 8601-reglen: uger starter på mandag, og uge 1 er den uge, der indeholder årets første torsdag. Det betyder, at dage omkring nytår kan tilhøre uge 52 eller 53 af det foregående år." },
        { question: "Hvor mange uger er der i 2026?", answer: "2026 har 53 uger, fordi 1. januar er en torsdag. Cirka hvert femte eller sjette år har 53 uger." },
        { question: "Hvorfor har nogle år 53 uger?", answer: "Et år har 53 uger, når året starter på en torsdag (almindelig år) eller på en onsdag (skudår). Det sker cirka hvert 5-6 år." },
        { question: "Hvilke datoer er der i uge 42?", answer: ugeDatoerFaqSvar(42, 2026) },
      ],
    },
    // `/kalender` og `/kalender/[aar]` bygger deres egen metadata og FAQ pr. år
    // i `KalenderSide.tsx`; posten her er den generelle side til søgning,
    // kataloget og kategorierne. Canonical er årssiden, så den står ikke i sitemap.
    "kalender": {
      slug: "kalender",
      title: "Kalender med ugenumre",
      description: "Kalender med ugenumre, danske helligdage, flagdage og typiske skoleferier. Se hele året eller én måned ad gangen, og print den på A4.",
      metaTitle: "Kalender med ugenumre, helligdage og print",
      metaDescription: "Kalender med ugenumre, danske helligdage, flagdage og skoleferier. Se måned for måned, og print året eller en måned som PDF på A4.",
      keywords: ["kalender", "kalender med ugenumre", "ugekalender", "helligdage", "flagdage", "print kalender"],
      ogTitle: "Kalender med ugenumre, helligdage og print",
      ogDescription: "Kalender med ugenumre, danske helligdage, flagdage og skoleferier.",
      category: "Praktisk",
      breadcrumbCategory: "Praktisk",
      breadcrumbCategoryHref: "/kategori/praktisk",
      schemaName: "Kalender med ugenumre",
      schemaDescription: "Kalender med ugenumre, danske helligdage, flagdage og skoleferier.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvilke ugenumre bruger kalenderen?", answer: "ISO 8601, som Danmark bruger: ugen starter mandag, og uge 1 er den uge, der har årets første torsdag." },
        { question: "Kan jeg printe kalenderen?", answer: "Ja. Print hele året på én A4-side i liggende format, eller én måned pr. side. Vælg «Gem som PDF» i printvinduet for en PDF." },
      ],
    },
    "flyttebudget": {
      slug: "flyttebudget",
      title: "Flyttebudget Beregner",
      description: "Beregn dit samlede flyttebudget — flyttemand, depositum, mægler, transport og mere.",
      metaTitle: "Flyttebudget Beregner - Hvad koster en flytning?",
      metaDescription: "Beregn dit flyttebudget med udgifter til flyttemand, depositum, mægler, istandsættelse og transport. Få overblik over alle flytteomkostninger. Gratis beregner.",
      keywords: ["flyttebudget beregner", "hvad koster en flytning", "flytteomkostninger", "flytning pris", "flytteudgifter", "beregn flytteomkostninger"],
      ogTitle: "Flyttebudget Beregner",
      ogDescription: "Beregn dit samlede flyttebudget med flyttemand, depositum, mægler og transport.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Flyttebudget Beregner",
      schemaDescription: "Gratis flyttebudget beregner. Beregn flytteomkostninger.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvad koster en gennemsnitlig flytning i Danmark?", answer: "En flytning koster typisk 15.000-50.000 kr afhængig af om du både sælger/privatkøber, depositum på ny bolig og mængde af istandsættelse." },
        { question: "Hvad er den største udgift ved flytning?", answer: "Ejendomsmægler er ofte størst (25.000-50.000 kr), efterfulgt af depositum på ny lejebolig (typisk 3 mdrs. husleje) og istandsættelse." },
        { question: "Hvor meget koster en flyttemand?", answer: "En flyttemand koster typisk 5.000-15.000 kr for en standard 3-4 værelses lejlighed. Prisen afhænger af afstand, mængde og sæson." },
        { question: "Hvordan sparer jeg på flytningen?", answer: "Lej en flyttebil selv, rengør selv den gamle bolig, få flere tilbud på håndværkere, og sælg overskydende møbler inden flytning." },
      ],
    },
    "boligsalg": {
      slug: "boligsalg",
      title: "Boligsalg Beregner - Beregn salgsprovenu ved boligsalg",
      description: "Beregn dit nettoprovenu ved salg af bolig — mæglerhonorar, energimærke, tilstandsrapport, istandsættelse og alle andre omkostninger.",
      metaTitle: "Boligsalg Beregner - Beregn salgsprovenu ved boligsalg",
      metaDescription: "Beregn nettoprovenu ved boligsalg. Indtast salgspris og få alle salgsomkostninger — mægler, energimærke, tilstandsrapport, ejerskifteforsikring og flytning.",
      keywords: ["boligsalg beregner", "salgsprovenu beregner", "beregn boligsalg", "omkostninger ved salg af bolig", "nettoprovenu bolig", "hvad koster det at sælge sin bolig"],
      ogTitle: "Boligsalg Beregner - Beregn dit nettoprovenu",
      ogDescription: "Beregn dit nettoprovenu ved salg af bolig. Få overblik over alle salgsomkostninger.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Boligsalg Beregner",
      schemaDescription: "Gratis boligsalg beregner. Beregn nettoprovenu ved salg af bolig med mæglerhonorar, rapporter, istandsættelse og flere omkostninger.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvad koster det at sælge en bolig i Danmark?", answer: "Omkostningerne afhænger af salgsprisen, mæglersalæret, istandsættelsen og de rapporter, du får udarbejdet. Beregneren summerer dem og viser dit nettoprovenu, så du selv kan se hvilke poster der vejer tungest." },
        { question: "Skal sælger betale tinglysning?", answer: "Sælger betaler normalt ikke tinglysning. Det er køber der betaler for nyt skøde og pantebrev. Øst for Storebælt deles tinglysningsafgiften dog ofte mellem køber og sælger. Beregneren kan medtage tinglysning af ny bolig hvis du også skal købe." },
        { question: "Hvad er et typisk mæglersalær?", answer: "Mæglersalæret er den største post i dit salgsregnestykke, fordi det følger salgsprisen. Beregneren regner med en procentandel, men du kan vælge et fast salær i stedet — og det er den post, der flytter mest at forhandle." },
        { question: "Hvordan får jeg det bedste salgsprovenu?", answer: "Få mindst tre mæglervurderinger og forhandl salæret, gør istandsættelsen selv når det kan lade sig gøre, og sælg de overskydende møbler i stedet for at flytte dem. Køb ingen ydelser, før du har set dit eget nettoprovenu i beregneren." },
      ],
    },
    "nutidskroner": {
      slug: "nutidskroner",
      title: "Nutidskroner - omregn et beløb til dagens prisniveau",
      description: "Se hvad et gammelt beløb svarer til i dag. Omregn kroner fra 1900 og frem med Danmarks Statistiks forbrugerprisindeks.",
      metaTitle: `Nutidskroner beregner: ${NUTIDSKRONER_TITEL_EKSEMPEL}`,
      metaDescription: "Gratis nutidskroner beregner. Omregn et beløb fra 1900 til i dag med forbrugerprisindekset og se, hvor meget priserne er steget. Kilde: Danmarks Statistik.",
      keywords: ["nutidskroner", "nutidskroner beregner", "omregn til nutidskroner", "beløb i nutidskroner", "forbrugerprisindeks", "prisindeks beregner", "omregning til nutidskroner", "hvad er 10000 kr værd i dag"],
      ogTitle: `Nutidskroner beregner: ${NUTIDSKRONER_TITEL_EKSEMPEL}`,
      ogDescription: "Omregn et beløb fra et tidligere år til dagens prisniveau med forbrugerprisindekset.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Nutidskroner beregner",
      schemaDescription: "Omregn et gammelt beløb til dagens prisniveau med Danmarks Statistiks forbrugerprisindeks.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hvad betyder nutidskroner?", answer: "Nutidskroner er et beløb fra et tidligere år regnet om til dagens prisniveau. Fordi priserne stiger over tid, kan et gammelt beløb ikke sammenlignes direkte med et beløb i dag — 10.000 kr. i 1980 kunne købe langt mere end 10.000 kr. kan i dag. Beregneren bruger forbrugerprisindekset fra Danmarks Statistik til at regne om." },
        { question: "Hvordan regner man et beløb om til nutidskroner?", answer: "Du ganger beløbet med forholdet mellem prisindekset i dag og prisindekset i det år, beløbet kommer fra: beløb × indeks(i dag) ÷ indeks(dengang). Indekset er en fælles målestok, så samme formel virker for et beløb fra 1900 og for et fra 2020." },
        { question: "Hvilket prisindeks bruger beregneren?", answer: "Beregneren bruger Danmarks Statistiks forbrugerprisindeks (årsgennemsnit), der måler prisudviklingen på et bredt gennemsnitligt dansk forbrug inkl. moms og afgifter. Tallene går tilbage til 1900, og «i dag» bruger den seneste offentliggjorte måned." },
        { question: "Hvor langt tilbage går tallene?", answer: "Indekset dækker helt tilbage til 1900, så du kan regne et beløb fra forrige århundrede om til nutidskroner. Jo længere tilbage beløbet er fra, jo større bliver forskellen — renters rente gælder også for priser." },
        { question: "Er nutidskroner det samme som nettoprisindekset?", answer: "Nej. Forbrugerprisindekset, som denne beregner bruger, inkluderer moms og afgifter, mens nettoprisindekset ser bort fra indirekte skatter. Det er nettoprisindekset, der bruges til at regulere huslejen i eksisterende lejemål — se husleje-beregneren for den regel." },
      ],
    },
    "maling": {
      slug: "maling",
      title: "Malingberegner – hvor meget maling skal du bruge?",
      description: "Beregn hvor mange liter maling du skal bruge til vægge og loft. Indtast rummets mål, antal strøg og malingens dækkevne.",
      metaTitle: "Malingberegner – beregn liter maling til vægge og loft",
      metaDescription: "Beregn hvor mange liter maling du skal bruge. Indtast rummets mål og antal strøg og få liter og maleareal med det samme.",
      keywords: ["maling beregner", "malingberegner", "hvor meget maling skal jeg bruge", "beregn maling", "liter maling", "maling pr m2", "hvor mange liter maling"],
      ogTitle: "Malingberegner – beregn liter maling til vægge og loft",
      ogDescription: "Indtast rummets mål og antal strøg og se, hvor mange liter maling du skal købe.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Malingberegner",
      schemaDescription: "Beregn hvor mange liter maling der skal bruges til vægge og loft ud fra rummets mål og antal strøg.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvor meget maling skal jeg bruge til et rum?", answer: "Regn vægarealet ud som 2 × (længde + bredde) × højde, gang med antal strøg og del med malingens dækkevne. Et rum på 5 x 4 m med 2,5 m til loftet har 45 m² væg. Skriv målene ind i beregneren, så får du literforbruget med det samme." },
        { question: "Hvor mange m² dækker en liter maling?", answer: `Det står på malingsdåsens eget datablad. En typisk vægmaling dækker ca. ${MALING_DAEKNING_M2_PR_LITER} m² pr. liter pr. strøg, men et sugende eller ru underlag bruger mere. Skriv malingens egen dækkevne ind i beregneren.` },
        { question: "Skal jeg regne med ét eller to strøg?", answer: "Regn med to strøg, når du skifter farve, eller når underlaget er sugende eller ujævnt. Skal du kun friske en ensfarvet væg op, kan ét strøg være nok — vælger du ét strøg i beregneren, halveres forbruget." },
        { question: "Hvorfor skal jeg lægge spild til?", answer: `Der skal altid lidt maling til hjørner, kanter og opretning bagefter. Branchen anbefaler ${MALING_STANDARD_SPILD_PCT} % ekstra, og det er den værdi, beregneren bruger.` },
        { question: "Skal døre og vinduer trækkes fra?", answer: "Ja, de skal ikke males. Mål dem og skriv det samlede areal i feltet «Døre og vinduer». Skal loftet også males, sætter du flueben i «Medregn loftet»." },
      ],
    },
    "fliser": {
      slug: "fliser",
      title: "Fliseberegner – hvor mange fliser skal du bruge?",
      description: "Beregn hvor mange fliser og kasser du skal bruge til gulv eller væg. Indtast rummets mål, flisens størrelse og spild, så får du antallet med det samme.",
      metaTitle: FLISER_META_TITEL,
      metaDescription: FLISER_META_BESKRIVELSE,
      keywords: ["fliseberegner", "hvor mange fliser skal jeg bruge", "beregn fliser", "fliser pr m2", "fliser beregner", "hvor mange fliser går der til 1 m2", "fliser til badeværelse"],
      ogTitle: FLISER_META_TITEL,
      ogDescription: "Skriv rummets mål og flisens størrelse og se antallet af fliser og kasser med det samme.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Fliseberegner",
      schemaDescription: "Beregn hvor mange fliser og kasser der skal bruges til et rum ud fra areal, flisestørrelse og spild.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvor mange fliser skal jeg bruge til et rum?", answer: `Regn rummets areal ud som længde gange bredde, og del med flisens areal. Et rum på ${FLISER_EKSEMPEL.laengdeM} x ${FLISER_EKSEMPEL.breddeM} m er ${formatNumber(FLISER_EKS.arealM2, "da")} m², og med ${FLISER_FORMAT}-fliser (${formatNumber(FLISER_EKS.fliseArealM2, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m² pr. flise) skal der ${FLISER_EKS.fliserUdenSpild} fliser til — ${FLISER_EKS.fliserMedSpild} med ${FLISER_STANDARD_SPILD_PCT} % spild.` },
        { question: "Hvor mange 60x60-fliser går der på en m²?", answer: `En 60 x 60-flise fylder ${FLISER_AREAL_60_M2} m², så der går 1 ÷ ${FLISER_AREAL_60_M2} = ${FLISER_PR_M2_60} fliser på én m². Del 10.000 med flisens mål i cm ganget sammen for at finde tallet for dit format.` },
        { question: "Hvor mange fliser går der til 1 m²?", answer: `Det afhænger af formatet: en 30 x 30-flise giver ${FLISER_PR_M2_30} fliser pr. m², en 20 x 20-flise ${FLISER_PR_M2_20} og en 10 x 10-flise ${FLISER_PR_M2_10}. Del 10.000 med flisens bredde gange højde i cm.` },
        { question: "Hvor meget spild skal jeg regne med?", answer: `Branchen anbefaler ${FLISER_STANDARD_SPILD_PCT} % til tilskæring langs kanter og hjørner, og det er den værdi, beregneren bruger. Ved diagonalt mønster eller mange vinkler bør du gå op til 15 %.` },
        { question: "Skal jeg købe hele kasser?", answer: "Ja, fliser sælges i kasser. Beregneren runder op til hele kasser og viser det samlede købsareal, som ofte er lidt større end behovet, fordi den sidste kasse ikke kan deles. Antal fliser pr. kasse står på kassen." },
      ],
    },
    "sand-og-grus": {
      slug: "sand-og-grus",
      title: "Sand og grus – hvor meget skal du bruge?",
      description: "Beregn hvor mange m³ og ton sand, grus eller bundsikring du skal bruge til et areal. Skriv målene, vælg materialet og få mængden med det samme.",
      metaTitle: GRUS_META_TITEL,
      metaDescription: GRUS_META_BESKRIVELSE,
      keywords: ["hvor meget sand skal jeg bruge", "hvor meget grus skal jeg bruge", "sandberegner", "grusberegner", "hvor meget sand under fliser", "hvor meget grus til indkørsel", "beregn sand og grus", "m3 sand beregner", "stabilgrus beregner"],
      ogTitle: GRUS_META_TITEL,
      ogDescription: "Skriv arealet, vælg materialet og se hvor mange m³ og ton du skal bruge.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Sand- og grusberegner",
      schemaDescription: "Beregn mængden af sand, grus og bundsikring i m³ og ton ud fra areal, lagtykkelse og materialets densitet.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvor meget sand skal jeg bruge til 10 m²?", answer: `Et areal på ${formatNumber(GRUS_EKS.arealM2, "da")} m² med ${formatNumber(GRUS_EKS.lagCm, "da")} cm afretningssand er ${grus2(GRUS_EKS.volumenM3)} m³ uden spild og ${grus2(GRUS_EKS.volumenMedSpildM3)} m³ med 10 % spild. Sand vejer omkring ${grus1(GRUS_AFRETNINGSSAND.densitetTPerM3)} ton pr. m³, så det er cirka ${grus1(GRUS_EKS.tonMedSpild)} ton.` },
        { question: "Hvor meget grus skal jeg bruge til en indkørsel?", answer: `En indkørsel på ${formatNumber(GRUS_INDRIVE.arealM2, "da")} m² med ${formatNumber(GRUS_INDRIVE.lagCm, "da")} cm stabilgrus kræver ${grus1(GRUS_INDRIVE.volumenM3)} m³ — ${grus2(GRUS_INDRIVE.volumenMedSpildM3)} m³ med spild — altså omkring ${grus1(GRUS_INDRIVE.tonMedSpild)} ton. Skal der bundsikring under, regner du det lag for sig.` },
        { question: "Hvor tykt et lag sand skal der under fliser?", answer: `Afretningssand lægges i ${GRUS_AFRETNINGSSAND.lagCmMin}–${GRUS_AFRETNINGSSAND.lagCmMax} cm under fliser og belægningssten. Lægger du det tykkere, kan fliserne med tiden rykke sig. Under en indkørsel bruges stabilgrus i ${GRUS_STABILGRUS.lagCmMin}–${GRUS_STABILGRUS.lagCmMax} cm.` },
        { question: "Hvor meget vejer 1 m³ sand og grus?", answer: `1 m³ afretningssand vejer omkring ${grus1(GRUS_AFRETNINGSSAND.densitetTPerM3)} ton, stabilgrus omkring ${grus1(GRUS_STABILGRUS.densitetTPerM3)} ton og bundsikring omkring ${grus1(GRUS_BUNDSIKRING.densitetTPerM3)} ton. Vægten afhænger af fugtindholdet, så tallene er vejledende.` },
        { question: "Skal jeg regne ekstra til komprimering?", answer: "Ja. Sand og grus synker, når det stampes med en pladevibrator, og leverandørerne anbefaler derfor at regne med omkring 20 % ekstra, før laget stampes. Sæt spildfeltet op til 20 %, hvis du vil have det med." },
        { question: "Er mængden præcis?", answer: "Mængden er et skøn. Arealet er sjældent helt rektangulært, og densiteten afhænger af fugtindholdet, så bestil hellere lidt for meget end for lidt." },
      ],
    },
    "gram-til-dl": {
      slug: "gram-til-dl",
      title: "Gram til dl – omregn mel, sukker og havregryn",
      description: "Omregn gram til dl og dl til gram for 21 ingredienser. Vælg ingrediensen og skriv mængden, så får du svaret med det samme.",
      metaTitle: GRAM_TIL_DL_META_TITEL,
      metaDescription: GRAM_TIL_DL_META_BESKRIVELSE,
      keywords: ["gram til dl", "dl til gram", "hvor mange gram er 1 dl", "1 dl mel i gram", "1 dl sukker i gram", "omregn gram til dl", "hvor meget vejer 1 dl", "gram til deciliter"],
      ogTitle: GRAM_TIL_DL_META_TITEL,
      ogDescription: "Skriv mængden, vælg ingrediensen, og se svaret i gram eller dl med det samme.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Gram til dl-beregner",
      schemaDescription: "Omregn gram til dl og dl til gram for mel, sukker, gryn og andre ingredienser ud fra vægten pr. deciliter.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvor mange gram er 1 dl mel?", answer: `1 dl hvedemel vejer ca. ${GRAM_TIL_DL_EKS_VARE.gramPrDl} g, så 100 g er ${GRAM_TIL_DL_MEL_100G} dl. Vægten afhænger af, om melet er løst eller presset i målet.` },
        { question: "Hvor mange gram er 1 dl sukker?", answer: `1 dl hvidt sukker vejer ca. ${vareVedId("sukker")!.gramPrDl} g, så 2 dl er ${GRAM_TIL_DL_SUKKER_2DL} g. Brun farin og flormelis vejer mindre og har egne rækker i tabellen.` },
        { question: "Hvor mange dl er 100 g havregryn?", answer: `1 dl havregryn vejer ca. ${vareVedId("havregryn")!.gramPrDl} g, så 100 g er ca. ${GRAM_TIL_DL_HAVREGRYN_100G} dl. Grovvalsede gryn vejer lidt mere end finvalsede.` },
        { question: "Hvorfor vejer 1 dl ikke det samme for alle varer?", answer: "Gram er vægt, og dl er rumfang. Lette varer som havregryn og kokosmel fylder meget for lidt vægt, mens sirup og honning er tunge. Derfor har hver ingrediens sin egen værdi pr. dl." },
        { question: "Er tallene præcise nok til bagning?", answer: "De er vejledende. Mel og pulver kan veje forskelligt alt efter, hvordan de fyldes i målet, så skal opskriften ramme præcist, er en køkkenvægt det sikreste." },
      ],
    },
    "portioner": {
      slug: "portioner",
      title: "Portioner pr. person – hvor meget mad skal du beregne?",
      description:
        "Beregn hvor meget mad der skal bruges pr. person. Skriv antallet af gæster, og se mængden af pasta, ris, kartofler og kød for hele selskabet.",
      metaTitle: PORTIONER_META_TITEL,
      metaDescription: PORTIONER_META_BESKRIVELSE,
      keywords: ["portioner pr person", "hvor mange gram pasta pr person", "hvor mange gram kartofler pr person", "hvor meget ris pr person", "hvor meget kød pr person", "mængder pr person", "hvor meget mad pr person", "beregn portioner"],
      ogTitle: PORTIONER_META_TITEL,
      ogDescription: "Skriv antallet af gæster og se, hvor meget pasta, ris, kartofler og kød der skal bruges.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Portionsberegner",
      schemaDescription: "Beregn hvor meget mad der skal bruges pr. person for pasta, ris, kartofler, kød og grønt ud fra antallet af gæster.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvor meget pasta skal jeg beregne pr. person?", answer: `${PORTIONER_PASTA.min}-${PORTIONER_PASTA.max} g tørret pasta pr. voksen, når pastaen er hovedretten. Til ${PORTIONER_EKSEMPEL.antalPersoner} personer bliver det ${formatPortion(PORTIONER_EKS_PASTA.totalMin, "g")}–${formatPortion(PORTIONER_EKS_PASTA.totalMax, "g")}. Er pastaen frisk i stedet for tørret, regner du med ${portionVareVedId("pasta-frisk")!.min}-${portionVareVedId("pasta-frisk")!.max} g pr. person.` },
        { question: "Hvor mange kartofler skal jeg beregne pr. person?", answer: `${PORTIONER_KARTOFLER.min}-${PORTIONER_KARTOFLER.max} g uskrællede kartofler pr. voksen. Skal kartoflerne moses, stiger mængden til ${portionVareVedId("kartoffelmos")!.min}-${portionVareVedId("kartoffelmos")!.max} g, fordi der også skal smør og mælk i.` },
        { question: "Hvor meget ris pr. person?", answer: `Kilden regner med ${PORTIONER_RIS.min} dl ris pr. person — det svarer til omkring 70-100 g tørrede ris, alt efter riskornets størrelse. Til ${PORTIONER_EKSEMPEL.antalPersoner} personer bliver det ${formatPortion(PORTIONER_EKS.find((r) => r.id === "ris")!.totalMin, "dl")}.` },
        { question: "Hvorfor står mængderne som et interval?", answer: "Appetitten, antallet af retter og hvor meget tilbehør der er ved siden af flytter tallet. Er retten en hovedret med lidt tilbehør, så gå efter den høje ende; er den et tilbehør, så brug den lave." },
        { question: "Hvor meget skal jeg regne pr. barn?", answer: "Børn spiser typisk omkring halvt så meget som en voksen. Skal du både have voksne og børn med, kan du regne hvert barn som en halv person, når du lægger antallet sammen." },
        { question: "Er mængderne vejledende?", answer: "Ja. Tallene er de anbefalede mængder pr. voksen fra kildens tabel og kan variere med retten og gæsternes appetit. Brug dem som et udgangspunkt og justér efter behov." },
      ],
    },
    "kalorier-i-opskrift": {
      slug: "kalorier-i-opskrift",
      title: "Kalorier i opskrift – beregn kcal pr. portion",
      description:
        "Læg opskriftens ingredienser og gram i beregneren, skriv antallet af portioner, og se kalorier og makroer for hele retten.",
      metaTitle: OPSKRIFT_META_TITEL,
      metaDescription: OPSKRIFT_META_BESKRIVELSE,
      keywords: ["kalorier i opskrift", "beregn kalorier i mad", "kalorier pr portion", "kcal pr portion", "hvor mange kalorier i en portion", "beregn kalorier i opskrift", "makroer i opskrift", "kalorier i en ret"],
      ogTitle: OPSKRIFT_META_TITEL,
      ogDescription:
        "Læg ingredienser og gram i beregneren, og se kcal og makroer pr. portion for hele retten.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Kalorieberegner til opskrifter",
      schemaDescription:
        "Beregn kalorier, protein, fedt og kulhydrat i en opskrift ved at lægge ingrediensernes gram sammen og dividere med antallet af portioner.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvordan beregner jeg kalorier i en opskrift?", answer: `Vej hver ingrediens i gram og læg mængderne i beregneren. Kalorierne lægges bare sammen, og summen divideres med antallet af portioner: ${OPSKRIFT_CARBONARA.navn.toLowerCase()} til ${OPSKRIFT_CARBONARA.portioner} giver ${opskriftTal(OPSKRIFT_CARBONARA.total.kcal)} kcal i alt og derfor ${opskriftTal(OPSKRIFT_CARBONARA.prPortion.kcal)} kcal pr. portion.` },
        { question: `Hvor mange kalorier er der i en portion ${OPSKRIFT_CARBONARA.navn.toLowerCase()}?`, answer: `Én portion af de ${OPSKRIFT_CARBONARA.portioner} giver ${opskriftTal(OPSKRIFT_CARBONARA.prPortion.kcal)} kcal, fordelt på ${opskriftTal(OPSKRIFT_CARBONARA.prPortion.protein)} g protein, ${opskriftTal(OPSKRIFT_CARBONARA.prPortion.fedt)} g fedt og ${opskriftTal(OPSKRIFT_CARBONARA.prPortion.kulhydrat)} g kulhydrat.` },
        { question: `Er der mange kalorier i ${OPSKRIFT_GROED.navn.toLowerCase()}?`, answer: `${OPSKRIFT_GROED.navn} til ${OPSKRIFT_GROED.portioner} giver ${opskriftTal(OPSKRIFT_GROED.prPortion.kcal)} kcal pr. portion — en let morgenmad, fordi grøden næsten er bygget af havregryn og mælk. Tallene regnes ud fra de samme rækker som kalkulatoren bruger.` },
        { question: "Skal jeg veje pastaen tør eller kogt?", answer: "Vej den tør, hvis rækken hedder «tørret» — og kogt, hvis den hedder «kogt». Kogt pasta har optaget vand og vejer derfor mere uden at have flere kalorier, så den kaloritætte er lavere pr. 100 g. Rækkens navn er det, der afgør hvilken vægt du skal bruge." },
        { question: "Er kaloritallet i en opskrift præcist?", answer: "Det er vejledende. Madvarernes tal er gennemsnit fra kilden, og makroernes andel af energien er regnet med de faste 4-4-9 kcal pr. gram, mens kildens eget kalorital er målt med næringsstof-specifikke faktorer. Til at følge en kurve eller holde vægten er det nok — til et laboratorium er det det ikke." },
        { question: "Kan jeg beregne kalorier i en kage eller en suppe?", answer: "Ja, metoden er den samme: alle ingredienser lægges sammen, og resultatet divideres med antallet af stykker eller skåle. En hel kage spist i løbet af dagen er teknisk set én portion — her hjælper beregneren dig ikke med kalorierne, men den kan godt vise dem." },
      ],
    },
    "tv-storrelse": {
      slug: "tv-storrelse",
      title: "TV-størrelse – hvor mange cm er et 55-tommers tv?",
      description: "Omregn tv'ets diagonale tommer til bredde og højde i centimeter. Se målene for 32 til 85 tommer og den anbefalede seerafstand.",
      metaTitle: "TV-størrelse i cm – hvor stort er et 55-tommers tv?",
      metaDescription: "Regn et tv's tommer om til centimeter. Se bredde og højde fra 32 til 85 tommer, og hvor langt væk du bør sidde fra skærmen.",
      keywords: ["tv størrelse", "hvor mange cm er 55 tommer", "tv størrelse i cm", "tommer til cm", "hvor stor er et 55 tommer tv", "seerafstand tv", "tv størrelse afstand"],
      ogTitle: "TV-størrelse i cm – regn tommer om til bredde og højde",
      ogDescription: "Skriv skærmens diagonal i tommer og se bredde, højde og anbefalet seerafstand med det samme.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "TV-størrelse beregner",
      schemaDescription: "Omregn et tv's diagonale tommer til bredde og højde i centimeter og se den anbefalede seerafstand.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvor mange cm er et 55-tommers tv?", answer: `Et 55-tommers tv i 16:9 har en diagonal på ${tvTal(TV_55.diagonalCm)} cm, er ${tvTal(TV_55.breddeCm)} cm bredt og ${tvTal(TV_55.hoejdeCm)} cm højt. Det er bredden og højden — ikke diagonalen — der afgør, om skærmen passer på væggen eller i møblet.` },
        { question: "Hvor langt væk skal man sidde fra et tv?", answer: `Der er ikke ét facit, men branchen anbefaler en vandret synsvinkel på ${SEERAFSTAND_NAER_GRAD}–${SEERAFSTAND_FJERN_GRAD} grader. For et 55-tommers tv betyder det en seerafstand på cirka ${tvTal(TV_55_AFSTAND.naerCm / 100)} til ${tvTal(TV_55_AFSTAND.fjernCm / 100)} meter. Sidder du tættere på, fylder skærmen mere af synsfeltet, hvilket kan føles mere biografagtigt, men også blive trættende i længden.` },
        { question: "Er et tv's tommer bredden eller diagonalen?", answer: "Tommerne angiver altid diagonalen — den længste afstand fra hjørne til hjørne. Et 55-tommers tv er derfor ikke 55 tommer bredt, men omkring 48 tommer (121,8 cm) bredt i 16:9. Bredden er typisk omkring 87 % af diagonalen." },
        { question: "Hvor bredt er et 65-tommers tv?", answer: `Et 65-tommers tv i 16:9 er ${tvTal(TV_65.breddeCm)} cm bredt og ${tvTal(TV_65.hoejdeCm)} cm højt, altså en diagonal på ${tvTal(TV_65.diagonalCm)} cm. Den anbefalede seerafstand er cirka ${tvTal(beregnSeerafstand(TV_65.breddeCm).naerCm / 100)} til ${tvTal(beregnSeerafstand(TV_65.breddeCm).fjernCm / 100)} meter.` },
        { question: "Hvad er forskellen på 16:9 og 21:9?", answer: "16:9 er det almindelige tv-format, hvor billedet er 16 enheder bredt for hver 9 højt. 21:9 er et ultrawide-format, der er bredere og lavere for samme diagonal — det giver en bredere billedflade uden sort bjælke under film, men passer sjældnere i et almindeligt tv-møbel." },
      ],
    },
    "laanekapacitet": {
      slug: "laanekapacitet",
      title: "Lånekapacitet – hvor meget kan du låne til bolig?",
      description:
        "Beregn hvor meget du kan låne til bolig ud fra indkomst, udbetaling og gæld. Se hvilken pris du kan købe for, og hvordan købet deles i realkredit, banklån og udbetaling.",
      metaTitle: "Lånekapacitet – hvor meget kan du låne til bolig?",
      metaDescription: `Beregn hvor meget du kan låne til bolig. Indtast indkomst, udbetaling og gæld og se, hvad du kan købe for med realkredit, banklån og udbetaling.`,
      keywords: [
        "lånekapacitet",
        "hvor meget kan jeg låne",
        "hvor meget kan jeg låne til hus",
        "hvor meget kan jeg købe bolig for",
        "låneevne",
        "gældsfaktor",
        "beregn lån til bolig",
      ],
      ogTitle: "Lånekapacitet – hvor meget kan du låne til bolig?",
      ogDescription:
        "Indtast indkomst, udbetaling og gæld og se, hvor meget du kan låne og købe bolig for.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Lånekapacitet",
      schemaDescription:
        "Beregn hvor meget du kan låne til bolig ud fra husstandsindkomst, udbetaling og eksisterende gæld.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        {
          question: "Hvor meget kan jeg låne til en bolig?",
          answer: `Det er den laveste af to grænser, der bestemmer: gældsfaktoren og udbetalingen. Med gældsfaktor ${GAELDSFAKTOR_STANDARD} må husstandens samlede gæld være ${GAELDSFAKTOR_STANDARD} gange årsindkomsten før skat, og udbetalingen skal som udgangspunkt være mindst ${UDBETALING_MIN_PCT} % af købesummen. Skriv dine tal ind i beregneren, så ser du både beløbet og hvilken grænse der binder.`,
        },
        {
          question: "Hvad er en gældsfaktor?",
          answer: `Gældsfaktoren er husstandens samlede gæld divideret med den årlige bruttoindkomst. Finanstilsynet anser som udgangspunkt en gældsfaktor over ${GAELDSFAKTOR_STANDARD} for høj — ikke som et loft, men som et punkt, hvor banken skal kunne begrunde lånet bedre. Derfor kan du vælge mellem 3,5, ${GAELDSFAKTOR_STANDARD} og 5 i beregneren.`,
        },
        {
          question: "Hvor stor en udbetaling skal jeg have?",
          answer: `Finanstilsynets vejledning bruger ${UDBETALING_MIN_PCT} % af købesummen som udgangspunkt for en passende udbetaling, og pengene skal som udgangspunkt være dine egne. På en bolig til ${LAANEKAPACITET_FAQ.maksBoligpris.toLocaleString("da-DK", { maximumFractionDigits: 0 })} kr. svarer det til ${LAANEKAPACITET_FAQ.kraevUdbetaling.toLocaleString("da-DK", { maximumFractionDigits: 0 })} kr.`,
        },
        {
          question: "Hvordan er boligkøbet finansieret?",
          answer: `Et boligkøb deles typisk i tre: realkredit kan dække op til ${REALKREDIT_MAKS_PCT} % af boligens værdi, de næste 15 % er et dyrere banklån, og de sidste ${UDBETALING_MIN_PCT} % er din egen udbetaling. På en bolig til ${LAANEKAPACITET_FAQ.maksBoligpris.toLocaleString("da-DK", { maximumFractionDigits: 0 })} kr. er det ca. ${LAANEKAPACITET_FAQ.realkreditDel.toLocaleString("da-DK", { maximumFractionDigits: 0 })} kr. i realkredit og ${LAANEKAPACITET_FAQ.banklaanDel.toLocaleString("da-DK", { maximumFractionDigits: 0 })} kr. i banklån.`,
        },
        {
          question: "Hvorfor sænker min gæld, hvor meget jeg kan låne?",
          answer:
            "Al anden gæld indgår i gældsfaktoren — billån, studielån, forbrugslån og hele kassekreditten, også selv om du ikke har brugt den. Derfor flytter det ofte mere at betale gæld ud end at få en tilsvarende lønstigning. Skriv din gæld i feltet «Anden gæld» for at se effekten.",
        },
      ],
    },
    "byggepris": {
      slug: "byggepris",
      title: "Byggepris – hvad koster det at bygge et hus?",
      description:
        "Beregn hvad det koster at bygge et nyt hus. Indtast boligareal og vælg standard, og se kvadratmeterpris og samlet byggepris eksklusiv grund.",
      metaTitle: `Byggepris: 150 m² typehus koster ${krHelt(beregnByggepris(150, "typehus").byggeprisMin)}-${krHelt(beregnByggepris(150, "typehus").byggeprisMax)} kr.`,
      metaDescription: `Beregn byggeprisen for et nyt hus. 150 m² typehus koster ${krHelt(beregnByggepris(150, "typehus").byggeprisMin)}-${krHelt(beregnByggepris(150, "typehus").byggeprisMax)} kr. ekskl. grund — indtast dit areal og standard.`,
      keywords: [
        "byggepris",
        "hvad koster det at bygge et hus",
        "byggepris beregner",
        "kvadratmeterpris nybyggeri",
        "bygge hus pris",
        "nybyg pris",
        "typehus pris",
      ],
      ogTitle: `Byggepris: 150 m² typehus koster ${krHelt(beregnByggepris(150, "typehus").byggeprisMin)}-${krHelt(beregnByggepris(150, "typehus").byggeprisMax)} kr.`,
      ogDescription: `Beregn hvad det koster at bygge et hus. Indtast boligareal og standard og se pris pr. m² og samlet byggepris.`,
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Byggeprisberegner",
      schemaDescription:
        "Beregn hvad det koster at bygge et nyt hus ud fra boligareal og standard.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        {
          question: "Hvor meget koster det at bygge et hus?",
          answer: `Det afhænger af størrelse og standard. Et typehus koster ${krHelt(BYGGEPRIS_NIVEAUER.typehus.min)}-${krHelt(BYGGEPRIS_NIVEAUER.typehus.max)} kr./m² inkl. moms, en totalentreprise ${krHelt(BYGGEPRIS_NIVEAUER.totalentreprise.min)}-${krHelt(BYGGEPRIS_NIVEAUER.totalentreprise.max)} kr./m² og et arkitekttegnet hus ${krHelt(BYGGEPRIS_NIVEAUER.arkitekttegnet.min)}-${krHelt(BYGGEPRIS_NIVEAUER.arkitekttegnet.max)} kr./m². Priserne dækker selve huset — ikke grund, byggemodning eller tilslutning.`,
        },
        {
          question: "Hvad er kvadratmeterprisen på et nyt hus?",
          answer: `Et typehus koster ${krHelt(BYGGEPRIS_NIVEAUER.typehus.min)}-${krHelt(BYGGEPRIS_NIVEAUER.typehus.max)} kr./m² inkl. moms. Jo større huset er, jo lavere bliver prisen pr. m², fordi køkken, bad og teknik fylder relativt mindre.`,
        },
        {
          question: "Hvad er forskellen på typehus og arkitekttegnet?",
          answer: `Et typehus bygges efter et standardkoncept med kendte materialer og processer og er det billigste at bygge. Et arkitekttegnet hus har unikt design, højere kompleksitet og dyrere materialer og koster typisk 20.000-30.000 kr./m² eller mere. En totalentreprise ligger imellem.`,
        },
        {
          question: "Hvad er ikke med i byggeprisen?",
          answer: `Byggeprisen dækker kun selve huset. Der skal lægges grund, byggemodning, tilslutningsafgifter, fundament og ofte arkitekthonorar til. Byggemodning og tilslutninger ligger typisk på 200.000-600.000 kr., og grundprisen varierer fra nogle hundrede tusinde kroner i landdistrikterne til flere millioner i og omkring de store byer.`,
        },
      ],
    },
    "elbil-lading": {
      slug: "elbil-lading",
      title: "Elbil-lading – hvad koster det at lade en elbil?",
      description: `Beregn hvad det koster at lade din elbil fra et ladningsniveau til et andet. Se prisen for opladningen, prisen pr. 100 km og den månedlige ladeomkostning.`,
      metaTitle: `Elbil-lading: ${krHelt(elbilLadingEksempel.kwhTilOpladning)} kWh koster ${krHelt(elbilLadingEksempel.prisForOpladning)} kr.`,
      metaDescription: `Beregn ladeomkostningen for en elbil. ${krHelt(elbilLadingEksempel.kwhTilOpladning)} kWh til ${krHelt(elbilLadingEksempel.prisForOpladning)} kr. ved ${krTal(elbilLadingStandarder.da.elpris)} kr/kWh — og se prisen pr. 100 km og pr. måned.`,
      keywords: ["elbil lading", "hvad koster det at lade en elbil", "elbil ladeomkostning", "ladekostnad elbil", "elbil opladning pris", "kwh pris elbil"],
      ogTitle: `Elbil-lading: ${krHelt(elbilLadingEksempel.kwhTilOpladning)} kWh koster ${krHelt(elbilLadingEksempel.prisForOpladning)} kr.`,
      ogDescription: `Beregn hvad det koster at lade din elbil. Se prisen for opladningen, pr. 100 km og pr. måned.`,
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Elbil-lading beregner",
      schemaDescription: "Beregn hvad det koster at lade en elbil: pris for opladningen, pr. 100 km og pr. måned.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvad koster det at lade en elbil?", answer: `Det afhænger af batteriets størrelse, ladningsniveauerne og elprisen. Et batteri på ${krHelt(elbilLadingStandarder.da.batteriKwh)} kWh, der skal fyldes fra ${krHelt(elbilLadingStandarder.da.ladningNuPct)} til ${krHelt(elbilLadingStandarder.da.ladningTilPct)} procent, skal have ${krTal(elbilLadingEksempel.kwhTilOpladning)} kWh. Til ${krTal(elbilLadingStandarder.da.elpris)} kr/kWh koster det ${krTal(elbilLadingEksempel.prisForOpladning)} kr.` },
        { question: "Hvad koster det at køre 100 km i en elbil?", answer: `Med et forbrug på ${krTal(elbilLadingStandarder.da.forbrugKwh100km)} kWh/100 km og en elpris på ${krTal(elbilLadingStandarder.da.elpris)} kr/kWh koster kørselen ${krTal(elbilLadingEksempel.prisPr100km)} kr. pr. 100 km — altså ${krTal(elbilLadingEksempel.prisPrKm)} kr. pr. km.` },
        { question: "Hvad koster det at lade en elbil pr. måned?", answer: `Kører du ${krHelt(elbilLadingStandarder.da.kmPrMaaned)} km pr. måned ved ${krTal(elbilLadingStandarder.da.forbrugKwh100km)} kWh/100 km, bruger det ${krHelt(elbilLadingEksempel.kwhPrMaaned)} kWh og koster det ${krTal(elbilLadingEksempel.maanedligPris)} kr. pr. måned at lade bilen hjemme.` },
        { question: "Er regningen præcis?", answer: "Beregningen viser energien bilen bruger. En hjemmeoplader er typisk omkring 85-90 % effektiv, så den reelle regning fra stikkontakten kan være lidt højere end beregnet. Elprisen kan også svinge gennem dagen, så en nat- eller spotprisaftale kan halvere regningen." },
        { question: "Hvad koster en hurtigladning?", answer: `Offentlig hurtigladning koster typisk mere end hjemmeladning — ofte 4-6 kr/kWh mod din elpris på ${krTal(elbilLadingStandarder.da.elpris)} kr/kWh. Skriv den pris du betaler i elpris-feltet for at se forskellen.` },
      ],
    },
    "beton": {
      slug: "beton",
      title: "Betonberegner – hvor meget beton skal du bruge?",
      description:
        "Beregn hvor meget beton du skal bruge til plade, gulv, terrasse, randfundament og punktfundamenter. Få mængden i m³, liter og poser støbemix.",
      metaTitle: BETON_META_TITEL,
      metaDescription: BETON_META_BESKRIVELSE,
      keywords: ["betonberegner", "hvor meget beton skal jeg bruge", "beregn beton", "hvor mange poser støbemix", "beton til gulv", "beton til fundament", "støbemix beregner", "hvor meget støbemix pr m3", "beton til terrasse"],
      ogTitle: "Betonberegner – beregn m³, liter og antal poser",
      ogDescription: "Skriv elementets mål, og se mængden beton i m³, liter og poser støbemix à 20 kg.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Betonberegner",
      schemaDescription: "Beregn mængden beton til plade, randfundament og søjler i m³, liter, poser støbemix og ton ud fra elementernes mål.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvor meget beton skal jeg bruge til en terrasse?", answer: `Regn pladens volumen ud som længde gange bredde gange tykkelse. En terrasseplade på 4 × 4 m i 10 cm er ${beton2(1.6)} m³ uden spild og ${beton2(BETON_TERRASSE.volumenM3)} m³ med 10 % spild — altså ${beton0(BETON_TERRASSE.poser20kg)} poser à 20 kg. Er pladen fladere end 5 cm, kræver den armeringsnet, så den ikke revner.` },
        { question: "Hvor mange poser støbemix svarer til 1 m³ beton?", answer: `En 20 kg-pose færdigblandet støbemix giver ca. 10 liter færdigblandet beton, så 1 m³ svarer til 100 poser. Regner beregneren mere end 1 m³ ud, er det typisk billigere at lade betonen komme med en bil.` },
        { question: "Hvor meget vejer 1 m³ beton?", answer: `Hærdet beton vejer ca. ${beton1(BETON_TOM_MIN_PR_M3)}–${beton1(BETON_TOM_MAKS_PR_M3)} ton pr. m³. Se vægten som et rettesnor til transport og bæreevne — den præcise vægt afhænger af betonens tæthed.` },
        { question: "Hvor meget beton skal der være over gulvvarmeslanger?", answer: "Leverandørerne angiver minimum 3 cm beton over gulvvarmeslangerne, og at laget som hovedregel skal ligge mellem 3 og 9 cm. Laget skal dække slangerne, armeringsnettet og laget under, så pladen sjældent bliver tyndere end 7–8 cm." },
        { question: "Hvor meget beton skal der til et randfundament?", answer: `Et randfundament regnes med grundens omkreds: 2 × (længde + bredde). For en 8 × 6 m grund med et 20 cm bredt og 50 cm dybt fundament giver det ${beton2(BETON_FUNDAMENT.volumenM3Uden)} m³ uden spild og ${beton2(BETON_FUNDAMENT.volumenM3)} m³ med spild — ${beton0(BETON_FUNDAMENT.poser20kg)} poser à 20 kg.` },
        { question: "Er mængden præcis?", answer: "Mængden er et skøn. Formen er sjældent helt rektangulær, spildet afhænger af arbejdet, og vægten afhænger af betonens tæthed. Til bærende konstruktioner skal betonmængden altid beregnes af en ingeniør." },
      ],
    },
    "isolation": {
      slug: "isolation",
      title: "Isolationsberegner – hvor tyk skal isoleringen være?",
      description:
        "Beregn hvor tyk isoleringen skal være på loft, ydervæg og gulv mod jord. Skriv areal og materiale, og få cm tykkelse, R-værdi, U-værdi og m³ materiale.",
      metaTitle: ISOLERING_META_TITEL,
      metaDescription: ISOLERING_META_BESKRIVELSE,
      keywords: ["isolationsberegner", "hvor tyk isolering skal jeg bruge", "hvor meget isolering i loft", "isolering beregner", "u værdi beregner", "tykkelse isolering loft", "efterisolering loft", "stenuld glasuld lambda"],
      ogTitle: "Isolationsberegner – cm tykkelse pr. materiale",
      ogDescription: "Skriv hvilken bygningsdel og hvilket materiale, og se hvor mange cm det skal være for at nå bygningsreglementets U-værdi.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Isolationsberegner",
      schemaDescription: "Beregn nødvendig isoleringstykkelse i cm pr. materiale ud fra ønsket U-værdi, λ-værdi og bygningsreglementets krav til loft, ydervæg og gulv.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hvor tyk skal isoleringen være på loftet?", answer: `Til bygningsreglementets krav på ${iso2(BYGNINGSDELER[0].brKrav)} W/m²K skal isoleringen på et loft have en modstand på 1/0,20 − 0,14 = ${iso2(ISOLERING_LOFT_STENULD.rIsolering)} m²K/W. Det svarer til ${iso1(ISOLERING_LOFT_STENULD.tykkelseCm)} cm stenuld (λ ${iso3(0.037)}), ${iso1(ISOLERING_LOFT_GLASULD)} cm glasuld eller ${iso1(ISOLERING_LOFT_PIR)} cm PIR. Luften i tagloftet tager nemlig en del af arbejdet.` },
        { question: "Hvor meget isolering skal der være i en ydervæg?", answer: `Et loft og en ydervæg skal isoleres, fordi de afgiver mest varme til det udendørs. Ydervæggen skal kunne ${iso2(BYGNINGSDELER[1].brKrav)} W/m²K, og det giver ${iso1(ISOLERING_VAEG_STENULD)} cm stenuld. Ved ombygning og efterisolering er kravet skarpere — ${iso2(BR18_OMBYGNING.vaeg)} W/m²K.` },
        { question: "Hvornår skal jeg bruge en lavere U-værdi end bygningsreglementet kræver?", answer: `Når du ombygger eller efterisolerer: så gælder § 279, og kravet er ${iso2(BR18_OMBYGNING.loft)} W/m²K på loftet mod ${iso2(BYGNINGSDELER[0].brKrav)} til nybyggeri. Vil du have en lavere varmeregning, kan du gå under begge — ${iso1(ISOLERING_OMBYG)} er tykkelsen i ${iso2(BR18_OMBYGNING.loft)} W/m²K i stenuld.` },
        { question: "Hvad betyder lambda og U-værdi?", answer: `Lambda (λ) er materialets varmeledningsevne i W/(m·K) — jo lavere, jo bedre isolerer det pr. cm. U-værdien er hele bygningsdel: U = 1 / (Rsi + d/λ + Rse), hvor luftlagene giver Rsi ${iso2(0.1)}–${iso2(0.17)} og Rse ${iso2(0.04)} m²K/W alt efter hvilken vej varmen går.` },
        { question: "Er en tynd PIR-plade lige så god som tyk stenuld?", answer: `På modstandens regning ja: ${iso1(ISOLERING_LOFT_PIR)} cm PIR (λ ${iso3(0.024)}) giver nogenlunde det samme som ${iso1(ISOLERING_LOFT_STENULD.tykkelseCm)} cm stenuld på et loft. PIR er knapt halvt så tykt, men dyrere pr. m², og det skal have en fordampningsspærre og rigtig montering for at holde på lang sigt.` },
        { question: "Hvor meget materiale skal jeg købe til 100 m² loft?", answer: `Til ${iso2(BYGNINGSDELER[0].brKrav)} W/m²K skal du bruge ${iso1(ISOLERING_LOFT_STENULD.tykkelseCm)} cm stenuld, dvs. ${iso2(ISOLERING_LOFT_STENULD.volumenM3)} m³ på ${iso0(ISOLERING_LOFT_STENULD.arealM2)} m². Varmetabet bliver ${iso1(ISOLERING_LOFT_STENULD.varmetabPrGrad)} W pr. grads temperaturforskel mellem inde og ude.` },
        { question: "Kommer tallet til at passe på mit hus?", answer: "Beregneren regner et enkelt isoleringslag i en plan konstruktion. Bjælker, gips, beklædning og varmebroer tæller også med i den rigtige U-værdi, og fastholdt fugt i mineraluld sænker effekten. Regnestykket er vejledende — brug det til at vurdere, om et tilbud er rimeligt, ikke som dokumentation for myndighederne." },
        { question: "Hvor kommer lambda- og kravstallene fra?", answer: `λ-intervallerne er gennemgåede materialeoversigter fra bygdinbolig.dk og bygzone.dk, og kravstallene er BR18 § 257 bilag 2 tabel 1 (loft og tag ${iso2(0.2)}, ydervægge ${iso2(0.3)}, terrændæk og kældergulve ${iso2(0.2)} W/m²K) og § 279 ved ombygning. Enkeltprodukters deklarerede λ står på databladet.` },
      ],
    },
    "boernebidrag": {
      slug: "boernebidrag",
      title: `Børnebidrag ${aar}: beregn hvad du skal betale`,
      description: `Beregn børnebidraget for ${aar} ud fra antal børn og din årlige indkomst. Normalbidraget er ${BOERNEBIDRAG_NORMAL_TEKST}, og et forhøjet bidrag lægger op til 300 % af grundbeløbet oveni.`,
      metaTitle: `Børnebidrag ${aar} – normalbidrag ${boernebidragKr(BOERNEBIDRAG_VIST.normalbidragMaaned)} kr. pr. måned`,
      metaDescription: `Beregn dit børnebidrag for ${aar}. Normalbidraget er ${boernebidragKr(BOERNEBIDRAG_VIST.normalbidragMaaned)} kr. pr. måned pr. barn, og et forhøjet bidrag lægger op til 300 % af grundbeløbet oveni.`,
      keywords: ["børnebidrag", `børnebidrag ${aar}`, "beregn børnebidrag", "børnebidrag beregner", `normalbidrag ${aar}`, "forhøjet børnebidrag", "børnebidrag indkomstgrænser", "fradrag børnebidrag"],
      ogTitle: `Børnebidrag ${aar} – normalbidrag ${boernebidragKr(BOERNEBIDRAG_VIST.normalbidragMaaned)} kr. pr. måned`,
      ogDescription: `Beregn børnebidraget for ${aar} ud fra antal børn og indkomst. Normalbidraget er ${BOERNEBIDRAG_NORMAL_TEKST}, og et forhøjet bidrag regnes af grundbeløbet.`,
      category: "Familie",
      breadcrumbCategory: "Familie",
      breadcrumbCategoryHref: "/kategori/familie",
      schemaName: "Børnebidragsberegner",
      schemaDescription: `Beregn børnebidrag for ${aar} ud fra antal børn og den bidragsbetalendes årlige indkomst, med normalbidrag, forhøjet bidrag og skattefradrag.`,
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: `Hvad er normalbidraget for et barn i ${aar}?`, answer: `Normalbidraget for ${aar} er ${BOERNEBIDRAG_NORMAL_TEKST}. Det er det beløb, der gælder, når indkomsten ikke udløser et forhøjet bidrag.` },
        { question: `Hvor meget skal jeg betale med ${boernebidragKr(BOERNEBIDRAG_FAKTA.aarligIndomst)} kr. i indkomst?`, answer: `Det er Familieretshusets eget regneeksempel: én bidragsbetaler med ${boernebidragKr(BOERNEBIDRAG_FAKTA.aarligIndomst)} kr. i årlig indkomst og ét barn rammer 100 %-niveauet, og bidraget bliver ${boernebidragKr(BOERNEBIDRAG_FAKTA.bidragPrBarnMaaned)} kr. pr. måned pr. barn — altså ${boernebidragKr(BOERNEBIDRAG_FAKTA.bidragSamletMaaned)} kr. pr. måned for ét barn.` },
        { question: "Hvordan regnes et forhøjet børnebidrag ud?", answer: `Et forhøjet bidrag er altid normalbidraget plus en procentsats af grundbeløbet — ikke af hele normalbidraget. Ved 100 % er regnestykket ${BOERNEBIDRAG_HUNDREDE_TEKST}. Regnede man af hele normalbidraget i stedet, ville beløbet blive for højt.` },
        { question: "Hvilke indkomstgrænser udløser et forhøjet bidrag?", answer: `For ét barn udløser en årlig indkomst fra ${formaterGrae(INDKOMSTNIVEUER_VIST[100][0])} et tillæg på 100 %, fra ${formaterGrae(INDKOMSTNIVEUER_VIST[200][0])} på 200 % og fra ${formaterGrae(INDKOMSTNIVEUER_VIST[300][0])} på 300 %${FL_BOERNEBIDRAG}. Grænserne stiger med antallet af børn, og beløbene er vejledende.` },
        { question: "Hvor meget kan jeg trække fra i skat?", answer: `Betaler du normalbidraget, kan du trække grundbeløbet fra: ${boernebidragKr(BOERNEBIDRAG_VIST.grundbeloebMaaned)} kr. pr. måned pr. barn. Er bidraget aftalt i stedet, er fradraget beløbet minus tillægget på ${boernebidragKr(BOERNEBIDRAG_VIST.tillaegMaaned)} kr. Ved ca. ${FRADRAGSVAERDI_PCT} % fradragsværdi svarer det til omkring ${BOERNEBIDRAG_BESPARELSE_TEKST} kr. pr. måned.` },
        { question: "Er det beløb, beregneren viser, det endelige?", answer: "Nej. Tallene er vejledende: det er Familieretshuset eller en aftale mellem forældrene, der fastsætter det endelige bidrag, og samvær, hjemmetilskud og andre forhold kan ændre det. Brug beregneren til at forstå størrelsen, ikke som en afgørelse." },
      ],
    },
    ...jobYdelserSiderFor(aar),
};
  return daPages;
}

// ─── NORWEGIAN (no) PAGE DATA ──────────────────────────────────────────────

const noPages: Record<string, PageData> = {
    "bmi": {
      slug: "bmi",
      title: "BMI-kalkulator for voksne",
      description: "Beregn Body Mass Index (BMI) som voksen og se hvordan vekt og høyde forholder seg til hverandre. BMI-formelen bruker bare vekt og høyde.",
      metaTitle: "BMI-kalkulator for voksne - Beregn din BMI",
      metaDescription: "Beregn BMI på 5 sekunder. Eksempel: 75 kg / 1,75² = BMI 24,5 (normal). BMI-formelen justeres ikke for alder og er beregnet for voksne.",
      keywords: ["bmi kalkulator", "bmi voksne", "bmi", "body mass index", "beregn bmi", "vektintervall", "vektkalkulator", "helse kalkulator", "overvekt"],
      ogTitle: "BMI-kalkulator for voksne - Beregn din Body Mass Index",
      ogDescription: "Gratis BMI-kalkulator for voksne. Se hvordan vekten passer til høyden og finn BMI-intervallet.",
      category: "Helse",
      breadcrumbCategory: "Helse",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "BMI-kalkulator for voksne",
      schemaDescription: "Gratis BMI-kalkulator for voksne. Beregn Body Mass Index ut fra vekt og høyde.",
      schemaCategory: "HealthApplication",
      faqItems: [
      { question: "Hva er normal BMI for voksne?", answer: "For voksne ligger BMI normalt mellom 18,5 og 24,9. Under 18,5 regnes som undervekt, 25-29,9 som overvekt, og over 30 som fedme." },
      { question: "Er BMI pålitelig for alle?", answer: "BMI er et godt screeningverktøy, men har begrensninger. Svært muskuløse personer kan ha høy BMI uten å være overvektige." },
      { question: "Hvordan beregnes BMI?", answer: "BMI = vekt (kg) / høyde² (m). En person på 75 kg og 175 cm har BMI = 75 / 1,75² = 24,5. Formelen justeres ikke for alder." },
      { question: "Hva er mitt vektintervall for voksne?", answer: "Vektintervallet for voksne med BMI 18,5-24,9 ved høyde 175 cm er ca. 57-76 kg." },
      { question: "Gjelder BMI for barn?", answer: "Denne kalkulatoren er kun for voksne (18+). Den beregner rå BMI, men ikke barns percentil. For barn må du bruke alders- og kjønnsspesifikke percentiltabeller." },
      { question: "Hva kan jeg gjøre for å forbedre BMI-en min?", answer: "Ved overvekt: mer bevegelse og sunnere kosthold. Ved undervekt: hyppige, næringsrike måltider og styrketrening." },
      ],
    },
    "kalorier": {
      slug: "kalorier",
      title: "Kalorikalkulator",
      description: kalorierOverskrifter("no").description,
      metaTitle: kalorierOverskrifter("no").metaTitle,
      metaDescription: kalorierOverskrifter("no").metaDescription,
      keywords: ["kalorikalkulator", "daglig kaloriforbruk", "TDEE kalkulator", "BMR kalkulator", "vekttap kalorier", "makroer kalkulator", "proteinkalkulator"],
      ogTitle: kalorierOverskrifter("no").ogTitle,
      ogDescription: "BMR og TDEE basert på alder, kjønn, vekt, høyde og aktivitet – med makrofordeling.",
      category: "Helse",
      breadcrumbCategory: "Helse",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kalorikalkulator",
      schemaDescription: "Beregn BMR, TDEE og makrofordeling ut fra alder, kjønn, vekt, høyde og aktivitetsnivå.",
      schemaCategory: "HealthApplication",
      faqItems: kalorierFaqItems("no"),
    },
    "vaegttab": {
      slug: "vaegttab",
      title: "Vekttap Kalkulator",
      description: vaegttabNo.description,
      metaTitle: vaegttabNo.metaTitle,
      metaDescription: vaegttabNo.metaDescription,
      keywords: ["vekttap kalkulator", "kaloriunderskudd", "gå ned i vekt", "kalorier vekttap", "sunt vekttap", "kg per uke"],
      ogTitle: vaegttabNo.metaTitle,
      ogDescription: vaegttabNo.metaDescription,
      category: "Helse",
      breadcrumbCategory: "Helse",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Vekttap Kalkulator",
      schemaDescription: vaegttabNo.schemaDescription,
      schemaCategory: "HealthApplication",
      faqItems: vaegttabFaqItems("no"),
    },
    "procent": {
      slug: "procent",
      title: "Prosentkalkulator",
      description: "Beregn prosent av et tall, finn prosentvis økning eller nedgang, eller regn baklengs.",
      metaTitle: "Prosentkalkulator - Beregn prosent enkelt og gratis",
      metaDescription: `Beregn prosent raskt. Eksempel: ${PROCENT_NO.sats} % av ${PROCENT_NO.belob} kr = ${PROCENT_NO.svar} kr. Finn prosent av et tall, beregn økning/nedgang. Gratis prosentkalkulator.`,
      keywords: ["prosentkalkulator", "beregn prosent", "prosent av", "prosentvis økning", "prosentvis endring", "prosentregning"],
      ogTitle: "Prosentkalkulator - Beregn prosent enkelt",
      ogDescription: "Beregn prosent av et tall, finn økning/nedgang. Gratis prosentkalkulator.",
      category: "Matematikk",
      breadcrumbCategory: "Matematikk",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Prosentkalkulator",
      schemaDescription: "Gratis prosentkalkulator. Beregn prosent av et tall.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvordan beregner jeg prosent av et tall?", answer: "Gang tallet med X og del med 100. Eksempel: 25 % av 200 = 50." },
      { question: "Hvordan beregner jeg prosentvis økning?", answer: "((Ny - Gammel) / Gammel) × 100. Fra 100 til 125 = 25 % økning." },
      { question: "Hva er prosentpoeng vs prosent?", answer: "Prosentpoeng er absolutt endring, prosent er relativ. Renten fra 2 % til 3 % = 1 prosentpoeng men 50 % økning." },
      { question: "Hvordan legger jeg prosent til?", answer: "Gang med (1 + prosent/100). Legg 20 % til 150: 150 × 1,20 = 180." },
      ],
    },
"kvadratmeter": {
      slug: "kvadratmeter",
      title: "Kvadratmeterkalkylator",
      description: `Et rom på ${kvadratmeterEksempelAreal("no")}. Arealet er lengde × bredde, så ${kvadratmeterEksempelProdukt("no")}. Skriv pris per m², så kalkulatoren regner prisen på gulvet, flisene eller malingen.`,
      metaTitle: `Kvadratmeterkalkylator: ${kvadratmeterEksempelLignelse("no")}`,
      metaDescription: `Et rom på ${kvadratmeterEksempelAreal("no")}. Areal = lengde × bredde. Beregn rektangel, sirkel, trekant og trapes, og sett pris per m² for gulv, flis og maling.`,
      keywords: ["kvadratmeterkalkulator", "beregn kvadratmeter", "arealkalkulator", "m2 kalkulator", "beregn areal", "rom størrelse"],
      ogTitle: `Kvadratmeterkalkylator: ${kvadratmeterEksempelLignelse("no")}`,
      ogDescription: `${kvadratmeterEksempelAreal("no")}. Beregn areal av rektangler, sirkler, trekanter og trapes — og sett pris på gulv, flis og maling.`,
      category: "Matematikk",
      breadcrumbCategory: "Matematikk",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Kvadratmeterkalkulator",
      schemaDescription: `Beregn kvadratmeter: ${kvadratmeterEksempelAreal("no")}. Areal av rektangel, sirkel, trekant og trapes med pris per m².`,
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvordan beregner jeg kvadratmeter?", answer: kvadratmeterFaqSvar("no").grundregel! },
      { question: "Hva koster 20 m² gulv?", answer: kvadratmeterFaqSvar("no").gulvpris! },
      { question: "Hva er forskjellen på m² og m?", answer: "Meter måler lengde. Kvadratmeter måler areal/flate." },
      { question: "Omregning?", answer: kvadratmeterFaqSvar("no").omregning! },
      { question: "Hva koster gulv per m²?", answer: kvadratmeterFaqSvar("no").materialer! },
      ],
    },
    "alder": {
      slug: "alder",
      title: "Alderskalkulator",
      description: "Hvor gammel er du nøyaktig? Født 15. mars 1990 er du {ALDER} per {DATO}. Skriv inn fødselsdatoen, så teller vi hele år, måneder og dager.",
      metaTitle: "Alderskalkulator: født 15. mars 1990 = {AAR} år",
      metaDescription: "Hvor gammel er du nøyaktig? Født 15. mars 1990 = {ALDER} per {DATO}. Beregn alder i år, måneder, uker og dager.",
      keywords: ["alderskalkulator", "beregn alder", "hvor gammel er jeg", "nøyaktig alder", "alder i dager", "hvor mange dager har jeg levt", "hvor gammel er jeg i dager", "stjernetegn"],
      ogTitle: "Alderskalkulator: født 15. mars 1990 = {AAR} år",
      ogDescription: "Fødselsdatoen til i dag: alder i år, måneder, uker og dager. Eksempel: født 15. mars 1990 = {ALDER}.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Alderskalkulator",
      schemaDescription: "Beregn alderen din i år, måneder, uker og dager ut fra fødselsdatoen.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvor gammel er jeg nøyaktig?", answer: "Født 15. mars 1990 er du {ALDER} per {DATO}. Skriv inn din egen fødselsdato for å få alderen i år, måneder og dager." },
      { question: "Hvordan beregnes alderen min?", answer: "Vi teller hele år, måneder og dager fra fødselsdatoen din til i dag." },
      { question: "Hvor gammel er jeg i dager?", answer: "Alderen i dager er antallet dager mellom fødselsdatoen og i dag. Eksempel: født 15. mars 1990 er det gått {DAGE} per {DATO}." },
      { question: "Stjernetegn?", answer: "Stjernetegnet ditt bestemmes av fødselsdatoen. Det finnes 12 stjernetegn." },
      { question: "Skuddår?", answer: "Ja, kalkulatoren tar hensyn til skuddår og varierende månedslengder." },
      ],
    },
    "dato": {
      slug: "dato",
      title: "Datokalkulator",
      description: "Beregn antall dager mellom to datoer, legg til dager, eller beregn arbeidsdager.",
      metaTitle: "Datokalkulator - Beregn dager mellom datoer gratis",
      metaDescription: "Gratis datokalkulator. Beregn antall dager mellom to datoer, legg til dager, beregn arbeidsdager.",
      keywords: ["datokalkulator", "dager mellom datoer", "beregn dager", "arbeidsdager kalkulator", "legg til dager", "dato kalkulator"],
      ogTitle: "Datokalkulator - Beregn dager mellom datoer",
      ogDescription: "Beregn dager mellom datoer, arbeidsdager. Gratis datokalkulator.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Datokalkulator",
      schemaDescription: "Gratis datokalkulator. Beregn antall dager mellom to datoer.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvordan beregner jeg dager mellom to datoer?", answer: "Velg start- og sluttdato. Kalkulatoren viser dager, uker, måneder og arbeidsdager." },
      { question: "Teller kalkulatoren arbeidsdager korrekt?", answer: "Hverdager (mandag-fredag) telles. Helligdager er ikke inkludert." },
      { question: "Kan jeg trekke fra dager?", answer: "Ja! Skriv inn et negativt tall for å gå tilbake i tid." },
      { question: "Skuddår?", answer: "Ja, kalkulatoren håndterer skuddår korrekt." },
      ],
    },
    "tidsberegner": {
      slug: "tidsberegner",
      title: "Tidskalkulator",
      description: "Beregn tid mellom to tidspunkter. Perfekt for arbeidstid og timeregistrering.",
      metaTitle: "Tidskalkulator - Beregn timer og minutter mellom tidspunkter",
      metaDescription: "Beregn tid raskt. Eksempel: 08:30 til 16:45 = 8 timer 15 min. Perfekt for arbeidstid og timeregistrering. Gratis tidskalkulator.",
      keywords: ["tidskalkulator", "timer mellom tidspunkter", "arbeidstid kalkulator", "tid kalkulator", "timer og minutter", "timeregistrering"],
      ogTitle: "Tidskalkulator - Timer og minutter",
      ogDescription: "Beregn tid mellom to tidspunkter. Gratis tidskalkulator.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Tidskalkulator",
      schemaDescription: "Gratis tidskalkulator. Beregn tid mellom to tidspunkter.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvordan beregner jeg arbeidstid?", answer: "Skriv inn møtetidspunkt og sluttid. Trekk fra lunsjpause." },
      { question: "Hva er desimaltimer?", answer: "1,5 timer = 1 time og 30 minutter. Brukes til timeregistrering." },
      { question: "Tid over midnatt?", answer: "Ja, kalkulatoren håndterer tid over midnatt automatisk." },
      ],
    },
    "tidszone": {
      slug: "tidszone",
      title: "Tidssonekalkulator",
      description: "Omregn tid mellom tidssoner og se hva klokka er i andre land.",
      metaTitle: "Tidssonekalkulator - Omregn tid mellom land",
      metaDescription: "Hva er klokka i New York, Tokyo eller Sydney? Norge til New York: -6 timer. Omregn tid mellom tidssoner. Gratis tidssonekalkulator.",
      keywords: ["tidssonekalkulator", "tidssone omregner", "hva er klokka i", "tidsforskjell", "konverter tid", "world clock"],
      ogTitle: "Tidssonekalkulator - Omregn tid mellom land",
      ogDescription: "Se hva klokka er i andre land og omregn mellom tidssoner.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Tidssonekalkulator",
      schemaDescription: "Gratis tidssonekalkulator. Omregn tid mellom tidssoner.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Tidsforskjell Norge-USA?", answer: "New York: -6 timer. Los Angeles: -9 timer." },
      { question: "Sommertid i Norge?", answer: "Siste søndag i mars til siste søndag i oktober. UTC+2 sommer, UTC+1 vinter." },
      { question: "Hva er UTC?", answer: "Coordinated Universal Time - den internasjonale tidsstandarden." },
      { question: "Internasjonale møter?", answer: "Finn et tidspunkt som passer i alle tidssoner." },
      ],
    },
    "rejsebudget": {
      slug: "rejsebudget",
      title: "Reisebudsjett Kalkulator",
      description: "Beregn reisebudsjettet ditt til populære reisemål.",
      metaTitle: "Reisebudsjett Kalkulator - Hva koster en ferie?",
      metaDescription: "Beregn reisebudsjettet ditt til populære reisemål. Se estimerte utgifter til fly, hotell, mat og opplevelser. Gratis reisebudsjett kalkulator.",
      keywords: ["reisebudsjett kalkulator", "hva koster en ferie", "ferie budsjett", "reise pris", "feriebudsjett", "reiseutgifter"],
      ogTitle: "Reisebudsjett Kalkulator",
      ogDescription: "Beregn ditt samlede reisebudsjett med fly, hotell, mat og opplevelser.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Reisebudsjett Kalkulator",
      schemaDescription: "Gratis reisebudsjett kalkulator.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hva koster en ukes ferie i Sør-Europa?", answer: "Typisk 6.000-10.000 NOK per person for en standardreise." },
      { question: "Når er det billigst å reise?", answer: "Lavsesong: januar-mars og november for Sør-Europa." },
      { question: "Reiseforsikring?", answer: "Ja, alltid. Europeisk helsetrygdkort dekker kun offentlig behandling i EU/EØS." },
      { question: "Spare på reisebudsjettet?", answer: "Bestill i god tid, vær fleksibel med datoer, spis lokalt." },
      ],
    },
    "bryllup": {
      slug: "bryllup",
      title: "Bryllupsbudsjett Kalkulator",
      description: "Beregn bryllupsbudsjettet ditt. Se utgifter til lokale, mat, fotograf.",
      metaTitle: "Bryllupsbudsjett Kalkulator - Hva koster et bryllup?",
      metaDescription: "Beregn bryllupsbudsjettet ditt. Se utgifter til lokale, mat, fotograf, musikk, kjole og ringer. Gjennomsnittlige norske bryllupspriser 2026.",
      keywords: ["bryllupsbudsjett", "hva koster et bryllup", "bryllup pris", "bryllup kalkulator", "bryllup utgifter"],
      ogTitle: "Bryllupsbudsjett Kalkulator",
      ogDescription: "Beregn ditt samlede bryllupsbudsjett.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Bryllupsbudsjett Kalkulator",
      schemaDescription: "Gratis bryllupsbudsjett kalkulator.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hva koster et bryllup i Norge?", answer: "150.000-350.000 NOK med 80-100 gjester." },
      { question: "Største utgiftspost?", answer: "Mat og drikke: 40-50 % av budsjettet." },
      { question: "Billigst å holde bryllup?", answer: "November-mars er typisk rimeligere." },
      { question: "Spare på budsjettet?", answer: "Buffet, DIY-dekorasjon, DJ i stedet for band." },
      ],
    },
    "konfirmation": {
      slug: "konfirmation",
      title: "Konfirmasjonsbudsjett Kalkulator",
      description: "Beregn budsjettet ditt til konfirmasjon.",
      metaTitle: "Konfirmasjonsbudsjett - Hva koster en konfirmasjon?",
      metaDescription: "Beregn budsjettet ditt til konfirmasjon. Se utgifter til mat, lokale, klær og fotograf. Beregn forventede gavebeløp fra familie og venner.",
      keywords: ["konfirmasjon budsjett", "konfirmasjon pris", "hva koster en konfirmasjon", "konfirmasjonsgave beløp", "konfirmasjon kalkulator"],
      ogTitle: "Konfirmasjonsbudsjett Kalkulator",
      ogDescription: "Beregn ditt samlede budsjett for konfirmasjon.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Konfirmasjonsbudsjett Kalkulator",
      schemaDescription: "Gratis konfirmasjonsbudsjett kalkulator.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hva koster en konfirmasjon?", answer: konfirmationFaqSvar("no").koster },
      { question: "Gavebeløp?", answer: konfirmationFaqSvar("no").gavebelob },
      { question: "Når er konfirmasjon?", answer: "Typisk mai i Norge." },
      { question: "Spare på festen?", answer: "Hold festen hjemme, lag maten selv." },
      ],
    },
    "braendstof": {
      slug: "braendstof",
      title: "Drivstoffkalkulator",
      description: "500 km bensin koster 450 kr. Ved 15 km/l bruker du 33,3 liter, og 33,3 l × 13,50 kr. = 450 kr. — 0,90 kr. per km. Beregn pris, forbruk og årlig kostnad for bensin, diesel og el.",
      metaTitle: "Drivstoffkalkulator: 500 km bensin koster 450 kr.",
      metaDescription: "500 km bensin koster 450 kr. ved 15 km/l og 13,50 kr./l — 0,90 kr. per km. Beregn pris, forbruk og årlig kostnad for bensin, diesel og el.",
      keywords: ["drivstoffkalkulator", "bensin kalkulator", "diesel kalkulator", "elbil kalkulator", "pris per km", "drivstofforbruk"],
      ogTitle: "Drivstoffkalkulator: 500 km bensin koster 450 kr.",
      ogDescription: "500 km bensin koster 450 kr. — 0,90 kr. per km. Beregn pris, forbruk og årlig kostnad for bensin, diesel og el.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Drivstoffkalkulator",
      schemaDescription: "Beregn pris for bensin, diesel og el: 500 km bensin koster 450 kr. ved 15 km/l og 13,50 kr./l.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hva koster 500 km med bensin?", answer: "Ved 15 km/l bruker turen 500 ÷ 15 = 33,3 liter. 33,3 l × 13,50 kr. = 450 kr., altså 0,90 kr. per km eller 90 kr. per 100 km." },
      { question: "Beregn drivstoffutgifter?", answer: "Distanse / km/l × literpris. 200 km / 15 km/l × 18 NOK/l = 240 NOK." },
      { question: "Normal km/liter?", answer: "Bensin: 12-18 km/l. Diesel: 15-22 km/l." },
      { question: "Er elbiler billigere?", answer: `Ja, når du bare regner på drivstoffet: ${pct(elModBenzinPct)} % billigere per km enn bensin (${krPrKm(elPris, 2)} mot ${krPrKm(benzinPris, 2)}). Mot diesel er besparingen ${pct(elModDieselPct)} %, fordi diesel allerede koster mindre per km (${krPrKm(dieselPris, 2)}). Beregningen bruker 13,50 kr./l bensin, 12,80 kr./l diesel og 2,50 kr./kWh el. Offentlig lading på 3-6 kr./kWh gjør el dyrere enn diesel over ${pct(elModDieselBreakEven)} kr./kWh.` },
      { question: "Hva påvirker forbruket?", answer: "Kjørestil, hastighet, vær, dekktrykk, air condition." },
      ],
    },
    "bil": {
      slug: "bil",
      title: "Bilkostnadskalkulator",
      description: "Beregn hva det reelt koster å eie og kjøre bil.",
      metaTitle: "Bilkostnadskalkulator - Se hva bilen din koster",
      metaDescription: "Se hva bilen din reelt koster. Typisk: 3,50-6,00 NOK/km inkl. verditap, drivstoff, forsikring og avgifter. Gratis kalkulator 2026.",
      keywords: ["bil kalkulator", "bilkostnader", "bilutgifter", "elbil vs bensin", "bil pris per km", "verditap bil"],
      ogTitle: "Bilkostnadskalkulator",
      ogDescription: "Gratis bilkalkulator. Beregn de reelle kostnadene ved å eie bil.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Bilkostnadskalkulator",
      schemaDescription: "Gratis bilkalkulator. Beregn bilkostnader.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hva koster det å eie bil?", answer: "Typisk 3,50-6,00 NOK/km. For 15.000 km/år = ca. 5.000-8.000 NOK/md." },
      { question: "Største utgift?", answer: "Verditap: en ny bil taper 20-25 % det første året." },
      { question: "Elbil billigere?", answer: "Lavere drift, men høyere kjøpspris. Over tid ofte billigere i Norge pga. avgiftsfordeler." },
      { question: "Pris per km?", answer: "Samle alle årlige utgifter og del med kjørte km." },
      ],
    },
    "valuta": {
      slug: "valuta",
      title: "Valutakalkulator",
      description: "Omregn mellom NOK, EUR, USD, GBP, SEK, DKK og mange flere.",
      metaTitle: "Valutakalkulator - Omregn valuta online",
      metaDescription: "Gratis valutakalkulator. Omregn mellom NOK, EUR, USD, GBP, SEK, DKK og mange flere valutaer. Se veiledende kurser fra Norges Bank.",
      keywords: ["valutakalkulator", "valuta omregner", "omregn valuta", "nok til euro", "dollar til kroner", "valutakurs", "veksle penger"],
      ogTitle: "Valutakalkulator",
      ogDescription: "Omregn mellom norske kroner og andre valutaer.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Valutakalkulator",
      schemaDescription: "Gratis valutakalkulator. Omregn valuta.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "NOK til EUR?", answer: "Norske kroner flyter fritt. Kursen varierer med oljepris og markedsforhold." },
      { question: "Hvorfor svinger kurser?", answer: "Rentenivåer, inflasjon, handelsbalanse, oljepris og politisk stabilitet." },
      { question: "Hvor veksle?", answer: "Banker, vekslingskontor, flyplasser. Wise tilbyr ofte bedre kurser." },
      { question: "Kjøps- vs salgskurs?", answer: "Banken kjøper billigere og selger dyrere. Forskjellen = spread." },
      ],
    },
    "renteberegner": {
      slug: "renteberegner",
      title: "Rentekalkulator",
      description: `${formatBelob(renteHoved.hovedstol, "no")} kr i ${renteHoved.loebetid} år til ${renteHoved.aarsrente} % rente koster ${formatBelob(renteHoved.maanedligBetalning, "no")} kr i måneden i et annuitetslån. Total rente: ${formatBelob(renteHoved.samletRante, "no")} kr.`,
      metaTitle: `Rentekalkulator: ${formatBelob(renteHoved.hovedstol, "no")} kr i ${renteHoved.loebetid} år = ${formatBelob(renteHoved.maanedligBetalning, "no")} kr/md`,
      metaDescription: `Annuitetslån på ${formatBelob(renteHoved.hovedstol, "no")} kr med ${renteHoved.aarsrente} % rente i ${renteHoved.loebetid} år: ${formatBelob(renteHoved.maanedligBetalning, "no")} kr i måneden og ${formatBelob(renteHoved.samletRante, "no")} kr i total rente. Beregn også serielån.`,
      keywords: ["rentekalkulator", "lånekalkulator", "beregn lån", "månedlig betaling", "annuitetslån", "renteberegning"],
      ogTitle: `Rentekalkulator: ${formatBelob(renteHoved.hovedstol, "no")} kr i ${renteHoved.loebetid} år = ${formatBelob(renteHoved.maanedligBetalning, "no")} kr/md`,
      ogDescription: `${formatBelob(renteHoved.hovedstol, "no")} kr i ${renteHoved.loebetid} år til ${renteHoved.aarsrente} %: ${formatBelob(renteHoved.maanedligBetalning, "no")} kr i måneden og ${formatBelob(renteHoved.samletRante, "no")} kr i total rente.`,
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Rentekalkulator",
      schemaDescription: "Beregn månedlig betaling og total rente på et annuitetslån eller serielån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Annuitetslån vs serielån?", answer: "Annuitetslån: fast betaling. Serielån: fast avdrag, synkende betaling." },
      { question: `Hva er betalingen på ${formatBelob(renteHoved.hovedstol, "no")} kr med ${renteHoved.aarsrente} % rente i ${renteHoved.loebetid} år?`, answer: `Ca. ${formatBelob(renteHoved.maanedligBetalning, "no")} kr i måneden med annuitetslån, totalt ${formatBelob(renteHoved.samletRante, "no")} kr i rente over de ${Math.round(renteHoved.antalMaaneder)} avdragene.` },
      { question: "Effektiv rente?", answer: "Årlige kostnader inkl. gebyrer." },
      { question: "Fradrag?", answer: "Sjekk Skatteetaten for fradragsregler for renteutgifter." },
      ],
    },
    "opsparing": {
      slug: "opsparing",
      title: "Sparekalkulator",
      description: "Se hva sparepengene dine vokser til med rentes rente.",
      metaTitle: "Sparekalkulator - Rentes rente kalkulator",
      metaDescription: "Se hva sparepengene dine vokser til. Eksempel: 1.000 NOK/md i 30 år med 5 % rente = 830.000 NOK. Gratis kalkulator.",
      keywords: ["sparekalkulator", "rentes rente", "beregn sparing", "compound interest", "investering kalkulator"],
      ogTitle: "Sparekalkulator",
      ogDescription: "Beregn hva sparepengene vokser til med rentes rente.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Sparekalkulator",
      schemaDescription: "Gratis sparekalkulator. Beregn rentes rente.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hva er rentes rente?", answer: "Du tjener rente på renten. Over tid akselererer dette sparepengene dine." },
      { question: "Hvor mye spare?", answer: "10-20 % av inntekten. Selv små beløp vokser." },
      { question: "Realistisk rente?", answer: "Aksjer: ~7 %. Obligasjoner: 2-4 %. Bank: under 1 %." },
      ],
    },
    "laaneberegner": {
      slug: "laaneberegner",
      title: "Lånekalkulator",
      description: "Beregn månedlig betaling og sammenlign lån.",
      metaTitle: "Lånekalkulator",
      metaDescription: "Beregn månedlig betaling og sammenlign lån. Gratis kalkulator.",
      keywords: ["laaneberegner", "lånekalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Lånekalkulator",
      ogDescription: "Beregn månedlig betaling og sammenlign lån.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Lånekalkulator",
      schemaDescription: "Gratis lånekalkulator. Beregn månedlig betaling og sammenlign lån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan bruker jeg denne kalkulatoren?", answer: "Skriv inn dataene dine og se resultatet umiddelbart. Lånekalkulator er gratis og enkel å bruke." },
      { question: "Er resultatene nøyaktige?", answer: "Kalkulatoren gir et godt estimat. Individuelle forhold kan påvirke det endelige resultatet." },
      { question: "Kan jeg bruke kalkulatoren på mobil?", answer: "Ja, kalkulatoren er fullt responsiv og fungerer på alle enheter." },
      ],
    },
    "billaan": {
      slug: "billaan",
      title: "Billånkalkulator",
      description: "Beregn billånet ditt. Se månedlig betaling.",
      metaTitle: "Billånkalkulator",
      metaDescription: "Beregn billånet ditt. Se månedlig betaling. Gratis kalkulator.",
      keywords: ["billaan", "billånkalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Billånkalkulator",
      ogDescription: "Beregn billånet ditt. Se månedlig betaling.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Billånkalkulator",
      schemaDescription: "Gratis billånkalkulator. Beregn billånet ditt. Se månedlig betaling.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan bruker jeg denne kalkulatoren?", answer: "Skriv inn dataene dine og se resultatet umiddelbart. Billånkalkulator er gratis og enkel å bruke." },
      { question: "Er resultatene nøyaktige?", answer: "Kalkulatoren gir et godt estimat. Individuelle forhold kan påvirke det endelige resultatet." },
      { question: "Kan jeg bruke kalkulatoren på mobil?", answer: "Ja, kalkulatoren er fullt responsiv og fungerer på alle enheter." },
      ],
    },
    "leasing": {
      slug: "leasing",
      title: "Leasing Kalkulator",
      description: "Beregn leasingbetaling og sammenlign leasing vs. billån.",
      metaTitle: "Leasing Kalkulator",
      metaDescription: "Beregn leasingbetaling og sammenlign leasing vs. billån. Gratis kalkulator.",
      keywords: ["leasing", "leasing kalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Leasing Kalkulator",
      ogDescription: "Beregn leasingbetaling og sammenlign leasing vs. billån.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Leasing Kalkulator",
      schemaDescription: "Gratis leasing kalkulator. Beregn leasingbetaling og sammenlign leasing vs. billån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan bruker jeg denne kalkulatoren?", answer: "Skriv inn dataene dine og se resultatet umiddelbart. Leasing Kalkulator er gratis og enkel å bruke." },
      { question: "Er resultatene nøyaktige?", answer: "Kalkulatoren gir et godt estimat. Individuelle forhold kan påvirke det endelige resultatet." },
      { question: "Kan jeg bruke kalkulatoren på mobil?", answer: "Ja, kalkulatoren er fullt responsiv og fungerer på alle enheter." },
      ],
    },
    "forbrugslaan": {
      slug: "forbrugslaan",
      title: "Forbrukslån Kalkulator",
      description: "Beregn månedlig betaling på forbrukslån.",
      metaTitle: "Forbrukslån Kalkulator",
      metaDescription: "Beregn månedlig betaling på forbrukslån. Gratis kalkulator.",
      keywords: ["forbrugslaan", "forbrukslån kalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Forbrukslån Kalkulator",
      ogDescription: "Beregn månedlig betaling på forbrukslån.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Forbrukslån Kalkulator",
      schemaDescription: "Gratis forbrukslån kalkulator. Beregn månedlig betaling på forbrukslån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan bruker jeg denne kalkulatoren?", answer: "Skriv inn dataene dine og se resultatet umiddelbart. Forbrukslån Kalkulator er gratis og enkel å bruke." },
      { question: "Er resultatene nøyaktige?", answer: "Kalkulatoren gir et godt estimat. Individuelle forhold kan påvirke det endelige resultatet." },
      { question: "Kan jeg bruke kalkulatoren på mobil?", answer: "Ja, kalkulatoren er fullt responsiv og fungerer på alle enheter." },
      ],
    },
    "gaeldsfri": {
      slug: "gaeldsfri",
      title: "Gjeldfri Kalkulator",
      description: "Beregn din vei ut av gjeld. Sammenlign lavine- og snøball-metoden.",
      metaTitle: "Gjeldfri Kalkulator",
      metaDescription: "Beregn din vei ut av gjeld. Sammenlign lavine- og snøball-metoden. Gratis kalkulator.",
      keywords: ["gaeldsfri", "gjeldfri kalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Gjeldfri Kalkulator",
      ogDescription: "Beregn din vei ut av gjeld. Sammenlign lavine- og snøball-metoden.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Gjeldfri Kalkulator",
      schemaDescription: "Gratis gjeldfri kalkulator. Beregn din vei ut av gjeld. Sammenlign lavine- og snøball-metoden.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvordan bruker jeg denne kalkulatoren?", answer: "Skriv inn dataene dine og se resultatet umiddelbart. Gjeldfri Kalkulator er gratis og enkel å bruke." },
      { question: "Er resultatene nøyaktige?", answer: "Kalkulatoren gir et godt estimat. Individuelle forhold kan påvirke det endelige resultatet." },
      { question: "Kan jeg bruke kalkulatoren på mobil?", answer: "Ja, kalkulatoren er fullt responsiv og fungerer på alle enheter." },
      ],
    },
    "boliglaan": {
      slug: "boliglaan",
      title: "Boliglånkalkulator",
      description: "Beregn boliglånet ditt. Se månedlig betaling og skattefradrag.",
      metaTitle: "Boliglånkalkulator",
      metaDescription: "Beregn boliglånet ditt. Se månedlig betaling og skattefradrag. Gratis kalkulator.",
      keywords: ["boliglaan", "boliglånkalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Boliglånkalkulator",
      ogDescription: "Beregn boliglånet ditt. Se månedlig betaling og skattefradrag.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Boliglånkalkulator",
      schemaDescription: "Gratis boliglånkalkulator. Beregn boliglånet ditt. Se månedlig betaling og skattefradrag.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hvor mye kan jeg låne?", answer: "Normalt inntil 85 % av boligens verdi (85 % belåningsgrad). 15 % egenkapital." },
      { question: "Fast vs flytende rente?", answer: "Fast: fast betaling i avtalt periode. Flytende: endres med markedet, ofte lavere." },
      { question: "Rentefradrag?", answer: "Du kan trekke fra renteutgifter på selvangivelsen. Fradragsverdien er 22 % (skattesats)." },
      { question: "Avdragsfrihet?", answer: "Noen banker tilbyr avdragsfrihet i perioder. Du betaler kun renter." },
      ],
    },
    "elberegner": {
      slug: "elberegner",
      title: "Strømkalkulator",
      description: "Beregn strømforbruket ditt og se hva apparatene koster i strøm.",
      metaTitle: "Strømkalkulator",
      metaDescription: "Beregn strømforbruket ditt og se hva apparatene koster i strøm. Gratis kalkulator.",
      keywords: ["elberegner", "strømkalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Strømkalkulator",
      ogDescription: "Beregn strømforbruket ditt og se hva apparatene koster i strøm.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Strømkalkulator",
      schemaDescription: "Gratis strømkalkulator. Beregn strømforbruket ditt og se hva apparatene koster i strøm.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Beregn strømforbruk?", answer: "Watt × timer / 1000 = kWh. 100W × 10t / 1000 = 1 kWh." },
      { question: "Pris per kWh i Norge?", answer: "Varierer mye. Typisk 0,50-2,00 NOK/kWh avhengig av spotpris og strømstøtte." },
      { question: "Største strømsluker?", answer: "Tørketrommel (3000W), ovn (2500W), vannkoker (2000W)." },
      { question: "Spare strøm?", answer: "Slå av standby, velg A+++-merkede apparater, LED-pærer." },
      ],
    },
    "solceller": {
      slug: "solceller",
      title: "Solcelle Kalkulator",
      description: "Beregn besparelse og tilbakebetalingstid for solceller.",
      metaTitle: "Solcelle Kalkulator",
      metaDescription: "Beregn besparelse og tilbakebetalingstid for solceller. Gratis kalkulator.",
      keywords: ["solceller", "solcelle kalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Solcelle Kalkulator",
      ogDescription: "Beregn besparelse og tilbakebetalingstid for solceller.",
      category: "Bolig",
      breadcrumbCategory: "Bolig",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Solcelle Kalkulator",
      schemaDescription: "Gratis solcelle kalkulator. Beregn besparelse og tilbakebetalingstid for solceller.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Pris i Norge?", answer: "70.000-120.000 NOK for 4-8 kWp inkl. montering. Enova gir tilskudd." },
      { question: "Tilbakebetalingstid?", answer: "Typisk 8-15 år avhengig av strømpris og lokasjon." },
      { question: "Plusskunde?", answer: "Du kan selge overskuddsstrøm til strømnettet som plusskunde." },
      { question: "Batteri?", answer: "Øker selvforsyningsgraden, men øker tilbakebetalingstiden." },
      ],
    },
    "timepris": {
      slug: "timepris",
      title: "Timepris Kalkulator",
      description: "Finn din freelance timepris inkl. skatt, ferie og drift.",
      metaTitle: "Timepris Kalkulator",
      metaDescription: "Finn din freelance timepris inkl. skatt, ferie og drift. Gratis kalkulator.",
      keywords: ["timepris", "timepris kalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Timepris Kalkulator",
      ogDescription: "Finn din freelance timepris inkl. skatt, ferie og drift.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Timepris Kalkulator",
      schemaDescription: "Gratis timepris kalkulator. Finn din freelance timepris inkl. skatt, ferie og drift.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Beregn timepris som frilanser?", answer: "Start med ønsket nettolønn, legg til skatt (~40 %), drift, ferie, sykdom og admin-tid." },
      { question: "Normal konsulent-timepris?", answer: markedsprisFaqSvar("no") },
      { question: "MVA på timepris?", answer: "Ja, 25 % MVA hvis omsetning over 50.000 NOK/år. Registrer hos Skatteetaten." },
      { question: "Fakturerbare timer?", answer: "Realistisk 100-130 timer/måned." },
      ],
    },
    "termin": {
      slug: "termin",
      title: "Termin Kalkulator",
      description: "Beregn terminsdatoen din og se svangerskapsuke.",
      metaTitle: "Termin Kalkulator",
      metaDescription: "Beregn terminsdatoen din og se svangerskapsuke. Gratis kalkulator.",
      keywords: ["termin", "termin kalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "Termin Kalkulator",
      ogDescription: "Beregn terminsdatoen din og se svangerskapsuke.",
      category: "Helse",
      breadcrumbCategory: "Helse",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Termin Kalkulator",
      schemaDescription: "Gratis termin kalkulator. Beregn terminsdatoen din og se svangerskapsuke.",
      schemaCategory: "HealthApplication",
      faqItems: [
      { question: "Hvordan beregnes termindatoen?", answer: "280 dager (40 uker) fra første dag i siste menstruasjon." },
      { question: "Hvor nøyaktig?", answer: "Ca. 5 % fødes på termindatoen. De fleste mellom uke 38 og 42." },
      { question: "Foreldrepermisjon i Norge?", answer: "Totalt 49 uker med 100 % dekning eller 59 uker med 80 % dekning via NAV." },
      { question: "Tre trimestre?", answer: "1. trimester: uke 1-12. 2. trimester: uke 13-26. 3. trimester: uke 27-40." },
      ],
    },
    "moms": {
      slug: "moms",
      title: "MVA Kalkulator",
      description: "Beregn norsk MVA (25 %). Legg til, trekk fra eller finn MVA-andelen.",
      metaTitle: "MVA Kalkulator",
      metaDescription: "Beregn norsk MVA (25 %). Legg til, trekk fra eller finn MVA-andelen. Gratis kalkulator.",
      keywords: ["moms", "mva kalkulator", "kalkulator", "gratis", "2026"],
      ogTitle: "MVA Kalkulator",
      ogDescription: "Beregn norsk MVA (25 %). Legg til, trekk fra eller finn MVA-andelen.",
      category: "Økonomi",
      breadcrumbCategory: "Økonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "MVA Kalkulator",
      schemaDescription: "Gratis mva kalkulator. Beregn norsk MVA (25 %). Legg til, trekk fra eller finn MVA-andelen.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hva er den norske MVA-satsen?", answer: "Standard MVA-sats i Norge er 25 %. Redusert sats er 15 % (mat) og 12 % (transport, kino)." },
      { question: "Hvordan beregner man MVA?", answer: "Legg til: gang med 1,25. Trekk fra: del med 1,25. 100 NOK ekskl. = 125 NOK inkl." },
      { question: "Hva er MVA-andelen?", answer: "MVA-andelen i en pris inkl. MVA er 20 % (25/125 = 0,20)." },
      { question: "Når kan virksomheter trekke fra MVA?", answer: "MVA-registrerte virksomheter kan trekke fra inngående MVA og rapporterer til Skatteetaten." },
      ],
    },
    "pace": {
      slug: "pace",
      title: "Løpetidsberegner - beregn fart og deltider",
      description: "Beregn fart i minutter pr. kilometer, løpetid ut fra fart og deltider for hver kilometer. Til løping, sykling og triatlon.",
      metaTitle: "Løpetidsberegner: 5 km på 25 min = 5:00 pr. km",
      metaDescription: "Gratis løpetidsberegner. Beregn fart pr. kilometer, løpetid ut fra fart og deltider for hver kilometer. 5 km på 25 min er 5:00 pr. km.",
      keywords: ["løpetidsberegner", "pace beregner", "fart beregner", "km tid beregner", "marathon tid beregner", "halvmarathon tid beregner", "ironman tid beregner", "triatlon tid beregner", "sykkel tid beregner", "fart pr kilometer", "deltider"],
      ogTitle: "Løpetidsberegner: 5 km på 25 min = 5:00 pr. km",
      ogDescription: "Beregn fart pr. kilometer, løpetid ut fra fart og deltider for hver kilometer.",
      category: "Hverdag",
      breadcrumbCategory: "Hverdag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Løpetidsberegner",
      schemaDescription: "Beregn fart i minutter pr. kilometer, løpetid ut fra fart og deltider for hver kilometer.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hvordan beregner jeg fart på en distance?", answer: "Del løpetiden med distansen. 5 km på 25 minutter er 25 delt på 5 = 5 minutter pr. kilometer, altså 5:00 pr. km. Samme regel for alle distanser." },
      { question: "Hvordan regner jeg løpetiden ut fra farten?", answer: "Gang distansen med farten. 5 km med 5:00 pr. kilometer er 5 ganger 5:00 = 25 minutter. Velg «Løpetid fra fart» i verktøyet, så får du deltidene for hver kilometer." },
      { question: "Hva er en god fart på halvmaraton?", answer: distanceEksempelFaqSvar("halvmaraton", "no") + " Hva som er godt for deg, avhenger av treningen din og målet ditt." },
      { question: "Hva er en god fart på maraton?", answer: distanceEksempelFaqSvar("maraton", "no") + " Hva som er godt for deg, avhenger av treningen din og målet ditt." },
      { question: "Hva er en god fart på 10 km?", answer: distanceEksempelFaqSvar("tiaaenkilometer", "no") + " Hva som er godt for deg, avhenger av treningen din og målet ditt." },
      { question: "Hva er deltider, og hvorfor summerer de ikke helt?", answer: "Deltider er tiden hver kilometer tar. Verktøyet legger avrundingen i den siste kilometeren, så deltidene summerer til nøyaktig den løpetiden du har tastet inn." },
      { question: "Kan jeg bruke verktøyet til sykling og triatlon?", answer: "Ja. Verktøyet regner i minutter pr. kilometer, så samme fart kan brukes til løping, sykling, kajakk og rulleski." },
      { question: "Hvor lang tid tar et Ironman?", answer: triatlonTotalFaqSvar("no") },
      { question: "Hvor stor en del av et Ironman er sykkeletappen?", answer: triatlonCykelAndelFaqSvar("no") },
      ],
    },
};

// ─── SWEDISH (se) PAGE DATA ────────────────────────────────────────────────

const sePages: Record<string, PageData> = {
    "veckodag": {
      slug: "veckodag",
      title: "Veckodagskalkylator - vilken veckodag är det?",
      description: "Hitta veckodagen för vilket som helst datum och se hela veckan. Skriv ditt födelsedatum och se vilken veckodag du föddes på.",
      metaTitle: `Veckodagskalkylator: ${UGEDAG_EKSEMPEL_SE.datoTekst} var en ${UGEDAG_EKSEMPEL_SE.ugedagTekst.toLowerCase()}`,
      metaDescription: `Beräkna veckodagen för vilket datum som helst och se hela veckan med ISO-veckonummer. ${UGEDAG_EKSEMPEL_SE.datoTekst} var en ${UGEDAG_EKSEMPEL_SE.ugedagTekst.toLowerCase()}.`,
      keywords: ["veckodag", "vilken veckodag är jag född", "vilken veckodag är det idag", "veckodagskalkylator", "vilken veckodag", "veckodag född", "räkna veckodag"],
      ogTitle: `Veckodagskalkylator: ${UGEDAG_EKSEMPEL_SE.datoTekst} var en ${UGEDAG_EKSEMPEL_SE.ugedagTekst.toLowerCase()}`,
      ogDescription: "Beräkna veckodagen för vilket datum som helst och se hela veckan med ISO-veckonummer.",
      category: "Praktiskt",
      breadcrumbCategory: "Praktiskt",
      breadcrumbCategoryHref: "/kategori/praktisk",
      schemaName: "Veckodagskalkylator",
      schemaDescription: "Beräkna vilken veckodag ett datum har, se hela veckan och ISO-veckonummeret.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Vilken veckodag är jag född?", answer: `Skriv ditt födelsedatum i fältet så berättar kalkylatorn vilken veckodag du föddes på. Som exempel: ${UGEDAG_EKSEMPEL_SE.datoTekst} var en ${UGEDAG_EKSEMPEL_SE.ugedagTekst.toLowerCase()}, alltså vecka ${UGEDAG_EKSEMPEL_SE.uge}.` },
        { question: "Vilken veckodag är det idag?", answer: `Kalkylatorn är förinställd med dagens datum. Du kan alltid trycka på "I dag" för att komma tillbaka till den om du har skrivit in ett annat datum.` },
        { question: "Hur beräknas veckodagen?", answer: "Veckodagen följer den gregorianska kalendern och kan räknas fram utan undantag: 1 januari 2026 var en torsdag, och därifrån räknar du sju dagar framåt för varje vecka. Det är ingen skillnad på vanliga år och skottår — en skottag är bara ytterligare en tisdag." },
        { question: "Vad är skillnaden mellan ISO-veckonummer och kalendervecka?", answer: `ISO-veckonummeret räknar veckor från måndag till söndag, och vecka 1 är den vecka som innefattar årets första torsdag. Därför kan ett datum i december tillhöra vecka 1 av nästa år. ${UGEDAG_JULEAFTEN_SE.datoTekst} ligger i vecka ${UGEDAG_JULEAFTEN_SE.uge}, eftersom 1 januari 2027 är en fredag.` },
        { question: "Hur många dagar har ett år?", answer: `2026 har ${UGEDAG_AAR_2026.dage} dagar, eftersom 2026 inte är ett skottår. Ett skottår har 366 dagar: 2024 hade ${dageIAar(2024).dage} dagar, medan 1900 hade ${dageIAar(1900).dage} och 2000 hade ${dageIAar(2000).dage}. Regeln är att vart fjärde år är ett skottår, utom de hundraår som inte är delbara med 400.` },
        { question: "Kan jag räkna ut hur många dagar som gått sedan ett datum?", answer: `Ja — använd ${"/dagar-mellan-datum"}s kalkylator, som räknar hela kalenderdagar mellan två datum. Från 1 januari 2026 till 1 januari 2027 går det ${UGEDAG_DAGE_2026_2027} dagar.` },
      ],
    },
    "elbil": {
      slug: "elbil",
      title: "Elbil vs. bensinbil",
      description: "Jämför driftskostnaden för en elbil och en bensinbil. Se den årliga besparingen på energi och när en dyrare elbil har tjänat in sig.",
      metaTitle: "Elbil vs. bensinbil - Vad lönar sig bäst?",
      metaDescription: "Jämför elbil och bensinbil. Ange körsträcka, elpris och bensinpris och se den årliga energibesparingen samt återbetalningstiden för en dyrare elbil.",
      keywords: ["elbil vs bensinbil", "elbil eller bensinbil", "elbil besparing", "elbilskalkylator", "elbil ekonomi"],
      ogTitle: "Elbil vs. bensinbil - Se vad som lönar sig bäst",
      ogDescription: "Jämför driftskostnaden för elbil och bensinbil.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Elbil vs. bensinbil",
      schemaDescription: "Jämför den årliga energikostnaden för elbil och bensinbil och se återbetalningstid på en dyrare elbil.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Är en elbil billigare än en bensinbil?", answer: `På energi är en elbil nästan alltid billigare: en elbil drar cirka 15-20 kWh per 100 km, en bensinbil 5-7 liter. Kalkylatorns standardvärden — ${elbilSe.forudsætninger.elKwhPer100km} kWh per 100 km till ${krTal(elbilSe.forudsætninger.elKwhPris)} kr/kWh mot ${elbilSe.forudsætninger.benzinKmPerLiter} km/l till ${krTal(elbilSe.forudsætninger.benzinLiterPris)} kr/l — ger ${seKrPrKm(elbilSe.elPrisPrKm)} för el mot ${seKrPrKm(elbilSe.benzinPrisPrKm)} för bensin, alltså ${pct(elbilSe.besparelseProcent)} % billigare per km. Över ${pct(elbilSe.breakEvenKwhPris)} kr/kWh — alltså vid offentlig laddning — är el dyrare än bensin. Elbilar är dock ofta dyrare att köpa — kalkylatorn visar när merpriset är intjänat.` },
        { question: "Hur mycket sparar man på en elbil per år?", answer: `Med kalkylatorns standardvärden på ${seKr(elbilSe.forudsætninger.kmPrAar)} km per år är besparingen ca. ${seKr(elbilSe.aarligBesparelse)} kr per år. Den beror på el- och bensinpris, så fyll i dina egna tal.` },
        { question: "Vad ingår inte i beräkningen?", answer: "Kalkylatorn jämför energikostnaden (el vs. bensin). Försäkring, service, däck, fordonsskatt och värdeminskning varierar mycket och ingår inte — men energikostnaden är den största löpande skillnaden." },
      ],
    },
    "elbil-lading": {
      slug: "elbil-lading",
      title: "Laddkostnad elbil – vad kostar det att ladda en elbil?",
      description: "Beräkna vad det kostar att ladda din elbil från en laddningsnivå till en annan. Se kostnaden för laddningen, kostnaden per 100 km och den månatliga laddkostnaden.",
      metaTitle: `Laddkostnad elbil: ${seHelt(elbilLadingEksempelSe.kwhTilOpladning)} kWh kostar ${seHelt(elbilLadingEksempelSe.prisForOpladning)} kr.`,
      metaDescription: `Beräkna laddkostnaden för en elbil. ${seHelt(elbilLadingEksempelSe.kwhTilOpladning)} kWh till ${seHelt(elbilLadingEksempelSe.prisForOpladning)} kr. vid ${seTal(elbilLadingStandarder.se.elpris)} kr/kWh — och se kostnaden per 100 km och per månad.`,
      keywords: ["laddkostnad elbil", "vad kostar det att ladda en elbil", "elbil laddkostnad", "laddning elbil pris", "kwh pris elbil", "ladda elbil kostnad"],
      ogTitle: `Laddkostnad elbil: ${seHelt(elbilLadingEksempelSe.kwhTilOpladning)} kWh kostar ${seHelt(elbilLadingEksempelSe.prisForOpladning)} kr.`,
      ogDescription: "Beräkna vad det kostar att ladda din elbil. Se kostnaden för laddningen, per 100 km och per månad.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Laddkostnad elbil kalkylator",
      schemaDescription: "Beräkna vad det kostar att ladda en elbil: kostnad för laddningen, per 100 km och per månad.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Vad kostar det att ladda en elbil?", answer: `Det beror på batteriets storlek, laddningsnivåerna och elpriset. Ett batteri på ${seHelt(elbilLadingStandarder.se.batteriKwh)} kWh som ska fyllas från ${seHelt(elbilLadingStandarder.se.ladningNuPct)} till ${seHelt(elbilLadingStandarder.se.ladningTilPct)} procent behöver ${seTal(elbilLadingEksempelSe.kwhTilOpladning)} kWh. Till ${seTal(elbilLadingStandarder.se.elpris)} kr/kWh kostar det ${seTal(elbilLadingEksempelSe.prisForOpladning)} kr.` },
        { question: "Vad kostar det att köra 100 km i en elbil?", answer: `Med en förbrukning på ${seTal(elbilLadingStandarder.se.forbrugKwh100km)} kWh/100 km och ett elpris på ${seTal(elbilLadingStandarder.se.elpris)} kr/kWh kostar det ${seTal(elbilLadingEksempelSe.prisPr100km)} kr. per 100 km — alltså ${seTal(elbilLadingEksempelSe.prisPrKm)} kr. per km.` },
        { question: "Vad kostar det att ladda en elbil per månad?", answer: `Kör du ${seHelt(elbilLadingStandarder.se.kmPrMaaned)} km per månad vid ${seTal(elbilLadingStandarder.se.forbrugKwh100km)} kWh/100 km används ${seHelt(elbilLadingEksempelSe.kwhPrMaaned)} kWh och kostar det ${seTal(elbilLadingEksempelSe.maanedligPris)} kr. per månad att ladda bilen hemma.` },
        { question: "Är beräkningen exakt?", answer: "Beräkningen visar energin bilen använder. En hemladdare är typisk cirka 85-90 % effektiv, så den verkliga räkningen från vägguttaget kan vara lite högre än beräknat. Elpriset kan också variera under dagen, så ett natt- eller spotprisavtal kan halvera kostnaden." },
        { question: "Vad kostar en snabbladdning?", answer: `Offentlig snabbladdning kostar oftast mer än hemladdning — ofta 4-6 kr/kWh mot ditt elpris på ${seTal(elbilLadingStandarder.se.elpris)} kr/kWh. Ange det pris du betalar i elprisfältet för att se skillnaden.` },
      ],
    },
    "vandbehov": {
      slug: "vandbehov",
      title: "Vattenbehov - hur mycket vatten ska du dricka?",
      description: "Beräkna ditt dagliga vätskebehov utifrån din vikt och motion. Se hur många liter och glas vatten du bör dricka.",
      metaTitle: "Vattenbehov kalkylator - Hur mycket vatten ska du dricka?",
      metaDescription: "Gratis vattenbehov kalkylator. Hitta ditt dagliga vätskebehov utifrån kroppsvikt och motion. Se antal liter och glas. Vägledande utifrån ca 35 ml per kg.",
      keywords: ["vattenbehov", "hur mycket vatten ska jag dricka", "vätskebehov kalkylator", "dagligt vattenintag", "liter vatten om dagen"],
      ogTitle: "Vattenbehov - Hur mycket vatten ska du dricka?",
      ogDescription: "Beräkna ditt dagliga vätskebehov utifrån vikt och motion.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Vattenbehov kalkylator",
      schemaDescription: "Beräkna dagligt vätskebehov utifrån kroppsvikt och motion.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hur mycket vatten ska man dricka om dagen?", answer: "En vanlig tumregel är cirka 35 ml per kilo kroppsvikt. En person på 75 kg behöver alltså runt 2,6 liter vätska om dagen, mer vid motion, värme och feber." },
        { question: "Räknas kaffe och te med?", answer: "Ja, de allra flesta drycker räknas med i vätskebalansen, och en stor del av vätskan får du också från mat — särskilt frukt, grönt och soppor. Kalkylatorn visar det totala vätskebehovet." },
        { question: "Hur påverkar motion vattenbehovet?", answer: "När du svettas förlorar du vätska som behöver ersättas. Kalkylatorn lägger till cirka en halv liter per 30 minuters motion. Vid hård eller lång träning kan behovet vara ännu högre." },
      ],
    },
    "skridt": {
      slug: "skridt",
      title: "Steg till km - räkna om steg till kilometer",
      description: "Räkna om steg till kilometer, gångtid och kalorier. Se hur långt 10 000 steg är och vad de förbränner.",
      metaTitle: "Steg till km: 10 000 steg är 6,6-7,9 km",
      metaDescription: "Gratis omvandlare från steg till km. 10 000 steg är ca 6,6 km (kvinna) eller 7,9 km (man) och tar ca 85 minuter. Se även kalorier.",
      keywords: ["steg till km", "steg omvandlare", "10000 steg i km", "steg till kalorier", "hur långt är 10000 steg", "10000 steg kcal", "hur många steg är en km"],
      ogTitle: "Steg till km - Hur långt är 10 000 steg?",
      ogDescription: "Räkna om steg till kilometer, gångtid och kalorier.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Steg till km omvandlare",
      schemaDescription: "Räkna om steg till kilometer, gångtid och kalorier.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hur långt är 10 000 steg i km?", answer: "Ca 6,6 km för kvinnor och 7,9 km för män. Siffrorna bygger på uppmätta genomsnittliga steglängder på 66 cm för kvinnor och 79 cm för män (Murray 1964/1970). Din egen steglängd beror på din längd och ditt tempo." },
        { question: "Hur många steg är 1 km?", answer: "Ca 1 515 steg för kvinnor och 1 266 steg för män med de genomsnittliga steglängderna på 66 och 79 cm. Är du längre än genomsnittet använder du färre steg per kilometer." },
        { question: "Hur lång tid tar 10 000 steg?", answer: "Ca 85 minuter vid en normal kadens på 117 steg i minuten. Går du fortare tar det kortare tid — men du når också längre per steg." },
        { question: "Hur många kalorier förbränner 10 000 steg?", answer: "Ca 349 kcal för en person på 70 kg, räknat med MET 3,5 för normal gång. En tyngre person förbränner fler, en lättare färre — kalkylatorn räknar ut det utifrån din vikt." },
      ],
    },
    "motion-kalorier": {
      slug: "motion-kalorier",
      title: "Kaloriförbränning vid motion",
      description: "Beräkna hur många kalorier du förbränner vid löpning, cykling, simning och andra aktiviteter utifrån vikt och längd.",
      metaTitle: "Kaloriförbränning vid motion - Beräkna förbrända kalorier",
      metaDescription: "Gratis kalkylator för kaloriförbränning vid motion. Se hur många kalorier du bränner vid löpning, cykling och simning utifrån vikt, aktivitet och tid.",
      keywords: ["kaloriförbränning motion", "förbrända kalorier löpning", "kalorier cykling", "kaloriförbrukning träning", "met kalorier"],
      ogTitle: "Kaloriförbränning vid motion",
      ogDescription: "Beräkna hur många kalorier du förbränner vid olika aktiviteter.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kaloriförbränning vid motion",
      schemaDescription: "Beräkna förbrända kalorier vid motion utifrån aktivitet, vikt och längd med MET-värden.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hur många kalorier förbränner man vid löpning?", answer: "Löpning har ett högt MET-värde (ca 9,8). En person på 75 kg bränner runt 370 kalorier på 30 minuters löpning. Förbrukningen ökar med vikt, tempo och längd." },
        { question: "Hur beräknas kaloriförbränningen?", answer: "Kalkylatorn använder formeln kalorier = MET × vikt i kg × timmar. MET (metabolic equivalent of task) anger hur energikrävande en aktivitet är jämfört med vila." },
        { question: "Hur exakta är siffrorna?", answer: "Det är uppskattningar. Din verkliga förbränning beror på intensitet, kondition och ämnesomsättning, men MET-baserade siffror ger en bra överblick för att jämföra aktiviteter." },
      ],
    },
    "proteinbehov": {
      slug: "proteinbehov",
      title: "Proteinbehov kalkylator - beräkna ditt dagliga proteinintag",
      description: "Beräkna ditt dagliga proteinbehov utifrån kroppsvikt och aktivitetsnivå. Vägledande uppskattning för stillasittande till elitidrottare.",
      metaTitle: "Proteinbehov kalkylator - Beräkna ditt dagliga proteinintag",
      metaDescription: "Gratis proteinbehov kalkylator. Hitta ditt dagliga proteinbehov utifrån vikt och aktivitetsnivå. 0,8-2,0 g/kg. Vägledande — inte medicinsk rådgivning.",
      keywords: ["proteinbehov kalkylator", "proteinintag", "protein per kg", "hur mycket protein", "protein dagligen"],
      ogTitle: "Proteinbehov kalkylator - Beräkna ditt dagliga proteinintag",
      ogDescription: "Beräkna ditt dagliga proteinbehov utifrån vikt och aktivitetsnivå.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Proteinbehov kalkylator",
      schemaDescription: "Beräkna dagligt proteinbehov utifrån kroppsvikt och aktivitetsnivå.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hur mycket protein behöver jag per dag?", answer: "Det rekommenderade dagliga proteinintaget är 0,8 g per kg kroppsvikt för stillasittande vuxna. Vid motion ökar behovet till 1,2-2,0 g/kg beroende på träningsmängd och -intensitet." },
        { question: "Vilka är de bästa proteinkällorna?", answer: "Animaliska källor (kött, fisk, ägg, mejeriprodukter) innehåller alla essentiella aminosyror. Växtbaserade källor (bönor, linser, tofu, quinoa, nötter) kan också täcka behovet vid varierad sammansättning." },
        { question: "Kan man få för mycket protein?", answer: "Mycket högt proteinintag (över 2,5-3 g/kg under längre tid) kan belasta njurarna hos sårbara personer. För friska personer är 1,5-2,0 g/kg säkert." },
      ],
    },
    "1rm": {
      slug: "1rm",
      title: "1RM kalkylator - uppskatta din maximala styrka",
      description: "Uppskatta ditt one-rep max (1RM) utifrån en vikt och antal repetitioner. Se även träningsvikter vid olika procent.",
      metaTitle: "1RM kalkylator - Beräkna ditt one-rep max",
      metaDescription: "Gratis 1RM-kalkylator. Uppskatta ditt maximala lyft (one-rep max) utifrån vikt och repetitioner, med Epley- och Brzycki-formlerna. Se träningsvikter i procent.",
      keywords: ["1rm kalkylator", "one rep max", "maximal styrka", "styrketräning vikt", "epley brzycki"],
      ogTitle: "1RM kalkylator - Uppskatta din maximala styrka",
      ogDescription: "Uppskatta ditt one-rep max utifrån en vikt och antal repetitioner.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "1RM kalkylator",
      schemaDescription: "Uppskatta one-rep max (1RM) utifrån vikt och repetitioner med Epley- och Brzycki-formlerna.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Vad är 1RM?", answer: "1RM (one-rep max) är den tyngsta vikt du kan lyfta en gång med korrekt teknik. Det används i styrketräning för att sätta träningsvikter som en procent av ditt maximum." },
        { question: "Hur beräknas 1RM?", answer: "Kalkylatorn uppskattar ditt 1RM utifrån en vikt och antalet repetitioner du klarar, som ett genomsnitt av Epley-formeln (vikt × (1 + reps/30)) och Brzycki-formeln (vikt × 36/(37 − reps))." },
        { question: "Hur exakt är uppskattningen?", answer: "Uppskattningen är mest exakt vid upp till cirka 10 repetitioner. Vid många repetitioner blir den mindre exakt, eftersom uthållighet och teknik spelar större roll." },
      ],
    },
    "ohm": {
      slug: "ohm",
      title: "Ohms lag kalkylator - spänning, ström, resistans och effekt",
      description: "Beräkna spänning, ström, resistans eller effekt med Ohms lag. Ange två värden och få resten.",
      metaTitle: "Ohms lag kalkylator - Spänning, ström, resistans, effekt",
      metaDescription: "Gratis Ohms lag kalkylator. Beräkna spänning (V), ström (A), resistans (Ω) och effekt (W). Ange två värden och få de övriga. V = I × R, P = V × I.",
      keywords: ["ohms lag kalkylator", "beräkna spänning", "beräkna ström", "beräkna resistans", "watt kalkylator", "effekt kalkylator"],
      ogTitle: "Ohms lag kalkylator - Spänning, ström, resistans och effekt",
      ogDescription: "Beräkna spänning, ström, resistans eller effekt med Ohms lag.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Ohms lag kalkylator",
      schemaDescription: "Beräkna spänning, ström, resistans och effekt med Ohms lag.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Vad är Ohms lag?", answer: "Ohms lag säger att spänning = ström × resistans (V = I × R). Känner du till två av de tre storheterna kan du beräkna den tredje." },
        { question: "Hur beräknar jag effekt (watt)?", answer: "Effekt beräknas som P = V × I, alltså spänning gånger ström. Den kan även skrivas P = I² × R eller P = V² / R. Kalkylatorn visar effekten automatiskt." },
        { question: "Vilka enheter används?", answer: "Spänning mäts i volt (V), ström i ampere (A), resistans i ohm (Ω) och effekt i watt (W)." },
      ],
    },
    "loenstigning": {
      slug: "loenstigning",
      title: "Löneökning i procent - beräkna din löneförhöjning",
      description: "Beräkna den procentuella ändringen mellan din gamla och nya lön. Se ökningen i både procent och kronor.",
      metaTitle: "Löneökning i procent - Beräkna din löneförhöjning",
      metaDescription: "Gratis kalkylator för löneökning. Ange gammal och ny lön och se ökningen i procent och kronor. Fungerar med tim-, månads- och årslön.",
      keywords: ["löneökning procent", "beräkna löneökning", "löneförhöjning procent", "procentuell löneökning", "löneförhandling"],
      ogTitle: "Löneökning i procent - Beräkna din löneförhöjning",
      ogDescription: "Beräkna den procentuella ändringen mellan din gamla och nya lön.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Löneökning kalkylator",
      schemaDescription: "Beräkna den procentuella ändringen mellan två löner.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hur beräknar jag en löneökning i procent?", answer: "Dra bort den gamla lönen från den nya och dela med den gamla lönen: (ny − gammal) / gammal × 100. Går lönen från 30 000 till 33 000 kr är det en ökning på 10 %." },
        { question: "Kan jag använda den för timlön?", answer: "Ja. Kalkylatorn fungerar med timlön, månadslön och årslön — använd bara samma enhet i båda fälten." },
        { question: "Är beloppet före eller efter skatt?", answer: "Beräkningen använder bruttolön (före skatt). Den procentuella ökningen är densamma oavsett om du räknar i brutto eller netto, men kronbeloppet är brutto." },
      ],
    },
    "aegloesning": {
      slug: "aegloesning",
      title: "Ägglossningskalkylator - hitta dina fertila dagar",
      description: "Beräkna när du har ägglossning och när ditt fertila fönster är, utifrån din senaste mens och cykellängd.",
      metaTitle: "Beräkna ägglossning och fertila dagar",
      metaDescription: "Gratis ägglossningskalkylator. Hitta dina fertila dagar och din ägglossning utifrån senaste mens och cykellängd. Se även när nästa mens förväntas.",
      keywords: ["ägglossningskalkylator", "fertila dagar", "beräkna ägglossning", "ägglossning kalkylator", "fertilitetskalkylator"],
      ogTitle: "Ägglossningskalkylator - Hitta dina fertila dagar",
      ogDescription: "Beräkna när du har ägglossning och när ditt fertila fönster är.",
      category: "Familj",
      breadcrumbCategory: "Familj",
      breadcrumbCategoryHref: "/kategori/familie",
      schemaName: "Ägglossningskalkylator",
      schemaDescription: "Beräkna ägglossning och fertilt fönster utifrån senaste mens och cykellängd.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "När har man ägglossning?", answer: "Ägglossningen sker vanligtvis omkring 14 dagar före nästa mens. Vid en 28-dagarscykel är det cirka dag 14, men det varierar med cykellängden." },
        { question: "Vad är det fertila fönstret?", answer: "Det fertila fönstret är de dagar då du har störst chans att bli gravid — cirka fem dagar före ägglossning plus själva ägglossningsdagen, eftersom spermier kan överleva upp till 5 dagar." },
        { question: "Är kalkylatorn säker som preventivmedel?", answer: "Nej. Kalkylatorn är en uppskattning för familjeplanering och bör inte användas som preventivmedel, eftersom cykler varierar från månad till månad." },
      ],
    },
    "planetvaegt": {
      slug: "planetvaegt",
      title: "Din vikt på planeterna",
      description: "Se hur mycket du skulle väga på Månen, Mars, Jupiter och de andra planeterna. Ange din vikt på Jorden.",
      metaTitle: "Din vikt på planeterna - Hur mycket väger du på Mars?",
      metaDescription: "Gratis kalkylator: se din vikt på Månen, Mars, Jupiter och alla planeterna. Ange din vikt på Jorden. Rolig och lärorik om gravitation för barn och skola.",
      keywords: ["vikt på planeterna", "vikt på månen", "vikt på mars", "gravitation kalkylator", "vikt på jupiter"],
      ogTitle: "Din vikt på planeterna",
      ogDescription: "Se hur mycket du skulle väga på Månen, Mars, Jupiter och de andra planeterna.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Vikt på planeterna kalkylator",
      schemaDescription: "Beräkna din vikt på Månen, Solen och planeterna utifrån din vikt på Jorden.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Varför väger man olika på planeterna?", answer: "Vikt är den kraft som gravitationen drar i dig med, och gravitationen är olika på varje planet. Din massa är densamma, men vikten ändras med gravitationen." },
        { question: "Hur mycket väger man på Månen?", answer: "På Månen väger du cirka en sjättedel (16,6 %) av din vikt på Jorden. En person på 75 kg väger runt 12,5 kg på Månen." },
        { question: "Var skulle man väga mest?", answer: "Av planeterna väger du mest på Jupiter — mer än det dubbla mot på Jorden. På Solen (som är en stjärna) skulle du väga nästan 28 gånger så mycket." },
      ],
    },
    "idealvaegt": {
      slug: "idealvaegt",
      title: "Idealvikt för vuxna",
      description: "Beräkna din idealvikt utifrån längd och kön. Devines och Hamwis formel ger var sitt tal, och du ser dem båda sida vid sida.",
      metaTitle: `Idealvikt: ${idealvaegtKgSe(rundIdealvaegt(idealvaegtMand.gennemsnit))} kg vid ${IDEALVAEGT_CM} cm`,
      metaDescription: `Gratis idealviktkalkylator. Beräkna din idealvikt utifrån längd och kön med Devines (1974) och Hamwis (1964) formel. Vid ${IDEALVAEGT_CM} cm: man ${idealvaegtKgSe(rundIdealvaegt(idealvaegtMand.gennemsnit))} kg, kvinna ${idealvaegtKgSe(rundIdealvaegt(idealvaegtKvinde.gennemsnit))} kg.`,
      keywords: ["idealvikt", "idealvikt kalkylator", "idealvikt kvinna", "idealvikt man", "idealvikt män", "devine formel", "hamwi formel", "viktsintervall"],
      ogTitle: `Idealvikt: ${idealvaegtKgSe(rundIdealvaegt(idealvaegtMand.gennemsnit))} kg vid ${IDEALVAEGT_CM} cm`,
      ogDescription: "Beräkna din idealvikt med Devines och Hamwis formel och se WHO:s BMI-intervall för din längd.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Idealviktkalkylator",
      schemaDescription: "Beräkna din idealvikt utifrån längd och kön med Devines och Hamwis publicerade formler.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Vad är idealvikt?", answer: "Idealvikt (IBW) är en uppskattning av den vikt som är förknippad med lägst dödlighet för en person av en given längd. Den utvecklades 1964 och 1974 för att dosera medicin efter kroppens storlek, inte som ett bantmål." },
        { question: `Hur mycket är min idealvikt om jag är ${IDEALVAEGT_CM} cm lång?`, answer: `Som man väger du ${idealvaegtKgSe(rundIdealvaegt(idealvaegtMand.devine))} kg enligt Devines formel och ${idealvaegtKgSe(rundIdealvaegt(idealvaegtMand.hamwi))} kg enligt Hamwis — ett intervall på ${idealvaegtKgSe(rundIdealvaegt(idealvaegtMand.spredning))} kg. Som kvinna är de ${idealvaegtKgSe(rundIdealvaegt(idealvaegtKvinde.devine))} kg och ${idealvaegtKgSe(rundIdealvaegt(idealvaegtKvinde.hamwi))} kg. WHO:s normalviktsband (BMI 18,5-24,9) motsvarar för en man på ${IDEALVAEGT_CM} cm ${idealvaegtKgSe(idealvaegtNormal.min ?? 0)}-${idealvaegtKgSe(idealvaegtNormal.max ?? 0)} kg.` },
        { question: "Varför ger Devine och Hamwi två olika tal?", answer: "De är två oberoende formler från 1964 respektive 1974. De är linjära och använder olika grundvärden och lutningar, så de avviker allt mer ju längre från 152 cm, de är byggda kring. Därför visar kalkylatorn båda talen och deras medelvärde i stället för att peka ut ett." },
        { question: "Är idealvikt samma sak som BMI?", answer: "Nej. BMI räknar förhållandet mellan din vikt och din längd, så det beror på den vikt du har. Idealvikten räknar bara längd och kön och bortser alltså från vad du väger nu. De två kan därför peka i var sin riktning." },
      ],
    },
    "rumfang": {
      slug: "rumfang",
      title: "Volymberäknare",
      description: `Beräkna volym i m³ och liter för låda, cylinder, sfär, kon och pyramid. Alla mått skrivs i meter, och kalkylatorn använder diameter — inte radie.`,
      metaTitle: `Volymberäknare: cylinder med d = 1 m och h = 2 m är ${RUMFANG_TEKST_SE.cylinder} m³`,
      metaDescription: `Gratis volymberäknare. Beräkna volym av låda, cylinder, sfär, kon och pyramid i m³ och liter. Cylinder d = 1 m, h = 2 m: ${RUMFANG_TEKST_SE.cylinder} m³ = ${RUMFANG_TEKST_SE.cylinderLiter} liter.`,
      keywords: ["volymberäknare", "beräkna volym", "volym cylinder", "volym låda", "volym sfär", "volym formel", "volym liter"],
      ogTitle: `Volymberäknare: cylinder med d = 1 m och h = 2 m är ${RUMFANG_TEKST_SE.cylinder} m³`,
      ogDescription: "Beräkna volym i m³ och liter för låda, cylinder, sfär, kon och pyramid.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Volymberäknare",
      schemaDescription: "Beräkna volym i m³ och liter för låda, cylinder, sfär, kon och pyramid.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur beräknar man volym?", answer: `Det beror på formen. Låda är längd × bredd × höjd, cylinder är π × (diameter ÷ 2)² × höjd, sfär är (4 ÷ 3) × π × (diameter ÷ 2)³, kon är (1 ÷ 3) × π × (diameter ÷ 2)² × höjd, och pyramid är (1 ÷ 3) × grundside² × höjd.` },
        { question: "Vad är volymen av en cylinder med diameter 1 meter och höjd 2 meter?", answer: `Cylinderns basarea är π × (1 ÷ 2)² = ${RUMFANG_TEKST_SE.cylinderAreal} m². Multiplicera med höjden 2 m, så får du ${RUMFANG_TEKST_SE.cylinder} m³ — alltså ${RUMFANG_TEKST_SE.cylinderLiter} liter.` },
        { question: "Varför ska jag använda diameter och inte radie?", answer: "Eftersom det är felet som fyrdubblar svaret. Om du mätt 20 cm på tvären och skriver 20 som radie får du fyra gånger så stor volym. Kalkylatorn tar därför diameter direkt." },
        { question: "Hur många liter går det på en kubikmeter?", answer: `1 m³ = ${LITER_PR_KUBIKMETER} liter, eftersom en kubikmeter är 100 cm × 100 cm × 100 cm = 1.000.000 cm³ och det går 1.000 cm³ på litern. Kalkylatorn visar därför båda talen från samma beräkning.` },
        { question: "Hur räknar man ut volym i Excel?", answer: "Lådans volym är bara =A1*B1*C1. Cylinderns är =PI()*(A1/2)^2*B1, där A1 är diametern och B1 höjden i meter. Sfärens är =4/3*PI()*(A1/2)^3." },
        { question: "Vad är skillnaden mellan area och volym?", answer: "Area är ytan storlek i m² — det är vad /kvadratmeterkalkylatorn räknar. Volym är utrymmet innanför kroppen i m³. En låda på 2 × 1 × 0,5 m har en area på 2 m² (golvet) och en volym på 1 m³." },
      ],
    },
    "areal": {
      slug: "areal",
      title: "Areaberäknare",
      description: `Beräkna arean i m² och cm² för cirkel, triangel, rektangel, kvadrat, trapets, parallellogram och romb. Alla mått skrivs i meter, och kalkylatorn använder diameter — inte radie.`,
      metaTitle: `Areaberäknare: trapets med sidor 2 och 4 m = ${AREAL_TEKST_SE.trapez} m²`,
      metaDescription: `Beräkna area av cirkel, triangel, rektangel, kvadrat, trapets, parallellogram och romb i m² och cm². Cirkel med diameter 1 m: ${AREAL_TEKST_SE.cirkel} m² = ${AREAL_TEKST_SE.cirkelCm} cm².`,
      keywords: ["areaberäknare", "beräkna area", "area cirkel", "area triangel", "area rektangel", "area formel", "area trapets", "area parallellogram", "area romb"],
      ogTitle: `Areaberäknare: trapets med sidor 2 och 4 m = ${AREAL_TEKST_SE.trapez} m²`,
      ogDescription: "Beräkna arean i m² och cm² för cirkel, triangel, rektangel, kvadrat, trapets, parallellogram och romb.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Areaberäknare",
      schemaDescription: "Beräkna arean i m² och cm² för cirkel, triangel, rektangel, kvadrat, trapets, parallellogram och romb.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur beräknar man area?", answer: "Det beror på formen. Cirkel är π × (diameter ÷ 2)², triangel är (baslinje × höjd) ÷ 2, rektangel är längd × bredd, kvadrat är sida × sida, trapets är ((a + b) ÷ 2) × höjd, parallellogram är baslinje × höjd, och romb är (d1 × d2) ÷ 2." },
        { question: "Vad är arean av en cirkel med diameter 1 meter?", answer: `Radien är 0,5 m, så arean är π × 0,5² = ${AREAL_TEKST_SE.cirkel} m² — alltså ${AREAL_TEKST_SE.cirkelCm} cm². Kalkylatorn halverar diametern själv, så du skriver bara 1.` },
        { question: "Varför ska jag använda diameter och inte radie?", answer: "Eftersom det är felet som fyrdubblar svaret. Mäter du 20 cm på tvären och skriver 20 som radie blir arean fyra gånger för stor — kvadraten i πr² gör felet fyrdubbelt. Kalkylatorn tar därför diameter direkt." },
        { question: "Hur räknar man arean av en triangel?", answer: "Arean av en triangel är (baslinje × höjd) ÷ 2 — alltså halva en rektangel med samma baslinje och höjd. En triangel med baslinje 2 m och höjd 3 m har arean 3 m²." },
        { question: "Vad är skillnaden mellan area och volym?", answer: "Area är ytans storlek i m² — golvet, väggen, tomten. Volym är utrymmet innanför kroppen i m³ — det räknar /rumfang. En låda på 2 × 1 × 0,5 m har 2 m² golv men bara 1 m³ volym." },
        { question: "Hur många cm² går det på en m²?", answer: `1 m² = ${AREAL_TEKST_SE.cmPrM2} cm², eftersom 1 m är 100 cm och 100 × 100 = ${AREAL_TEKST_SE.cmPrM2}. Kalkylatorn visar därför båda enheterna från samma beräkning.` },
        { question: "Hur räknar man area i Excel?", answer: "Rektangel: =A1*B1. Cirkel: =PI()*(A1/2)^2, där A1 är diametern. Triangel: =A1*B1/2. Trapets: =(A1+B1)/2*C1, där A1 och B1 är de parallella sidorna och C1 höjden." },
        { question: "Vad är skillnaden mellan en parallellogram och en rektangel?", answer: "De har samma formel — baslinje × höjd — men i en parallellogram står sidorna snett, så höjden är det vinkelräta avståndet mellan de två baslinjerna, inte sidlängden. Mäter du sidlängden i stället för höjden blir arean för stor." },
      ],
    },
    "omkreds": {
      slug: "omkreds",
      title: "Omkretsberäknare",
      description: `Beräkna omkretsen i m och cm för cirkel, kvadrat, rektangel, triangel, trapets, parallellogram och romb. Alla mått skrivs i meter.`,
      metaTitle: `Omkretsberäknare: cirkel med diameter 1 m = ${OMKREDS_TEKST_SE.cirkel} m`,
      metaDescription: `Beräkna omkrets av cirkel, triangel, rektangel och månghörningar i m och cm. Cirkel med diameter 1 m är ${OMKREDS_TEKST_SE.cirkel} m = ${OMKREDS_TEKST_SE.cirkelCm} cm.`,
      keywords: ["omkretsberäknare", "beräkna omkrets", "omkrets cirkel", "omkrets triangel", "omkrets rektangel", "omkrets formel", "omkrets kvadrat", "omkrets romb", "omkrets diameter"],
      ogTitle: `Omkretsberäknare: cirkel med diameter 1 m = ${OMKREDS_TEKST_SE.cirkel} m`,
      ogDescription: "Beräkna omkretsen i m och cm för cirkel, triangel, rektangel och månghörningar.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Omkretsberäknare",
      schemaDescription: "Beräkna omkretsen i m och cm för cirkel, kvadrat, rektangel, triangel, trapets, parallellogram och romb.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur beräknar man omkrets?", answer: "Det beror på formen. Cirkel är π × diameter, kvadrat är 4 × sida, rektangel är 2 × (längd + bredd), triangel är a + b + c, trapets är a + b + c + d, parallellogram är 2 × (a + b), och romb är 4 × sida." },
        { question: "Vad är omkretsen av en cirkel med diameter 1 meter?", answer: `Omkretsen är π × 1 = ${OMKREDS_TEKST_SE.cirkel} m, alltså ${OMKREDS_TEKST_SE.cirkelCm} cm. Kalkylatorn multiplicerar diametern med π, så du skriver bara 1.` },
        { question: "Varför ska jag använda diameter och inte radie?", answer: "Eftersom radien ger halva svaret. Omkretsen är 2 × π × radie = π × diameter. Skriver du radien i diameterfältet blir omkretsen hälften så stor som den ska vara." },
        { question: "Hur räknar man omkretsen av en triangel?", answer: "Du lägger ihop de tre sidorna: a + b + c. En triangel med sidorna 3, 4 och 5 m har omkretsen 12 m. Det gäller alla trianglar — även den rätvinkliga — eftersom omkretsen bara är kanten runt." },
        { question: "Hur räknar man omkretsen av en rektangel?", answer: `Du lägger ihop längden och bredden och multiplicerar med 2, eftersom det finns två av varje: 2 × (längd + bredd). En rektangel på 2 × 3 m har omkretsen ${OMKREDS_TEKST_SE.rektangel} m.` },
        { question: "Vad är skillnaden mellan area och omkrets?", answer: "Omkrets är längden av kanten runt figuren, mätt i meter. Area är ytans storlek innanför, mätt i m² — det räknar /areal. Två figurer kan ha samma omkrets och olika area: en kvadrat på 2 × 2 m och en rektangel på 1 × 3 m har båda omkretsen 8 m." },
        { question: "Hur räknar man omkrets i Excel?", answer: "Cirkel: =PI()*A1, där A1 är diametern. Rektangel: =2*(A1+B1). Kvadrat: =4*A1. Triangel: =A1+B1+C1. Trapets: =A1+B1+C1+D1, där varje cell är en sida." },
        { question: "Vad är skillnaden mellan omkrets och diameter?", answer: "Diametern är den raka linjen tvärs över cirkeln genom mitten. Omkretsen är kanten hela vägen runt, och den är π ≈ 3,14 gånger så lång som diametern. Mäter du diametern till 10 cm är omkretsen ca 31,4 cm." },
      ],
    },
    "retvinklet-trekant": {
      slug: "retvinklet-trekant",
      title: "Rätvinklig triangel: hypotenusa och vinklar",
      description: `Fyll i två av sidorna i en rätvinklig triangel och få den tredje sidan, de två spetsiga vinklarna, arean och omkretsen. Kateterna 3 och 4 m ger hypotenusan ${RETVINKLET_TEKST_SE.c} m.`,
      metaTitle: `Rätvinklig triangel: 3 och 4 m ger hypotenusan ${RETVINKLET_TEKST_SE.c} m`,
      metaDescription: `Beräkna hypotenusa, katet, vinklar, area och omkrets i en rätvinklig triangel. Kateterna 3 och 4 m ger hypotenusan ${RETVINKLET_TEKST_SE.c} m och arean ${RETVINKLET_TEKST_SE.areal} m².`,
      keywords: ["rätvinklig triangel", "pythagoras", "hypotenusa kalkylator", "rätvinklig triangel kalkylator", "pythagoras sats", "beräkna hypotenusa", "rätvinklig triangel vinklar", "katet kalkylator"],
      ogTitle: `Rätvinklig triangel: 3 och 4 m ger hypotenusan ${RETVINKLET_TEKST_SE.c} m`,
      ogDescription: `Fyll i två sidor och se den tredje sidan, vinklarna, arean och omkretsen.`,
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Rätvinklig triangel-kalkylator",
      schemaDescription: "Beräkna hypotenusa, katet, vinklar, area och omkrets i en rätvinklig triangel med Pythagoras sats.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur beräknar man hypotenusan i en rätvinklig triangel?", answer: `Hypotenusan är c = √(a² + b²), där a och b är de två kateterna. Är kateterna 3 och 4 m blir det √(9 + 16) = √25 = ${RETVINKLET_TEKST_SE.c} m. Hypotenusan är alltid den längsta sidan och ligger mittemot den räta vinkeln.` },
        { question: "Hur hittar man en katet när man känner hypotenusan?", answer: "Då subtraherar du i stället den kända kateten: a = √(c² − b²). Känner du hypotenusan 5 m och kateten 4 m blir den andra kateten √(25 − 16) = √9 = 3 m. Det är samma formel som hypotenuseformeln, bara omvänd." },
        { question: "Hur räknar man ut vinklarna?", answer: `De två spetsiga vinklarna hittas med tangens: A = tan⁻¹(a ÷ b) och B = 90° − A. I 3-4-5-triangeln är A = tan⁻¹(3 ÷ 4) = ${RETVINKLET_TEKST_SE.vinkelA}° och B = ${RETVINKLET_TEKST_SE.vinkelB}°. Den tredje vinkeln är alltid 90°, och de två spetsiga summerar till 90°.` },
        { question: "Vad är arean av en rätvinklig triangel?", answer: `Arean är (a × b) ÷ 2 — alltså halva rektangeln med de två kateterna som sidor. Med kateterna 3 och 4 m blir arean (3 × 4) ÷ 2 = ${RETVINKLET_TEKST_SE.areal} m². Det är samma formel som /areal använder för en triangel.` },
        { question: "Vad är skillnaden mellan en katet och hypotenusan?", answer: "Hypotenusan är den längsta sidan och ligger mittemot den räta vinkeln. De två andra sidorna kallas kateter, och de möts i den räta vinkeln. Byter du plats på dem och skriver en katet i hypotenusfältet blir svaret fel — därför räknar verktyget ut den sida du lämnade tom." },
        { question: "Vad är Pythagoras sats?", answer: "Den säger att a² + b² = c² i varje rätvinklig triangel: summan av kvadraterna på de två kateterna är lika med kvadraten på hypotenusan. Är sidorna 3 och 4 är 3² + 4² = 9 + 16 = 25, och 5² = 25 — därför är hypotenusan 5." },
        { question: "Hur räknar man Pythagoras i Excel?", answer: "Hypotenusan: =KVROT(A1^2+B1^2) med kateterna i A1 och B1. En katet: =KVROT(C1^2-B1^2). Vinkeln A i grader: =GRADER(ARCTAN(A1/B1)). I engelska Excel heter funktionerna SQRT, DEGREES och ATAN." },
        { question: "Vilka sidor kan kalkylatorn räkna ut?", answer: "Du fyller i två av de tre sidorna, och kalkylatorn räknar ut den tredje — oavsett om det är hypotenusan eller en katet. Fyller du i alla tre kontrollerar den att de stämmer med a² + b² = c² och säger till om de inte gör det." },
      ],
    },
    "hundealder": {
      slug: "hundealder",
      title: "Hundår till människoår",
      description: `Hur gammal är din hund i människoår? Skriv åldern och välj hundens storlek, och se svaret med AVMA:s metod: 15 människoår första året, 9 det andra, och 4-7 per år därefter.`,
      metaTitle: `Hundår till människoår: 7 år = ${HUNDEALDER_TEKST_SE.syvAarMellem} (mellanstor)`,
      metaDescription: `Omvandla hundår till människoår. En mellanstor hund på ${HUNDEALDER_TEKST_SE.eksempelAar} år är ${HUNDEALDER_TEKST_SE.eksempelMenneske} människoår; en stor hund på 10 år är ${HUNDEALDER_TEKST_SE.tiAarStor}, en liten är ${HUNDEALDER_TEKST_SE.tiAarLille}.`,
      keywords: ["hundår", "hundår till människoår", "hur gammal är min hund", "hund alder i människoår", "hundålder", "hundens ålder", "kalkylator alder hund", "beräkna hundår"],
      ogTitle: `Hundår till människoår: 7 år = ${HUNDEALDER_TEKST_SE.syvAarMellem} (mellanstor)`,
      ogDescription: `Skriv hundens ålder och storlek, och se hur gammal den är i människoår med AVMA:s metod.`,
      category: "Praktiskt",
      breadcrumbCategory: "Praktiskt",
      breadcrumbCategoryHref: "/kategori/praktisk",
      schemaName: "Hundåldersberäknare",
      schemaDescription: "Omvandla hundår till människoår med AVMA:s storleksjusterade metod: 15 + 9, därefter 4-7 per år.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur räknar man hundår till människoår?", answer: `Det första hundåret är ca 15 människoår, det andra lägger till 9, så en hund på två år är 24 människoår. Därefter lägger varje år till 4 människoår för en liten hund, 5 för en mellanstor, 6 för en stor och 7 för en jättehund. En mellanstor hund på ${HUNDEALDER_TEKST_SE.eksempelAar} år är alltså ${HUNDEALDER_TEKST_SE.eksempelRegnestykke} människoår.` },
        { question: "Är en hund på 7 år 49 i människoår?", answer: "Bara om den är mellanstor. 15 + 9 + 5 × 5 = 49 för en hund på 10-25 kg. Är den liten (under 10 kg) blir den 44, är den stor (25-45 kg) 54, och är den jättehund (över 45 kg) 59 — storleken avgör takten efter det andra året." },
        { question: "Varför är 7-regeln fel?", answer: "Därför att en hund inte åldras jämnt. En ettårig hund är redan färdigvuxen och könsmogen — närmast en tonåring på 15, inte ett barn på 7. Regeln missar också storleksskillnaden: en stor hund på 10 år är 72 människoår, en liten hund på 10 år bara 56." },
        { question: "Hur gammal är en stor hund på 10 år i människoår?", answer: `En stor hund (25-45 kg) på 10 år är ${HUNDEALDER_TEKST_SE.tiAarStor} människoår enligt AVMA:s tabell. En jättehund (över 45 kg) i samma ålder är ${HUNDEALDER_TEKST_SE.tiAarKaempe}, medan en liten hund bara är ${HUNDEALDER_TEKST_SE.tiAarLille}.` },
        { question: "När är en hund senior?", answer: "Små och mellanstora hundar räknas som seniorer vid 7 år, stora hundar vid 6 och jättehundar redan vid 5. Gränsen följer AVMA:s tumregel: stora raser lever kortare och åldras snabbare efter de första åren." },
        { question: "Hur många människoår är ett hundår?", answer: "Det finns inget enda tal. Det första hundåret är ca 15 människoår, det andra ca 9, och därefter 4-7 beroende på storleken. Därför kan man inte multiplicera med ett fast tal — kalkylatorn räknar de tre leden var för sig." },
        { question: "Vad gäller om hunden är under två år?", answer: "Då är de två första leden linjära: en valp på ett halvt år är 15 × 0,5 = 7,5 människoår, och en hund på ett och ett halvt år är 15 + 9 × 0,5 = 19,5. Det är samma interpolation som de publicerade tabellerna använder mellan hela år." },
        { question: "Gäller metoden även katter?", answer: "Nej. Katter följer 15 människoår första året, 9 det andra, och därefter 4 per år — utan storleksuppdelning, eftersom kattraser inte varierar i storlek på samma sätt som hundar." },
      ],
    },
    "soevnbehov": {
      slug: "soevnbehov",
      title: "Sömnbehov",
      description: `Hur mycket sömn behöver du? Se den rekommenderade sömnen för din ålder — en ${SOEVN_EKSEMPEL.aar}-åring behöver ${soevnInterval(SOEVN_EKSEMPEL)} timmar, ett skolbarn 9-12 och en vuxen 7-9.`,
      metaTitle: `Sömnbehov: en ${SOEVN_EKSEMPEL.aar}-åring bör sova ${soevnInterval(SOEVN_EKSEMPEL)} timmar`,
      metaDescription: `Hur mycket sömn behöver du? Se rekommendationen för din ålder: en ${SOEVN_EKSEMPEL.aar}-åring ${soevnInterval(SOEVN_EKSEMPEL)} timmar, ett skolbarn 9-12. Källa: Sleep Foundation.`,
      keywords: ["sömnbehov", "hur mycket sömn behöver man", "sömnbehov barn", "sömn per ålder", "sömnkalkylator", "hur många timmar sömn", "sömnbehov vuxen"],
      ogTitle: `Sömnbehov: en ${SOEVN_EKSEMPEL.aar}-åring bör sova ${soevnInterval(SOEVN_EKSEMPEL)} timmar`,
      ogDescription: "Ange din ålder och se hur mycket sömn du behöver enligt rekommendationerna från Sleep Foundation.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Sömnbehovsberäknare",
      schemaDescription: "Se hur mycket sömn du behöver, och när du bör gå och lägga dig, utifrån din ålder och sömncykler på 90 minuter.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hur mycket sömn behöver man?", answer: "Det beror på åldern. Bebisar sover 14-17 timmar per dygn, spädbarn 12-16, småbarn 11-14, förskolebarn 10-13, skolbarn 9-12 och tonåringar 8-10. Vuxna behöver 7-9 timmar. Rekommendationerna kommer från American Academy of Sleep Medicine, återgivna av Sleep Foundation." },
        { question: "Hur mycket sömn behöver en 13-åring?", answer: soevnbehovFaqSvar(13, "se") },
        { question: "Hur mycket sömn behöver en 15-åring?", answer: soevnbehovFaqSvar(15, "se") },
        { question: "Hur mycket sömn behöver ett skolbarn?", answer: soevnbehovFaqSvar(9, "se") },
        { question: "Hur mycket sömn behöver en vuxen?", answer: `${soevnbehovFaqSvar(40, "se")} De flesta vuxna behöver minst 7 timmar; sover du mindre påverkas koncentration, humör och immunförsvar.` },
        { question: "Räcker 6 timmars sömn?", answer: "Nej, inte för de flesta vuxna. Rekommendationen är minst 7 timmar, och 7-9 timmar är det vanliga behovet. Återkommande sömnbrist kopplas till bland annat nedsatt immunförsvar, sämre koncentration och högre risk för hjärt- och kärlsjukdom." },
        { question: "När bör jag gå och lägga mig om jag ska upp kl. 07:00?", answer: "Sömnen rör sig i cykler på cirka 90 minuter. Räknar man bakåt från 07:00 i hela cykler och med cirka 15 minuter för att somna, ligger läggdags runt 21:45 (6 cykler), 23:15 (5) och 00:45 (4). Välj den som passar dig." },
        { question: "Hur många sömncykler har man per natt?", answer: "De flesta har 4-6 cykler per natt, var och en på cirka 90 minuter. Det motsvarar 6-9 timmars sömn. Vaknar du mitt i en cykel känns det ofta som att bli väckt mitt i en dröm." },
      ],
    },
    "koffein": {
      slug: "koffein",
      title: "Koffein",
      description: `Hur mycket koffein får du per dag? Se koffeinet i kaffe, te, cola, energidryck och choklad — och jämför med EFSA:s rekommenderade gränser. En filterkaffe på 200 ml ger cirka ${koffeinBeregning([{ kilde: "filterkaffe", gram: 200 }], "voksen").totalMg} mg.`,
      metaTitle: `Koffeinkalkylator: ${koffeinBeregning([{ kilde: "filterkaffe", gram: 200 }], "voksen").totalMg} mg i en filterkaffe`,
      metaDescription: `Hur mycket koffein får du per dag? Se koffeinet i kaffe, te, cola, energidryck och choklad. Jämför med EFSA: 400 mg vuxna, 200 mg gravida.`,
      keywords: ["koffein", "koffeinkalkylator", "hur mycket koffein", "koffein i kaffe", "koffein i cola", "koffein gräns", "koffein gravid", "koffein i energidryck"],
      ogTitle: `Koffeinkalkylator: ${koffeinBeregning([{ kilde: "filterkaffe", gram: 200 }], "voksen").totalMg} mg i en filterkaffe`,
      ogDescription: "Se hur mycket koffein du får per dag från kaffe, te, cola, energidryck och choklad. Jämför med EFSA:s rekommenderade gränser.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Koffeinkalkylator",
      schemaDescription: "Räkna ditt dagliga koffeintag från kaffe, te, cola, energidryck och choklad. Jämför med EFSA:s rekommenderade gränser.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hur mycket koffein finns det i en kopp kaffe?", answer: "En filterkaffe på 200 ml ger cirka 90 mg koffein, en espresso på 60 ml ger cirka 80 mg. Koffeinen varierar med kaffesort, bryggning och storlek." },
        { question: "Hur mycket koffein finns det i en cola?", answer: "En cola på 355 ml ger cirka 40 mg koffein. Det är cirka hälften av en filterkaffe." },
        { question: "Hur mycket koffein finns det i en energidryck?", answer: "En energidryck på 250 ml ger cirka 80 mg koffein — det motsvarar en espresso. EFSA rekommenderar högst 200 mg i en endos." },
        { question: "Hur mycket koffein får jag ha per dag?", answer: koffeinFaqSvar("voksen", "se") },
        { question: "Hur mycket koffein får en gravid ha?", answer: koffeinFaqSvar("gravid", "se") },
        { question: "Hur mycket koffein finns det i choklad?", answer: "50 g mörk choklad ger cirka 25 mg koffein, 50 g mjölkchoklad ger cirka 10 mg. Det är mindre än i kaffe, men det räcker ihop." },
        { question: "Hur mycket koffein finns det i te?", answer: "En kopp svart te på 220 ml ger cirka 50 mg koffein, grönt te ger cirka 26 mg. Te har mindre koffein än kaffe, men mer än cola." },
        { question: "När påverkar koffein sömnen?", answer: "EFSA skriver att en endos på 100 mg kan påverka sömnen, särskilt när den intas nära läggdags. Koffein har en halveringstid på cirka 4-6 timmar." },
      ],
    },
    "laantype": {
      slug: "laantype",
      title: "Annuitetslån: serielån eller stående lån?",
      description: `Jämför de tre lånetyperna på samma belopp, ränta och löptid. Serielånet på ${LAANETYPE_TEKST_SE.hovedstol} kr. över ${LAANETYPE_TEKST.loebetid} år till ${LAANETYPE_TEKST.aarligRente} % kostar ${LAANETYPE_TEKST_SE.forskelFoerste} kr. mer i månad 1, men sparar ${LAANETYPE_TEKST_SE.renteBesparelse} kr. i ränta.`,
      metaTitle: `Annuitetslån vs serielån: ${LAANETYPE_TEKST_SE.forskelFoerste} kr. dyrare i månad 1`,
      metaDescription: `Jämför annuitetslån, serielån och stående lån på ${LAANETYPE_TEKST_SE.hovedstol} kr. över ${LAANETYPE_TEKST.loebetid} år. Se första betalning, månadsamortisering och total ränta.`,
      keywords: ["serielån vs annuitetslån", "annuitetslån serielån", "serielån kalkylator", "stående lån", "annuitetslån kalkylator", "serielån formel", "skillnad annuitetslån serielån"],
      ogTitle: "Annuitetslån, serielån eller stående lån?",
      ogDescription: "Jämför de tre lånetyperna på samma belopp, ränta och löptid.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/ekonomi",
      schemaName: "Lånetypeberäknare",
      schemaDescription: "Jämför annuitetslån, serielån och stående lån på första betalning, månadsamortisering och total ränta.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Vad är skillnaden mellan annuitetslån och serielån?", answer: `Ett annuitetslån har konstant betalning: du betalar samma belopp varje månad, men i början går nästan allt till ränta och i slutet nästan allt till amortering. Ett serielån har konstant amortering: du amorterar samma belopp på kapitalet varje månad, medan räntan faller, så betalningen börjar hög och blir lägre. På ${LAANETYPE_TEKST_SE.hovedstol} kr. över ${LAANETYPE_TEKST.loebetid} år till ${LAANETYPE_TEKST.aarligRente} % är serielånets första betalning ${LAANETYPE_TEKST_SE.serielaanFoerste} kr. mot annuitetslånets ${LAANETYPE_TEKST_SE.annuitetYdelse} kr., och dess sista betalning är bara ${LAANETYPE_TEKST_SE.serielaanSidste} kr.` },
        { question: "Vilken lånetyp är billigast?", answer: `Serielånet är billigast över hela löptiden, eftersom skulden amorteras snabbare och mindre ränta löper på restskulden. På ${LAANETYPE_TEKST_SE.hovedstol} kr. över ${LAANETYPE_TEKST.loebetid} år till ${LAANETYPE_TEKST.aarligRente} % är den totala räntan lägre i serielånet än i annuitetslånet, men startbetalningen är ${LAANETYPE_TEKST_SE.forskelFoerste} kr. högre — och det är startbetalningen banken bedömer din betalningsförmåga på.` },
        { question: "När är serielånet billigare än annuitetslånet?", answer: `Serielånets betalning faller månad för månad medan annuitetslånets är konstant, så de två korsas. På ${LAANETYPE_TEKST_SE.hovedstol} kr. över ${LAANETYPE_TEKST.loebetid} år till ${LAANETYPE_TEKST.aarligRente} % är serielånet dyrare fram till månad ${LAANETYPE_TEKST.kryds} och billigare därefter. Korsmånaden beror på räntan och löptiden, så verktyget räknar den för dina egna siffror.` },
        { question: "Vad är skillnaden mellan stående lån och amorteringsfritt lån?", answer: `Det finns ingen skillnad i siffrorna — stående lån är bara det svenska namnet på ett amorteringsfritt lån. Du betalar enbart ränta under hela löptiden och kapitalet står oförändrat till den dag du löser lånet. På ${LAANETYPE_TEKST_SE.hovedstol} kr. över ${LAANETYPE_TEKST.loebetid} år till ${LAANETYPE_TEKST.aarligRente} % är betalningen ${LAANETYPE_TEKST_SE.staendeYdelse} kr. varje månad, men den totala räntan blir högst, eftersom räntan löper på hela beloppet hela vägen.` },
        { question: "Hur påverkar lånetypen mitt ränteavdrag?", answer: "Avdraget följer räntekostnaden, inte amorteringen. Ett annuitetslån har högst räntekostnad i början och ger därför störst avdrag de första åren. Serielånets räntekostnad faller från dag ett, så avdraget faller med den." },
      ],
    },
    "sparemaal": {
      slug: "sparemaal",
      title: "Sparmålskalkylator - hur mycket ska jag spara per månad?",
      description: "Beräkna hur mycket du behöver spara varje månad för att nå ditt sparmål inom ett visst antal år.",
      metaTitle: "Sparmålskalkylator - Hur mycket ska jag spara per månad?",
      metaDescription: "Gratis sparmålskalkylator. Ta reda på hur mycket du behöver spara varje månad för att nå ditt mål. Ange mål, antal år, ränta och startbelopp.",
      keywords: ["sparmål kalkylator", "hur mycket ska jag spara", "månadssparande", "sparmål", "spara kalkylator"],
      ogTitle: "Sparmålskalkylator - Hur mycket ska jag spara?",
      ogDescription: "Beräkna hur mycket du behöver spara varje månad för att nå ditt sparmål.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Sparmålskalkylator",
      schemaDescription: "Beräkna det månadssparande som krävs för att nå ett sparmål.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hur beräknar jag mitt månadssparande?", answer: "Ange ditt sparmål, antal år och en förväntad ränta. Kalkylatorn använder ränta-på-ränta-formeln och visar hur mycket du behöver sätta in varje månad för att nå målet." },
        { question: "Räknas ränta med?", answer: "Ja. Räntan läggs till månadsvis, så ju högre ränta och längre tid, desto mindre behöver du själv sätta in. Kalkylatorn visar hur mycket av målet som kommer från ränta." },
        { question: "Kan jag räkna med ett befintligt sparande?", answer: "Ja. Ange ditt nuvarande sparade belopp som startbelopp, så drar kalkylatorn av det — inklusive den ränta det själv hinner ge." },
      ],
    },
    "kropsfedt": {
      slug: "kropsfedt",
      title: "Kroppsfettprocent - beräkna med U.S. Navy-metoden",
      description: "Uppskatta din kroppsfettprocent utifrån dina kroppsmått. Ett mer nyanserat mått än BMI som skiljer mellan fett och muskler.",
      metaTitle: "Kroppsfettprocent kalkylator - U.S. Navy-metoden",
      metaDescription: "Gratis kalkylator för kroppsfettprocent. Uppskatta ditt kroppsfett utifrån längd, midja, hals (och höft) med U.S. Navy-metoden. Se om du är på en hälsosam nivå.",
      keywords: ["kroppsfettprocent", "beräkna kroppsfett", "fettprocent kalkylator", "body fat kalkylator", "navy metoden"],
      ogTitle: "Kroppsfettprocent - Beräkna med U.S. Navy-metoden",
      ogDescription: "Uppskatta din kroppsfettprocent utifrån dina kroppsmått.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kroppsfettprocent kalkylator",
      schemaDescription: "Uppskatta kroppsfettprocent utifrån kroppsmått med U.S. Navy-metoden.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hur beräknas kroppsfettprocent?", answer: "Kalkylatorn använder U.S. Navy-metoden, som uppskattar fettprocenten utifrån omkretsen på midja, hals och längd (samt höft för kvinnor). Det är en enkel och relativt exakt metod som inte kräver utrustning." },
        { question: "Vad är en hälsosam kroppsfettprocent?", answer: "Vägledande ligger en hälsosam nivå på 14-24 % för män och 21-31 % för kvinnor. Atleter ligger ofta lägre. Mycket låga eller höga nivåer kan påverka hälsan." },
        { question: "Är kroppsfettprocent bättre än BMI?", answer: "Kroppsfettprocent skiljer mellan fett och muskler, vilket BMI inte gör. En muskulös person kan ha högt BMI men lågt kroppsfett. Båda är dock bara uppskattningar — använd dem som riktmärken." },
      ],
    },
    "promille": {
      slug: "promille",
      title: "Promillekalkylator",
      description: "4 öl till en man på 80 kg ger 0,88 ‰. Beräkna promille utifrån antal standardglas, kroppsvikt, kön och timmar sedan första glaset.",
      metaTitle: "Promillekalkylator: 4 öl på 80 kg = 0,88 ‰",
      metaDescription: "4 öl på 80 kg = 0,88 ‰ med Widmarks formel. Beräkna promille utifrån standardglas, vikt, kön och timmar — och se gränsen på 0,2 ‰.",
      keywords: ["promillekalkylator", "beräkna promille", "alkoholpromille", "promillemätare", "rattfylleri gräns"],
      ogTitle: "Promillekalkylator: 4 öl på 80 kg = 0,88 ‰",
      ogDescription: "4 öl på 80 kg = 0,88 ‰ med Widmarks formel. Beräkna promille utifrån standardglas, vikt, kön och timmar — och se gränsen på 0,2 ‰.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Promillekalkylator",
      schemaDescription: "Beräkna alkoholpromille med Widmarks formel: 4 öl på 80 kg = 0,88 ‰.",
      schemaCategory: "HealthApplication",
      faqItems: [
        { question: "Hur beräknas promille?", answer: "Kalkylatorn använder Widmarks formel: promille = gram alkohol / (kroppsvikt × fördelningsfaktor) − 0,15 × timmar. Fördelningsfaktorn är cirka 0,68 för män och 0,55 för kvinnor. Kroppen bryter ner ungefär 0,15 ‰ per timme." },
        { question: "Vad är promillegränsen i Sverige?", answer: `Gränsen för rattfylleri är ${pct(PROMILLEGRANSE.se)} ‰. Vid ${pct(PROMILLEGROV_SE)} ‰ räknas det som grovt rattfylleri. Gränsen är betydligt lägre än i Danmark (${pct(PROMILLEGRANSE.da)} ‰).` },
        { question: "Hur mycket är ett standardglas?", answer: "Ett standardglas motsvarar 12 gram ren alkohol — ungefär en vanlig öl (33 cl), ett litet glas vin (12 cl) eller en snaps sprit (4 cl)." },
        { question: "Hur många promille är 2 öl?", answer: `En vanlig öl på 33 cl är ca 12 gram alkohol, alltså ett standardglas. Två öl ger därför ca ${PROMILE_80_MAND(2)} promille hos en man på 80 kg och ${PROMILE_60_KVINDE(2)} hos en kvinna på 60 kg. Den svenska gränsen på ${pct(PROMILLEGRANSE.se)} promille nås alltså efter ${PROMILE_GRAENSE_80_MAND_SE} öl hos en man på 80 kg — och efter ytterligare en timme är det ungefär 0,15 promille mindre.` },
        { question: "Hur många promille är farligt?", answer: `Promillen stiger kraftigt för varje standardglas: 4 öl på 80 kg är ${formatPromille(PROMILLE_4_OEL.promille)} promille, och 6 öl på 70 kg ger ${PROMILE_70_MAND(6)} promille. Det är inte promillet i sig som är farligt, utan vad du gör med bilen: från ${pct(PROMILLEGRANSE.se)} promille är det redan rattfylleri, och vid ${pct(PROMILLEGROV_SE)} promille räknas det som grovt rattfylleri — den grad där du som utgångspunkt förlorar ditt körkort. Det gäller oavsett om du känner dig "lagom" eller inte.` },
        { question: "Vad är promillegränsen i Danmark?", answer: `I Danmark går gränsen vid ${pct(PROMILLEGRANSE.da)} promille — alltså mer än dubbelt så hög som den svenska på ${pct(PROMILLEGRANSE.se)}. Det betyder att 2 öl till en man på 80 kg, som ger ${PROMILE_80_MAND(2)} promille, är lovligt i Danmark men rattonyktert i Sverige. Polen har också ${pct(PROMILLEGRANSE_UDLAND.polen)} promille, medan Storbritannien ligger på ${pct(PROMILLEGRANSE_UDLAND.storbritannien)}.` },
        { question: "Är beräkningen exakt?", answer: "Nej, det är en uppskattning. Mat, ämnesomsättning, medicin och hälsa påverkar den faktiska promillen. Kör aldrig bil om du är osäker." },
        { question: "När kan jag köra bil igen?", answer: `4 öl på 80 kg = ${PROMILLE_4_OEL_ER}. Det finns två olika tal, och det är det kortare som avgör: du får köra bil när promillen är under ${pct(PROMILLEGRANSE.se)} ‰, och det tar ${formatTimer(PROMILLE_4_OEL.timerTilGraenseSe, "se")}. Helt nykter är du först efter ${formatTimer(PROMILLE_4_OEL.timerTilNul, "se")}, eftersom kroppen bara bryter ner ungefär 0,15 ‰ per timme. Tolv glas är alltså fullt lagliga kvar vid tre på natten och du är fortfarande berusad på morgonen. Morgonen efter är den farligaste, eftersom promillen ofta är högre än man tror.` },
      ],
    },
    "del-regning": {
      slug: "del-regning",
      title: "Dela notan - fördela beloppet mellan flera",
      description: "Dela en nota jämnt mellan flera personer, med möjlighet att lägga till dricks. Se beloppet per person.",
      metaTitle: "Dela notan - Beräkna belopp per person med dricks",
      metaDescription: "Gratis kalkylator för att dela notan. Ange belopp, antal personer och ev. dricks och se vad var och en ska betala. Perfekt för restaurang och fester.",
      keywords: ["dela notan", "belopp per person", "dela nota kalkylator", "dricks kalkylator", "splitta notan"],
      ogTitle: "Dela notan - Belopp per person",
      ogDescription: "Dela en nota jämnt mellan flera personer, med dricks.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Dela notan",
      schemaDescription: "Dela en nota jämnt mellan flera personer, med möjlighet till dricks.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hur delar jag en nota mellan flera?", answer: "Dela notans belopp med antalet personer. Exempel: 500 kr delat på 4 = 125 kr per person. Kalkylatorn gör det automatiskt och kan även lägga till dricks." },
        { question: "Hur mycket dricks ska man ge i Sverige?", answer: "I Sverige förväntas inte dricks, eftersom servicen ingår i priserna. Många rundar upp eller ger 5-10 % vid bra service, men det är helt frivilligt." },
        { question: "Kan jag räkna med dricks i delningen?", answer: "Ja. Välj en dricksprocent (eller ange din egen), så lägger kalkylatorn till den på notan innan beloppet fördelas jämnt mellan er." },
      ],
    },
    "brok": {
      slug: "brok",
      title: "Bråkkalkylator - förkorta bråk till decimaltal och procent",
      description: "6/8 förkortat = 3/4 = 0,75 = 75 %. Bråkkalkylatorn hittar största gemensamma delare och visar bråk, decimaltal och procent.",
      metaTitle: "Bråkkalkylator: förkorta 6/8 till 3/4 = 0,75 = 75 %",
      metaDescription: "Förkorta ett bråk till enklaste form och se det som decimaltal och procent. Exempel: 6/8 = 3/4 = 0,75 = 75 %. Ange täljare och nämnare.",
      keywords: ["bråkkalkylator", "förkorta bråk", "bråk till decimaltal", "bråk till procent", "förkorta bråk"],
      ogTitle: "Bråkkalkylator: förkorta 6/8 till 3/4 = 0,75 = 75 %",
      ogDescription: "Största gemensamma delare hittar den enklaste formen. Exempel: 6/8 = 3/4 = 0,75 = 75 %.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Bråkkalkylator",
      schemaDescription: "Förkorta ett bråk till enklaste form och omvandla till decimaltal och procent.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur förkortar man ett bråk?", answer: "Dela både täljare och nämnare med deras största gemensamma delare. T.ex. blir 6/8 till 3/4, eftersom båda talen kan delas med 2. Kalkylatorn gör det automatiskt." },
        { question: "Vad är 6/8 som decimaltal och procent?", answer: "6/8 = 0,75 = 75 %. Täljaren 6 delas med nämnaren 8, och resultatet multipliceras med 100 för att ge procent. Förkortat är bråket 3/4." },
        { question: "Hur gör jag om ett bråk till procent?", answer: "Dela täljaren med nämnaren och multiplicera med 100. T.ex. är 3/4 = 0,75 = 75 %. Kalkylatorn visar både decimaltal och procent samtidigt." },
      ],
    },
    "enheder": {
      slug: "enheder",
      title: "Enhetskalkylator - omvandla längd, vikt och volym",
      description: "Omvandla mellan metriska och angloamerikanska enheter: km och mil, meter och fot, kg och pund, liter och gallon.",
      metaTitle: "Enhetskalkylator - Omvandla km/mil, kg/pund, liter/gallon",
      metaDescription: "Gratis enhetskalkylator. Omvandla längd, vikt och volym mellan metriska och angloamerikanska enheter — km till mil, kg till pund, liter till gallon.",
      keywords: ["enhetskalkylator", "km till mil", "kg till pund", "cm till tum", "liter till gallon", "omvandla enheter"],
      ogTitle: "Enhetskalkylator - Omvandla längd, vikt och volym",
      ogDescription: "Omvandla mellan metriska och angloamerikanska enheter för längd, vikt och volym.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Enhetskalkylator",
      schemaDescription: "Omvandla mellan enheter för längd, vikt och volym — metriska och angloamerikanska.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur många kilometer är en engelsk mil?", answer: "En engelsk mil är 1,609 kilometer (1 609 meter). Se upp: en skandinavisk »mil« är däremot 10 kilometer. Kalkylatorn använder engelsk mil." },
        { question: "Hur många kilo är ett pund?", answer: "Ett engelskt/amerikanskt pund (lb) är 0,4536 kg, så 1 kg är cirka 2,2 pund. Observera att det svenska skålpundet i vardagstal ibland betyder 500 gram." },
        { question: "Hur många centimeter är en tum?", answer: "En tum (inch) är exakt 2,54 cm. En fot är 12 tum = 30,48 cm, och en yard är 3 fot = 91,44 cm." },
      ],
    },
    "nedtaelling": {
      slug: "nedtaelling",
      title: "Hur många dagar är det kvar till ett datum?",
      description: "Välj datumet och se hur många dagar och hela veckor som är kvar. Räkna ner till födelsedag, semester, tenta eller jul — dagens datum räknas inte med.",
      metaTitle: "Nedräkning dagar: hur många dagar kvar till ett datum?",
      metaDescription: "Se hur många dagar och veckor som är kvar till en födelsedag, semester, tenta eller jul. Välj datumet och få antalet dagar och hela veckor. Gratis.",
      keywords: ["nedräkning", "hur många dagar till", "dagar till datum", "räkna ner till datum", "dagar till jul"],
      ogTitle: "Nedräkning dagar: hur många dagar kvar till ett datum?",
      ogDescription: "Välj datumet och se hur många dagar och hela veckor som är kvar.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Nedräkning",
      schemaDescription: "Se hur många dagar och hela veckor som är kvar till ett valt datum.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur räknar jag dagar till ett datum?", answer: "Välj datumet, så räknar kalkylatorn automatiskt från dagens datum och visar antalet dagar — och hur många veckor och dagar det motsvarar." },
        { question: "Räknas dagens datum med?", answer: "Nej, beräkningen räknar antal hela dagar från idag till det valda datumet. Väljer du morgondagen visar den 1 dag." },
        { question: "Kan jag räkna dagar sedan ett datum?", answer: "Ja. Väljer du ett datum som redan passerat visar kalkylatorn hur många dagar som gått sedan dess." },
        { question: "Hur räknar jag ut dagar kvar i Excel?", answer: "Sätt måldatumet i cell A1 och skriv =DATEDIF(IDAG();A1;\"d\"). Då står antalet dagar kvar i cellen bredvid. Semikolon används i svensk Excel, och DATEDIF är ett dolt namn som inte syns i funktionslistan." },
        { question: "Hur får jag timmar, minuter och sekunder kvar i Excel?", answer: "DATEDIF räknar bara hela dagar. Multiplicera i stället A1−IDAG() med 24 för timmar, 1440 för minuter eller 86400 för sekunder — Excel lagrar ett datum som ett bråktal av ett dygn. Formatera cellen som Tal, annars visas ett datumformat." },
        { question: "Hur många dagar är det kvar till jul?", answer: "Juldagen är alltid 25 december, så antalet beror på när du läser sidan. Sidan \"Hur många dagar är det kvar till juldagen?\" räknar ut det åt dig varje dag." },
      ],
    },
    "fart": {
      slug: "fart",
      title: "Hastighetskalkylator - beräkna hastighet, sträcka och tid",
      description: "Beräkna hastighet, sträcka eller tid utifrån de två andra. Se även ditt tempo i minuter per kilometer för löpning och cykling.",
      metaTitle: "Hastighetsberäknare: 100 km/h i 2 timmar = 200 km",
      metaDescription: "Gratis hastighetskalkylator. Beräkna fart, sträcka eller tid — och omvandla km/h till m/s, mph och knop. Se tempo i min/km för löpning och cykling.",
      keywords: ["hastighetskalkylator", "beräkna hastighet", "km/h kalkylator", "tempo kalkylator", "min per km", "medelhastighet", "omvandla km/h", "km i timmen m/s", "omvandla mph", "knop till km/h", "omvandla fart"],
      ogTitle: "Hastighetsberäknare: 100 km/h i 2 timmar = 200 km",
      ogDescription: "Beräkna hastighet, sträcka eller tid utifrån de två andra.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Hastighetskalkylator",
      schemaDescription: "Beräkna hastighet, sträcka eller tid utifrån de två andra och se tempo i min/km.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur beräknar jag medelhastighet?", answer: "Dela sträckan med tiden. Exempel: 100 km på 2 timmar ger 50 km/h. Kalkylatorn gör det automatiskt — välj 'Hastighet' och ange sträcka och tid." },
        { question: "Hur omvandlar jag hastighet till tempo (min/km)?", answer: "Dela 60 med hastigheten i km/h. Exempel: 10 km/h = 60 / 10 = 6 min/km. Kalkylatorn visar tempot automatiskt, vilket är användbart för löpning och cykling." },
        { question: "Vad är formeln för hastighet, sträcka och tid?", answer: "Grundformeln är sträcka = hastighet × tid. Därav följer hastighet = sträcka / tid och tid = sträcka / hastighet. Välj bara vad du vill beräkna." },
        { question: "Hur många m/s är 100 km/h?", answer: `100 km/h är ${FART_OMREGNING.seHundredeMs} m/s. Du kan räkna det i huvudet: 1 m/s är exakt ${FART_OMREGNING.seMs} km/h, så dela 100 med ${FART_OMREGNING.seMs}. Omvandlaren under rubriken «Omvandla hastighet» svarar åt båda håll.` },
        { question: "Vad är en knop, och hur många km/h är det?", answer: `En knop är en sjömil i timmen, alltså exakt ${FART_OMREGNING.seSomermil} km/h. Därför är 10 knop ${FART_OMREGNING.seTiKnop} km/h, och 100 km/h är ${FART_OMREGNING.seHundredeKnop} knop. Knop används inom sjöfart och flyg, eftersom det är den enhet båda använder.` },
        { question: "Hur många km/h är 60 mph?", answer: `60 mph är ${FART_OMREGNING.seSESSMph} km/h. Skriv 60 i fältet och välj «Miles i timmen (mph)», så får du svaret tillsammans med de tre andra enheterna.` },
      ],
    },
    "gennemsnit": {
      slug: "gennemsnit",
      title: "Medelvärdeskalkylator - beräkna medelvärde och median",
      description: "Ange en rad tal och beräkna medelvärde, median, summa, minsta och största värde direkt.",
      metaTitle: "Medelvärdeskalkylator - Beräkna medelvärde och median",
      metaDescription: "Gratis medelvärdeskalkylator. Ange tal separerade med komma eller mellanslag och få medelvärde, median, summa, min och max. Perfekt för betyg och mätningar.",
      keywords: ["medelvärdeskalkylator", "beräkna medelvärde", "median kalkylator", "medelvärde betyg", "räkna ut medelvärde"],
      ogTitle: "Medelvärdeskalkylator - Medelvärde, median och summa",
      ogDescription: "Ange tal och beräkna medelvärde, median och summa direkt.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Medelvärdeskalkylator",
      schemaDescription: "Beräkna medelvärde, median, summa, min och max av en rad tal.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur beräknar jag ett medelvärde?", answer: "Lägg ihop alla talen och dela med antalet tal. Exempel: (12 + 15 + 9) / 3 = 12. Kalkylatorn gör det automatiskt, oavsett hur många tal du anger." },
        { question: "Vad är skillnaden mellan medelvärde och median?", answer: "Medelvärdet är summan delat med antalet. Medianen är det mittersta talet när värdena sorteras. Medianen påverkas mindre av enstaka mycket höga eller låga värden och är ofta mer rättvisande vid t.ex. lön." },
        { question: "Hur anger jag talen?", answer: "Skriv talen separerade med komma, mellanslag eller radbrytning, t.ex. '12, 15, 9'. Du kan använda komma som decimaltecken (3,5) — kalkylatorn förstår båda." },
      ],
    },
    "temperatur": {
      slug: "temperatur",
      title: "Temperaturkalkylator - Celsius, Fahrenheit och Kelvin",
      description: "Omvandla snabbt mellan Celsius, Fahrenheit och Kelvin. Ange en temperatur och se de andra enheterna direkt.",
      metaTitle: "Temperaturkalkylator - Celsius, Fahrenheit, Kelvin",
      metaDescription: "Gratis temperaturkalkylator. Omvandla enkelt mellan Celsius, Fahrenheit och Kelvin. Perfekt för recept, väder och skola. Se formlerna och fasta punkter.",
      keywords: ["celsius till fahrenheit", "fahrenheit till celsius", "temperatur omvandlare", "kelvin till celsius", "temperaturkalkylator"],
      ogTitle: "Temperaturkalkylator - Celsius, Fahrenheit och Kelvin",
      ogDescription: "Omvandla snabbt mellan Celsius, Fahrenheit och Kelvin.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Temperaturkalkylator",
      schemaDescription: "Omvandla mellan Celsius, Fahrenheit och Kelvin.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
        { question: "Hur omvandlar jag Fahrenheit till Celsius?", answer: "Dra bort 32 och multiplicera med 5/9: °C = (°F − 32) × 5/9. Exempel: 98,6 °F = (98,6 − 32) × 5/9 = 37 °C. Kalkylatorn gör det automatiskt." },
        { question: "Hur omvandlar jag Celsius till Fahrenheit?", answer: "Multiplicera med 9/5 och lägg till 32: °F = °C × 9/5 + 32. Exempel: 20 °C = 20 × 9/5 + 32 = 68 °F." },
        { question: "Vad är Kelvin?", answer: "Kelvin är den absoluta temperaturskalan där 0 K är den absoluta nollpunkten (−273,15 °C). Du omvandlar från Celsius genom att lägga till 273,15: K = °C + 273,15." },
      ],
    },
    "enhedspris": {
      slug: "enhedspris",
      title: "Jämförpris - hitta den billigaste varan",
      description: "35 kr för 2 kg kostar 17,50 kr per kg — 12,5 % billigare än 20 kr för 1 kg. Jämför jämförpris, kilopris och literpris.",
      metaTitle: "Jämförpris: 35 kr för 2 kg = 17,50 kr per kg",
      metaDescription: "35 kr för 2 kg kostar 17,50 kr per kg, 12,5 % billigare än 20 kr för 1 kg. Jämför två varors kilopris, literpris och styckpris.",
      keywords: ["jämförpris", "kilopris kalkylator", "literpris", "pris per enhet", "jämför priser vara"],
      ogTitle: "Jämförpris: 35 kr för 2 kg = 17,50 kr per kg",
      ogDescription: "35 kr för 2 kg kostar 17,50 kr per kg, 12,5 % billigare än 20 kr för 1 kg. Jämför två varors kilopris, literpris och styckpris.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Jämförpriskalkylator",
      schemaDescription: "Jämför två varors pris per enhet: 35 kr för 2 kg kostar 17,50 kr per kg, 12,5 % billigare än 20 kr för 1 kg.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Vad är jämförpris?", answer: "Jämförpriset är priset per enhet — t.ex. per kilo, per liter eller per styck. Det beräknas som priset delat med mängden och gör det möjligt att jämföra varor i olika storlekar rättvist." },
        { question: "Är det stora paketet alltid billigast?", answer: "Nej. Ofta är det stora paketet billigast per enhet, men inte alltid — rea på små paket kan göra dem billigare per kilo. Kalkylatorn visar det direkt." },
        { question: "Kan jag jämföra olika enheter?", answer: "Nej, båda varorna måste mätas i samma enhet (t.ex. båda i kg eller båda i liter). Omvandla själv om den ena är i gram och den andra i kilo." },
        { question: "Vilken förpackning är billigast per kilo i praktiken?", answer: "Varan till 35 kr för 2 kg kostar 17,50 kr per kg, medan varan till 20 kr för 1 kg kostar 20,00 kr per kg. Det stora paketet är alltså 12,5 % billigare per enhet, trots att det bara kostar 15 kr mer." },
      ],
    },
    "afkast": {
      slug: "afkast",
      title: "Avkastningskalkylator - beräkna ROI och årlig avkastning",
      description: "Beräkna din avkastning (ROI) och den genomsnittliga årliga avkastningen (CAGR) utifrån investerat belopp och värde idag.",
      metaTitle: "Avkastningskalkylator - Beräkna ROI och CAGR",
      metaDescription: "Gratis avkastningskalkylator. Beräkna avkastning (ROI) i procent och kronor samt årlig avkastning (CAGR) utifrån investerat belopp, värde idag och antal år.",
      keywords: ["avkastningskalkylator", "beräkna avkastning", "roi kalkylator", "årlig avkastning", "cagr kalkylator"],
      ogTitle: "Avkastningskalkylator - Beräkna ROI och årlig avkastning",
      ogDescription: "Beräkna din avkastning (ROI) och den genomsnittliga årliga avkastningen.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Avkastningskalkylator",
      schemaDescription: "Beräkna avkastning (ROI) och årlig avkastning (CAGR) utifrån investerat belopp och värde idag.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hur beräknar jag avkastning (ROI)?", answer: "Dra bort det investerade beloppet från värdet idag och dela med det investerade beloppet. Exempel: (13 000 − 10 000) / 10 000 = 30 %. Kalkylatorn gör det automatiskt." },
        { question: "Vad är årlig avkastning (CAGR)?", answer: "CAGR (Compound Annual Growth Rate) är den genomsnittliga årliga tillväxttakten. Den gör det möjligt att jämföra investeringar över olika perioder. Ange antal år för att få den beräknad." },
        { question: "Ingår avgifter och skatt i beräkningen?", answer: "Nej. Kalkylatorn visar bruttoavkastningen. Avgifter, courtage och skatt på vinst minskar din verkliga avkastning och bör dras av separat." },
      ],
    },
    "loen-konverter": {
      slug: "loen-konverter",
      title: "Lönekalkylator - timlön, månadslön och årslön",
      description: "Omvandla snabbt mellan timlön, månadslön och årslön. Ange ett belopp och se de andra direkt.",
      metaTitle: "Lönekalkylator - Omvandla timlön, månadslön och årslön",
      metaDescription: "Gratis lönekalkylator. Omvandla enkelt mellan timlön, månadslön och årslön utifrån dina veckotimmar. Perfekt för att jämföra jobberbjudanden. Bruttolön.",
      keywords: ["timlön till månadslön", "månadslön till årslön", "omvandla lön", "lönekalkylator", "timlön kalkylator"],
      ogTitle: "Lönekalkylator - Omvandla timlön, månadslön och årslön",
      ogDescription: "Omvandla snabbt mellan timlön, månadslön och årslön.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Lönekalkylator",
      schemaDescription: "Omvandla mellan timlön, månadslön och årslön utifrån veckotimmar.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hur räknar jag om timlön till månadslön?", answer: "Multiplicera timlönen med antal timmar du arbetar per vecka och med 52 veckor, dela sedan med 12. Exempel: 200 kr/tim × 40 timmar × 52 / 12 = ca 34 667 kr per månad. Kalkylatorn gör det automatiskt." },
        { question: "Hur många timmar är en heltid?", answer: "I Sverige är en heltid vanligtvis 40 timmar per vecka. Kalkylatorn använder 40 timmar som standard, men du kan ändra till dina egna timmar." },
        { question: "Är beloppet före eller efter skatt?", answer: "Alla belopp är bruttolön före skatt. Vill du se vad du får ut efter skatt, använd vår lön efter skatt-kalkylator." },
      ],
    },
    "budget": {
      slug: "budget",
      title: "Hushållsbudget",
      description: "Beräkna hur mycket du har kvar att leva på varje månad. Dra dina fasta utgifter från din inkomst efter skatt.",
      metaTitle: "Hushållsbudget – Kvar att leva på",
      metaDescription: "Räkna ut hur mycket du har kvar att leva på. Ange inkomst och fasta utgifter (boende, transport, mat, lån) och se ditt månadsöverskott. Gratis budgetkalkylator.",
      keywords: ["hushållsbudget", "kvar att leva på", "budgetkalkylator", "månadsbudget", "privatekonomi", "fasta utgifter"],
      ogTitle: "Hushållsbudget – Kvar att leva på",
      ogDescription: "Beräkna hur mycket du har kvar att leva på varje månad.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Hushållsbudget",
      schemaDescription: "Gratis budgetkalkylator. Räkna ut hur mycket du har kvar att leva på varje månad.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Vad betyder kvar att leva på?", answer: "Kvar att leva på är det belopp du har över varje månad när alla fasta utgifter är betalda – din inkomst efter skatt minus boende, transport, mat, försäkringar och amorteringar." },
        { question: "Hur mycket bör jag ha kvar att leva på?", answer: "Kronofogden använder ett normalbelopp (förbehållsbelopp) som riktmärke – 2027 cirka 6 300 kr per månad för en ensamstående vuxen, utöver boendekostnaden. Ett större överskott ger buffert och möjlighet att spara." },
        { question: "Vilka räknas som fasta utgifter?", answer: "Fasta utgifter är återkommande poster som hyra/bolån, försäkringar, abonnemang (mobil, streaming, internet), transport, mat och amortering på lån." },
      ],
    },
    "bolan": {
      slug: "bolan",
      title: "Bolånekalkylator",
      description: "Beräkna månadskostnaden för ditt bolån 2027 – ränta, amorteringskrav och ränteavdrag. Se belåningsgrad och kontantinsats.",
      metaTitle: "Bolånekalkylator 2027 – Beräkna månadskostnad",
      metaDescription: "Beräkna ditt bolån 2027. Ange bostadens pris, lånebelopp och ränta och se månadskostnad, amorteringskrav, belåningsgrad och ränteavdrag.",
      keywords: ["bolån", "bolånekalkylator", "amorteringskrav", "belåningsgrad", "månadskostnad bolån", "ränteavdrag", "bolånetak"],
      ogTitle: "Bolånekalkylator 2027 – Beräkna månadskostnad",
      ogDescription: "Beräkna månadskostnaden för ditt bolån 2027 med amorteringskrav och ränteavdrag.",
      category: "Bostad",
      breadcrumbCategory: "Bostad",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Bolånekalkylator",
      schemaDescription: "Gratis bolånekalkylator. Beräkna månadskostnad, amorteringskrav och ränteavdrag för ditt bolån 2027.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hur mycket måste jag amortera på mitt bolån 2027?", answer: "Sedan 1 april 2026 beror amorteringskravet enbart på belåningsgraden: minst 2 % av lånet per år vid belåningsgrad över 70 %, minst 1 % vid 50–70 %, och inget krav under 50 %. Det tidigare skuldkvotskravet (extra 1 % för lån över 4,5× inkomsten) är borttaget." },
        { question: "Hur stor kontantinsats behöver jag?", answer: "Bolånetaket är 90 % av bostadens värde från 2026, så du behöver minst 10 % i kontantinsats. Tidigare var kravet 15 %." },
        { question: "Vad är ränteavdrag?", answer: "Du får dra av 30 % av dina räntekostnader upp till 100 000 kr underskott av kapital per år, och 21 % på beloppet däröver. Det sänker din effektiva räntekostnad." },
        { question: "Vad är skillnaden på bunden och rörlig ränta?", answer: "Bunden ränta är låst en period (t.ex. 1–5 år) och ger en förutsägbar månadskostnad. Rörlig ränta (oftast 3 månader) är ofta lägre men kan ändras. Många väljer en kombination." },
      ],
    },
    "lon-efter-skatt": {
      slug: "lon-efter-skatt",
      title: "Lön efter skatt",
      description: "Beräkna din nettolön efter skatt 2027. Se kommunalskatt, statlig skatt, jobbskatteavdrag och grundavdrag – vad får du kvar efter skatt?",
      metaTitle: "Lön efter skatt 2027 – Beräkna din nettolön",
      metaDescription: "Beräkna lön efter skatt 2027. Ange bruttolön och kommunalskatt och se nettolön per månad, jobbskatteavdrag, statlig skatt och effektiv skatt. Gratis kalkylator.",
      keywords: ["lön efter skatt", "nettolön", "lönekalkylator", "skatt 2027", "jobbskatteavdrag", "kommunalskatt", "statlig skatt"],
      ogTitle: "Lön efter skatt 2027 – Beräkna din nettolön",
      ogDescription: "Beräkna din nettolön efter skatt 2027 med jobbskatteavdrag och kommunalskatt.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Lön efter skatt",
      schemaDescription: "Gratis lönekalkylator. Beräkna din nettolön efter skatt 2027 med jobbskatteavdrag, kommunalskatt och statlig skatt.",
      schemaCategory: "FinanceApplication",
      faqItems: [
        { question: "Hur mycket skatt betalar jag på min lön 2027?", answer: `Skatten består av kommunalskatt (i genomsnitt ${pctSe(SV_SKATT.kommunalskattSnitt, 2)} % 2027) på din beskattningsbara inkomst, plus statlig inkomstskatt på ${pctSe(SV_SKATT.statligSkatt)} % för beskattningsbar inkomst över ${krSe(SV_SKATT.skiktgrans)} kr. Jobbskatteavdraget sänker skatten med upp till cirka ${krSe(SVENSK_SKATT_TAL.jobbskatteavdragMaxManad)} kr per månad.` },
        { question: "Vad är jobbskatteavdrag?", answer: "Jobbskatteavdraget är en skattereduktion för arbetsinkomst som räknas av mot din kommunalskatt. Storleken beror på din inkomst och kommunalskattesats. Den trappas inte längre av vid höga inkomster." },
        { question: "Vad är grundavdrag?", answer: `Grundavdraget är en del av inkomsten du inte betalar skatt på. Det varierar mellan cirka ${krSe(SVENSK_SKATT_TAL.grundavdragMin)} och ${krSe(SVENSK_SKATT_TAL.grundavdragMax)} kr per år 2027 beroende på din inkomst (prisbasbelopp ${krSe(SV_SKATT.prisbasbelopp)} kr).` },
        { question: "När betalar man statlig inkomstskatt?", answer: `Statlig inkomstskatt på ${pctSe(SV_SKATT.statligSkatt)} % tas ut på beskattningsbar förvärvsinkomst över skiktgränsen ${krSe(SV_SKATT.skiktgrans)} kr 2027, vilket motsvarar en bruttolön (brytpunkt) på cirka ${krSe(SVENSK_SKATT_TAL.statligBrytpunkt)} kr per år för den som är under 67 år.` },
        { question: "Ingår pensionsavgift och public service-avgift?", answer: `Allmän pensionsavgift (${pctSe(SV_SKATT.pensionsavgift)} %) dras men krediteras fullt ut via skattereduktion, så den påverkar normalt inte din nettolön. Public service-avgiften är ${pctSe(SV_SKATT.publicServiceSats)} % av inkomsten, högst ${krSe(SV_SKATT.publicServiceMax)} kr per år 2027.` },
      ],
    },
    "bmi": {
      slug: "bmi",
      title: "BMI-kalkylator för vuxna",
      description: "Beräkna ditt Body Mass Index (BMI) som vuxen och se hur vikt och längd förhåller sig till varandra. BMI-formeln använder endast vikt och längd.",
      metaTitle: "BMI-kalkylator för vuxna: 75 kg / 1,75² = 24,5",
      metaDescription: "Beräkna ditt BMI på 5 sekunder. Exempel: 75 kg / 1,75² = BMI 24,5 (normalt). BMI-formeln justeras inte för ålder och är avsedd för vuxna.",
      keywords: ["bmi kalkylator", "bmi vuxna", "bmi", "body mass index", "beräkna bmi", "bmi skala", "viktintervall", "viktkalkylator", "hälsa kalkylator", "övervikt"],
      ogTitle: "BMI-kalkylator för vuxna: 75 kg / 1,75² = 24,5",
      ogDescription: "Gratis BMI-kalkylator för vuxna. Se hur vikten passar till längden och hitta BMI-intervallet.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "BMI-kalkylator för vuxna",
      schemaDescription: "Gratis BMI-kalkylator för vuxna. Beräkna ditt Body Mass Index utifrån vikt och längd.",
      schemaCategory: "HealthApplication",
      faqItems: [
      { question: "Vad är ett normalt BMI för vuxna?", answer: "För vuxna ligger BMI normalt mellan 18,5 och 24,9. Under 18,5 räknas som undervikt, 25-29,9 som övervikt och över 30 som fetma." },
      { question: "Är BMI tillförlitligt för alla?", answer: "BMI är ett bra screeningverktyg men har begränsningar. Mycket muskulösa personer kan ha högt BMI utan att vara överviktiga." },
      { question: "Hur beräknas BMI?", answer: "BMI = vikt (kg) / längd² (m). En person på 75 kg och 175 cm har BMI = 75 / 1,75² = 24,5. Formeln justeras inte för ålder." },
      { question: "Vad är mitt viktintervall för vuxna?", answer: "Viktintervallet för vuxna med BMI 18,5-24,9 vid en längd på 175 cm är cirka 57-76 kg." },
      { question: "Gäller BMI för barn?", answer: "Den här kalkylatorn är endast för vuxna (18+). Den beräknar rått BMI, men inte barns percentil. För barn behöver du ålders- och könsspecifika percentiltabeller." },
      { question: "Vad kan jag göra för att förbättra mitt BMI?", answer: "Vid övervikt: mer motion och hälsosammare kost. Vid undervikt: frekventa, näringsrika måltider och styrketräning." },
      ],
    },
    "kalorier": {
      slug: "kalorier",
      title: "Kalorikalkylator",
      description: kalorierOverskrifter("se").description,
      metaTitle: kalorierOverskrifter("se").metaTitle,
      metaDescription: kalorierOverskrifter("se").metaDescription,
      keywords: ["kalorikalkylator", "dagligt kaloribehov", "TDEE kalkylator", "BMR kalkylator", "viktminskning kalorier", "makrokalkylator", "proteinkalkylator"],
      ogTitle: kalorierOverskrifter("se").ogTitle,
      ogDescription: "BMR och TDEE baserat på ålder, kön, vikt, längd och aktivitet – med makrofördelning.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Kalorikalkylator",
      schemaDescription: "Beräkna BMR, TDEE och makrofördelning utifrån ålder, kön, vikt, längd och aktivitetsnivå.",
      schemaCategory: "HealthApplication",
      faqItems: kalorierFaqItems("se"),
    },
    "vaegttab": {
      slug: "vaegttab",
      title: "Viktminskning Kalkylator",
      description: vaegttabSe.description,
      metaTitle: vaegttabSe.metaTitle,
      metaDescription: vaegttabSe.metaDescription,
      keywords: ["viktminskning kalkylator", "kaloriunderskott", "gå ner i vikt", "kalorier viktminskning", "hälsosam viktminskning"],
      ogTitle: vaegttabSe.metaTitle,
      ogDescription: vaegttabSe.metaDescription,
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Viktminskning Kalkylator",
      schemaDescription: vaegttabSe.schemaDescription,
      schemaCategory: "HealthApplication",
      faqItems: vaegttabFaqItems("se"),
    },
    "procent": {
      slug: "procent",
      title: "Procenträknare",
      description: "Beräkna procent av ett tal, rabattprocent och ökning eller minskning mellan två tal.",
      metaTitle: "Procenträknare: 10 % av ett tal, rabatt och ökning/minskning",
      metaDescription:
        "Beräkna procent av ett tal, rabattprocent och procentuell ändring mellan två tal. T. ex. rabatten på 1125 kr ned från 9000 kr.",
      keywords: ["procenträknare", "beräkna procent", "procent av", "procentuell ökning", "procentuell förändring", "procenträkning"],
      ogTitle: "Procenträknare: 10 % av ett tal, rabatt och ökning/minskning",
      ogDescription:
        "Beräkna procent av ett tal, rabattprocent och procentuell ändring mellan två tal. T. ex. rabatten på 1125 kr ned från 9000 kr.",
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Procenträknare",
      schemaDescription: "Beräkna 10 procent av ett tal, procentuell ökning och minskning.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hur beräknar jag procent av ett tal?", answer: "Multiplicera talet med X och dela med 100. Exempel: 25 % av 200 = 50." },
      { question: "Hur räknar man ut procent i Excel?", answer: `Skriv =A1/B1 om du vill ha andelen, eller =A1/B1*100 om du vill ha procent direkt. ${PROCENT_SE.excelDel} kr av ${PROCENT_SE.excelHeltal} kr ger ${PROCENT_SE.excelAndel}, alltså ${PROCENT_SE.excelProcent} procent. Formatera cellen som procent om du inte skriver *100.` },
      { question: "Hur räknar man ut hur stor del av en summa som är X?", answer: `Dividera beloppet med summan. ${PROCENT_SE.excelDel} kr av en nota på ${PROCENT_SE.excelHeltal} kr = ${PROCENT_SE.excelDel} / ${PROCENT_SE.excelHeltal} = ${PROCENT_SE.excelAndel} = ${PROCENT_SE.excelProcent} procent.` },
      { question: "Hur räknar man ut procent på lön?", answer: `Räkna ut skillnaden mellan ny och gammal lön och dividera med den gamla lönen. ${PROCENT_SE.loenNy} kr mot ${PROCENT_SE.loenGammal} kr ger ${PROCENT_SE.loenForskel} / ${PROCENT_SE.loenGammal} = ${PROCENT_SE.loenProcent} procent.` },
      { question: "Hur beräknar jag procentuell ökning?", answer: "((Ny - Gammal) / Gammal) × 100. Från 100 till 125 = 25 % ökning." },
      { question: "Vad är procentenheter vs procent?", answer: "Procentenheter är den absoluta skillnaden mellan två procenttal, procent är den relativa förändringen. Räntan från 2 % till 3 % är 1 procentenhet, men 50 % ökning. Räkna ut det med procentenhetsräknaren." },
      { question: "Vad är skillnaden på procentenheter och procent?", answer: procentpointForskelFaqSvar("se") },
      { question: "Hur många procentenheter är 1 procent?", answer: "Det beror på vad du räknar från. 2 % till 3 % är 1 procentenhet och 50 %. 20 % till 21 % är också 1 procentenhet, men bara 5 %. Det finns ingen fast sats — procentenheter är alltid bara de två talen minus varandra." },
      { question: "Hur lägger jag till procent?", answer: "Multiplicera med (1 + procent/100). Lägg 20 % till 150: 150 × 1,20 = 180. Räkna ut det i fältet «Lägg till / dra av» ovan." },
      // Rabattklyngen. Svensk autocomplete (hl=se&gl=se, 2026-09-30) svarar på
      // "rabatt i procent" med sju formuleringar, hvorav fyra egna frågor:
      // "hur stor är rabatten i procent", "hur mycket rabatt i procent",
      // "räkna ut rabatt i procent excel" och "procentuell rabatt". Ingen af dem
      // fandtes i FAQ'en, selv om F2 gav siden hela afsnittet "Så här räknar
      // du ut rabatten i procent" — og /rabat er daOnly, så beraknare.se har
      // ingen anden side, hvor spørgsmålet kunne besvares.
      { question: "Hur stor är rabatten i procent?", answer: `Rabatten är (pris före rabatt - pris efter rabatt) / pris före rabatt × 100. En vara som sänks från ${RABAT_SE.normalPris} kr till ${RABAT_SE.nedsatPris} kr har alltså en rabatt på ${RABAT_SE.nedsat} / ${RABAT_SE.normalPris} = ${RABAT_SE.rabat} procent.` },
      { question: "Hur räknar man ut rabatt i procent i Excel?", answer: `Skriv =(B1-A1)/A1*100, där A1 är priset före rabatten och B1 det nya priset. ${RABAT_SE.normalPris} i A1 och ${RABAT_SE.nedsatPris} i B1 ger ${RABAT_SE.rabat} procent rabatt. Vill du bara se vad du sparar, skriv du =A1-B1, som ger ${RABAT_SE.nedsat} kr.` },
      { question: "Vad är procentuell rabatt?", answer: `Procentuell rabatt är hur många procent varan har sänkts, mätt på det pris den hade före sänningen. Det är inte samma sak som hur många kronor du sparar, och inte heller som hur mycket det vanliga priset har stigit: ${RABAT_SE.nedsat} kr är ${RABAT_SE.modNy} procent av det du betalar, men rabatten är ${RABAT_SE.rabat} procent, eftersom heltalet är det vanliga priset.` },
      { question: "Hur mycket rabatt i procent får jag på en vara?", answer: `Har du en rabatsats i stället för två priser, så är rabatten satsen, och det du sparar är beloppet × satsen ÷ 100. ${RABAT_SATS_UDLAET} % rabatt på en vara för ${RABAT_SE.satsBelob} kr är ${RABAT_SE.satsSparer} kr, så du betalar ${RABAT_SE.satsBetaler} kr. ${RABAT_SATS_UDLAET} % är inte en tredjedel: en tredjedel av ${RABAT_SE.satsBelob} kr är ${RABAT_SE.tredjedel} kr, så du hade betalat ${RABAT_SE.tredjedelBetalt} kr.` },
      { question: "Hur räknar man ut skillnaden i procent mellan två tal?", answer: `Det beror på vilket tal som är heltalet. För procentuell förändring är det den gamla summan: ${PROCENT_SE.stigningGammal} till ${PROCENT_SE.stigningNy} ger (${PROCENT_SE.stigningNy} - ${PROCENT_SE.stigningGammal}) / ${PROCENT_SE.stigningGammal} = ${PROCENT_SE.stigningProcent} procent. För procentdifferens, som är lika oberoende av vilken riktning du räknar i, tar du medelvärdet: ${PROCENT_SE.stigningForskel} / ${PROCENT_SE.differensGennemsnit} = ${PROCENT_SE.differens} procent för samma två tal.` },
      { question: "Hur räknar man ut skillnaden mellan två tal i Excel?", answer: `Skriv =(B1-A1)/A1*100, där A1 är det gamla talet och B1 det nya. ${PROCENT_SE.stigningGammal} i A1 och ${PROCENT_SE.stigningNy} i B1 ger ${PROCENT_SE.stigningProcent} procent. Vill du ha den symmetriska skillnaden i stället, skriver du =ABS(A1-B1)/((A1+B1)/2)*100, som ger ${PROCENT_SE.differens} procent för samma tal.` },
      { question: "Vad är 10 procent av 500?", answer: "10 procent av 500 är 50, eftersom du delar 500 med 10. Regeln är alltid att talet delas med 10." },
      { question: "Vad är 10 procent av 1 600?", answer: `10 procent av ${PROCENT_SE.tyveFaaHundrede} är ${PROCENT_SE.tyveFaaHundredeSvar}, eftersom du delar ${PROCENT_SE.tyveFaaHundrede} med 10. Det är samma regel som 10 procent av 500 = 50.` },
      { question: "Varför är 10 procent av 75 inte ett helt tal?", answer: "För att 75 inte kan delas jämnt med 10. 10 procent av 75 är 7,5, och kommat är korrekt — 10 procent av 80 hade varit 8." },
      ],
    },
    "kvadratmeter": {
      slug: "kvadratmeter",
      title: "Kvadratmeterkalkylator",
      description: `Ett rum på ${kvadratmeterEksempelAreal("se")}. Arean är längd × bredd, så ${kvadratmeterEksempelProdukt("se")}. Skriv in pris per m², så kalkylatorn räknar ut priset för ditt golv, dina plattor eller din målning.`,
      metaTitle: `Kvadratmeterkalkylator: ${kvadratmeterEksempelLignelse("se")}`,
      metaDescription: `Ett rum på ${kvadratmeterEksempelAreal("se")}. Area = längd × bredd. Beräkna rektangel, cirkel, triangel och trapets, och sätt pris per m² för golv, plattor och målning.`,
      keywords: ["kvadratmeterkalkylator", "beräkna kvadratmeter", "areakalkylator", "m2 kalkylator", "beräkna area", "rumsstorlek"],
      ogTitle: `Kvadratmeterkalkylator: ${kvadratmeterEksempelLignelse("se")}`,
      ogDescription: `${kvadratmeterEksempelAreal("se")}. Beräkna area av rektanglar, cirklar, trianglar och trapets — och sätt pris på golv, plattor och målning.`,
      category: "Matematik",
      breadcrumbCategory: "Matematik",
      breadcrumbCategoryHref: "/kategori/matematik",
      schemaName: "Kvadratmeterkalkylator",
      schemaDescription: `Beräkna kvadratmeter: ${kvadratmeterEksempelAreal("se")}. Area av rektangel, cirkel, triangel och trapets med pris per m².`,
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hur beräknar jag kvadratmeter?", answer: kvadratmeterFaqSvar("se").grundregel! },
      { question: "Hur räknar man ut kvadratmeter?", answer: kvadratmeterFaqSvar("se").metode! },
      { question: "Hur många m² är ett rum på 3 x 4 meter?", answer: kvadratmeterFaqSvar("se").vaerelse! },
      { question: "Vad kostar 20 m² golv?", answer: kvadratmeterFaqSvar("se").gulvpris! },
      { question: "Vad är skillnaden mellan m² och m?", answer: "Meter mäter längd. Kvadratmeter mäter area/yta." },
      { question: "Omvandling?", answer: kvadratmeterFaqSvar("se").omregning! },
      { question: "Vad kostar golv per m²?", answer: kvadratmeterFaqSvar("se").materialer! },
      ],
    },
    "alder": {
      slug: "alder",
      title: "Ålderskalkylator",
      description: "Hur gammal är du exakt? Född 15 mars 1990 är du {ALDER} per {DATO}. Fyll i födelsedatum, så räknar vi hela år, månader och dagar.",
      metaTitle: "Ålderskalkylator: född 15 mars 1990 = {AAR} år",
      metaDescription: "Hur gammal är du exakt? Född 15 mars 1990 = {ALDER} per {DATO}. Beräkna ålder i år, månader, veckor och dagar.",
      keywords: ["ålderskalkylator", "beräkna ålder", "hur gammal är jag", "exakt ålder", "ålder i dagar", "hur många dagar har jag levt", "hur många timmar har jag levt", "hur gammal är jag i dagar", "stjärntecken"],
      ogTitle: "Ålderskalkylator: född 15 mars 1990 = {AAR} år",
      ogDescription: "Födelsedatum till idag: ålder i år, månader, veckor och dagar. Exempel: född 15 mars 1990 = {ALDER}.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Ålderskalkylator",
      schemaDescription: "Beräkna din ålder i år, månader, veckor och dagar utifrån ditt födelsedatum.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hur gammal är jag exakt?", answer: "Född 15 mars 1990 är du {ALDER} per {DATO}. Fyll i ditt eget födelsedatum för att få åldern i år, månader och dagar." },
      { question: "Hur beräknas min ålder?", answer: "Vi räknar hela år, månader och dagar från ditt födelsedatum till idag." },
      { question: "Hur gammal är jag i dagar?", answer: "Åldern i dagar är antalet dagar mellan födelsedatum och idag. Exempel: född 15 mars 1990 har det gått {DAGE} per {DATO}." },
      { question: "Stjärntecken?", answer: "Ditt stjärntecken bestäms av ditt födelsedatum. Det finns 12 stjärntecken." },
      { question: "Kan jag beräkna ålder mellan två datum?", answer: "Ja. Kalkylatorn har två fält: födelsedatum och 'Beräkna ålder per datum'. Fyller du i båda räknar den hela år, månader och dagar fram till det datum du väljer — född 15 mars 1990 ger 20 år, 1 månad och 16 dagar per 1 maj 2010." },
      { question: "Hur gammal var jag den 1 maj 2010?", answer: "Född 15 mars 1990 var du 20 år, 1 månad och 16 dagar den 1 maj 2010. Sätt 'Beräkna ålder per datum' till det datum du vill se åldern på." },
      { question: "Skottår?", answer: "Ja, kalkylatorn tar hänsyn till skottår och varierande månadslängder." },
      { question: "Räkna ut ålder från personnummer?", answer: "De sex första siffrorna i ett svenskt personnummer är födelsedatumet i ordningen år, månad och dag: 900315 betyder född 15 mars 1990, som ger {ALDER} per {DATO}. Fyll in det datumet i kalkylatorn. Har du ett samordningsnummer är dagen 60 högre, så 63 ska läsas som 3. Källa: Skatteverket." },
      { question: "Hur beräknar man ålder i Excel?", answer: "Med DATEDIF. Har du födelsedatumet i A1 och det datum du vill räkna till i B1, är =DATEDIF(A1;B1;\"Y\") hela år, =DATEDIF(A1;B1;\"M\") månader och =DATEDIF(A1;B1;\"D\") dagar. Född 15 mars 1990 till {DATO} ger {AAR}, {MAANEDER_IALT} och {DAGE_TAL}. Vill du hela åldern i en cell: =DATEDIF(A1;B1;\"Y\")&\" år, \"&DATEDIF(A1;B1;\"YM\")&\" månader och \"&DATEDIF(A1;B1;\"YD\")&\" dagar\". Svensk Excel använder semikolon mellan argumenten." },
      { question: "Varför står det två åldrar för varje födelseår?", answer: "Ett födelseår ger två åldrar, eftersom födelsedagen inte alltid har inträffat: född 1 januari är du äldst i ditt år och född 31 december yngst. Därför står det en ålder från och en ålder till i tabellen på sidan, och dagar-talet för ett år spänner mer än 365 dagar. Vill du ha dag, månad och år fyller du i födelsedatumet i verktyget." },
      { question: "Hur många dagar har jag levt?", answer: "Född 15 mars 1990 har det gått {DAGE} per {DATO}. Det motsvarar {UGER} hela veckor och {MAANEDER} månader, och {TIMER} timmar — exakt 24 per dygn, aldrig 23 eller 25. Fyll i ditt födelsedatum i verktyget, så får du din egen siffra." },
      { question: "Hur många timmar har jag levt?", answer: "Det är samma tal i två steg: dagar × 24 = timmar. Född 15 mars 1990 har du levt {DAGE}, vilket är {TIMER} timmar per {DATO}. Räknas i minuter är det {MINUTTER}. Timmarna är dagarna gånger 24 och aldrig 23 eller 25, även på en dag då klockan ställs om." },
      ],
    },
    "dato": {
      slug: "dato",
      title: "Beräkna antal dagar mellan två datum",
      description: "Välj ett startdatum och ett slutdatum. Se direkt antal dagar, hela veckor, ungefärligt antal månader, arbetsdagar och helgdagar mellan datumen.",
      metaTitle: "Beräkna dagar mellan datum: 15 mar–25 sep = 194 dagar",
      metaDescription: "Hur många dagar är det kvar till ett datum? Räkna dagar mellan två datum, lägg till eller dra av dagar. Se veckor, arbetsdagar och helgdagar. Gratis.",
      keywords: ["datumkalkylator", "antal dagar mellan två datum", "dagar mellan datum", "beräkna dagar", "arbetsdagar kalkylator", "helgdagar 2026", "lägg till dagar", "datumräknare", "hur många dagar är det kvar", "dagar kvar till"],
      ogTitle: "Beräkna dagar mellan datum: 15 mar–25 sep = 194 dagar",
      ogDescription: "Hur många dagar är det kvar till ett datum? Räkna dagar mellan två datum, lägg till eller dra av dagar. Se veckor, arbetsdagar och helgdagar. Gratis.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Datumkalkylator",
      schemaDescription: "Beräkna antal dagar mellan två datum, hela veckor, ungefärligt antal månader och arbetsdagar.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hur beräknar jag dagar mellan två datum?", answer: "Välj start- och slutdatum. Kalkylatorn visar dagar, hela veckor, ungefärligt antal månader, arbetsdagar, helgdagar och lördagar/söndagar." },
      { question: "Räknar kalkylatorn arbetsdagar korrekt?", answer: "Ja. Arbetsdagar är måndag till fredag utom Sveriges rödagar. Helgdagar räknas alltså inte som arbetsdagar, och det syns i en egen kolumn." },
      { question: "Vilka helgdagar använder kalkylatorn?", answer: `Sveriges ${getHelligdage(2026, "se").length} rödagar: ${helligdagsnavne(2026, "se")}. Midsommardagen och alla helgons dag infaller alltid på en lördag. Annandag pingst — måndagen efter pingstdagen — är inte en röd dag i Sverige, till skillnad från Danmark där både pinsedag och 2. pinsedag är helligdagar.` },
      { question: "Hur många dagar är det mellan två datum?", answer: "Fyll i startdatum och slutdatum, så räknar kalkylatorn ut antalet dagar direkt. Den visar även hela veckor, ungefärligt antal månader, arbetsdagar, helgdagar och lördagar/söndagar." },
      { question: "Hur räknar jag ut antalet dagar mellan datum?", answer: "Ange det tidigare datumet som startdatum och det senare som slutdatum. Antalet dagar räknas som slutsiffrans datum minus startdatum, så avståndet är detsamma oavsett vilken veckodag datumen faller på." },
      { question: "Hur många dagar till 31 december?", answer: "Ange dagens datum som startdatum och 31 december som slutdatum, så ser du antalet dagar. Kalkylatorn tar også med helgdagar om du vill se hur många arbetsdagar som återstår." },
      { question: "Kan jag dra av dagar?", answer: "Ja! Ange ett negativt tal för att gå bakåt i tiden." },
      { question: "Skottår?", answer: "Ja, kalkylatorn hanterar skottår korrekt." },
      { question: "Hur räknar jag ut antalet dagar mellan datum i Excel?", answer: "Med =B1-A1. Har startdatumet i A1 och slutdatumet i B1 drar formeln den korta skillnaden: 1 januari 2026 till 1 januari 2027 är 365 dagar. =DATEDIF(A1;B1;\"d\") ger exakt samma tal, och med \"m\" får du hela månader (15 mars 2026 till 25 september 2026 är 194 dagar och 6 hela månader) och med \"y\" hela år. Svensk Excel använder semikolon." },
      { question: "Kan Excel räkna ut antalet dagar mellan två datum?", answer: "Ja, och det är två formler: =B1-A1 är den korta, medan =DATEDIF(A1;B1;\"d\") räknar i dagar, \"m\" i månader och \"y\" i år. DATEDIF är ett dolt namn, så det syns inte i formelassistenten, men fungerar i alla Excel-versioner. Vill du ha arbetsdagar och helgdagar med gör datokalkylatorn samma sak." },
      { question: "Hur många dagar är det i en månad?", answer: "Mellan 28 och 31 dagar. februari är kortast med 28 dagar (29 under skottår), och januari, mars, maj, juli, augusti, oktober och december har alla 31. En månad har i genomsnitt 30,44 dagar, eftersom ett år i genomsnitt har 365,2425 dagar fördelade på 12 månader." },
      { question: "Hur räknar jag ut dagar i en månad i Excel?", answer: "Sätt månadens första dag i A1 och första dagen i nästa månad i B1, så ger =B1-A1 månadens längd: 1 februari 2026 till 1 mars 2026 är 28 dagar. Skriv inte månadens sista dag — sätter du B1 = 28 februari får du 27, eftersom Excel räknar skillnaden i hela dygn. =DATEDIF(A1;B1;\"d\") ger samma tal." },
      { question: "Hur många dagar är det i ett år?", answer: "365 dagar, eller 366 under ett skottår — ett år är skottår om det är delbart med 4, med undantag för de hundraårsårtal som inte är delbara med 400. 365 dagar är 52,1 veckor, så ett kalenderår är alltid lite mer än 52 veckor." },
      { question: "Hur många arbetsdagar är det i en månad?", answer: "Det beror på vilken månad det är och vilka helgdagar som infaller i den. En månad med 31 dagar har vanligtvis 21 eller 23 arbetsdagar, och en månad med 30 dagar vanligtvis 20 eller 21. Tabellen ovan visar det exakta talet för varje månad, och hela årets summa står under den." },
      { question: "Hur många dagar är det mellan påsk och pingst?", answer: PINSE_FRA_PAASKE_SE },
      { question: "Hur många dagar är det i pingsten?", answer: PINSE_PERIODE_SE_TEKST },
      ],
    },
    "pace": {
      slug: "pace",
      title: "Löptidsberäknare - beräkna pace och deltider",
      description: "Beräkna pace i minuter per kilometer, löptid från pace och deltider för varje kilometer. För löpning, cykel och triathlon.",
      metaTitle: "Löptidsberäknare: 5 km på 25 min = 5:00 per km",
      metaDescription: "Gratis löptidsberäknare. Beräkna pace per kilometer, löptid från pace och deltider för varje kilometer. 5 km på 25 min är 5:00 per km.",
      keywords: ["löptidsberäknare", "pace kalkylator", "pace tid beräknare", "km tid beräknare", "marathon tid beräknare", "halvmarathon tid beräknare", "ironman tid beräknare", "triathlon tid beräknare", "cykel tid beräknare", "tempo per kilometer", "deltider"],
      ogTitle: "Löptidsberäknare: 5 km på 25 min = 5:00 per km",
      ogDescription: "Beräkna pace per kilometer, löptid från pace och deltider för varje kilometer.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Löptidsberäknare",
      schemaDescription: "Beräkna pace i minuter per kilometer, löptid från pace och deltider för varje kilometer.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hur beräknar jag pace på en sträcka?", answer: "Dela löptiden med sträckan. 5 km på 25 minuter är 25 dividerat med 5 = 5 minuter per kilometer, alltså 5:00 per km." },
      { question: "Hur räknar jag ut löptiden från pacen?", answer: "Multiplicera sträckan med pacen. 5 km med 5:00 per kilometer är 5 gånger 5:00 = 25 minuter." },
      { question: "Vad är deltider, och varför summerar de inte exakt?", answer: "Deltider är tiden för varje kilometer. Verktyget lägger avrundningen i sista kilometern, så deltiderna summerar till exakt den löptid du angett." },
      { question: "Kan jag använda verktyget till cykel och triathlon?", answer: "Ja. Verktyget räknar i minuter per kilometer, så samma pace kan användas till löpning, cykel, kayak och rullträning." },
      { question: "Vad är ett bra tempo för en marathon?", answer: distanceEksempelFaqSvar("maraton", "se") + " Vad som är bra för dig beror på din träning och ditt mål." },
      { question: "Vad är ett bra tempo för en halvmaraton?", answer: distanceEksempelFaqSvar("halvmaraton", "se") + " Vad som är bra för dig beror på din träning och ditt mål." },
      { question: "Vad är ett bra tempo på 10 km?", answer: distanceEksempelFaqSvar("tiaaenkilometer", "se") + " Vad som är bra för dig beror på din träning och ditt mål." },
      { question: "Hur lång tid tar ett Ironman?", answer: triatlonTotalFaqSvar("se") },
      { question: "Hur stor del av ett Ironman är cykelbenet?", answer: triatlonCykelAndelFaqSvar("se") },
      ],
    },
    "tidsberegner": {
      slug: "tidsberegner",
      title: "Tidskalkylator",
      description: "Beräkna hur lång tid det går mellan två klockslag – i timmar, minuter och decimaltimmar. Dra av en rast.",
      metaTitle: "Tidskalkylator: 08:30 till 16:45 = 8 t 15 min, dra av rast",
      metaDescription: "Beräkna hur lång tid det går mellan två klockslag. Exempel: 08:30 till 16:45 är 8 timmar och 15 minuter. Se decimaltimmar och dra av en rast.",
      keywords: ["tidskalkylator", "timmar mellan tidpunkter", "arbetstid kalkylator", "tidräknare", "timmar och minuter", "tidrapportering"],
      ogTitle: "Tidskalkylator: 08:30 till 16:45 = 8 t 15 min, dra av rast",
      ogDescription: "Beräkna hur lång tid det går mellan två klockslag. Exempel: 08:30 till 16:45 är 8 timmar och 15 minuter. Se decimaltimmar och dra av en rast.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Tidskalkylator",
      schemaDescription: "Gratis tidskalkylator. Beräkna tidsintervall mellan två klockslag och se resultatet i timmar, minuter och decimaltimmar.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Hur räknar jag ut timmar och minuter mellan två klockslag?", answer: "Ange starttid och sluttid, så räknar kalkylatorn ut skillnaden i timmar och minuter. Exempel: 08:30 till 16:45 är 8 timmar och 15 minuter." },
      { question: "Hur räknar jag ut hur lång tid det tar?", answer: "Sätt sluttiden minus starttiden. Räknar du på flera dagar, lägger du till 24 timmar per dygn, och kalkylatorn hanterar även tid över midnatt åt båda håll." },
      { question: "Hur beräknar jag arbetstid?", answer: "Ange starttid och sluttid och dra av lunchpaus. Då får du den timmar och minuter som faktiskt går på jobbet." },
      { question: "Vad är decimaltimmar?", answer: "1,5 timmar = 1 timme och 30 minuter. Används för tidrapportering." },
      { question: "Tid över midnatt?", answer: "Ja, kalkylatorn hanterar tid över midnatt automatiskt." },
      { question: "Hur räknar jag ut timmar mellan två klockslag i Excel?", answer: "Sätt starttiden i A1 och sluttiden i B1 som riktiga klockslag. =B1-A1 ger 08:30 till 16:45 som 8 timmar och 15 minuter, =(B1-A1)*24 ger 8,25 decimaltimmar och =(B1-A1)*24*60 ger 495 minuter. Svensk Excel använder semikolon som avgränsare." },
      { question: "Varför får jag ett negativt tal i Excel?", answer: "För att Excel drar sluttiden från starttiden utan att veta att nattpasset slutar följande dag. 22:00 till 06:00 ger därför -0,67 dygn. Använd =MOD(B1-A1;1)*24, så tar den med de 24 timmarna igen och visar 8 timmar — precis som kalkylatorn gör." },
      { question: "Hur räknar man ut tempo i minuter per kilometer?", answer: "Dividera loptiden i minuter med distansen i kilometer. 5 km på 25 minuter ger 25 ÷ 5 = 5:00 per kilometer, och en halvmaraton på 1 timme och 45 minuter ger 4:59 per kilometer." },
      { question: "Vad är ett bra tempo för ett maraton?", answer: "Tempot avgörs av tiden: 3 timmar och 30 minuter på 42,2 km är 4:59 per kilometer. För att hitta distansen i stället delar du tiden med tempot, så 2 timmar vid 5:00 per kilometer blir 24 km." },
      { question: "Hur många timmar finns det på ett år?", answer: timerIPeriodeFaqSvar("aar", "se") },
      { question: "Hur många timmar finns det i en vecka?", answer: timerIPeriodeFaqSvar("uge", "se") },
      { question: "Hur räknar jag om minuter till timmar?", answer: "Dividera minuterna med 60. 90 minuter ÷ 60 = 1,50 timmar, alltså 1 timme och 30 minuter. Åt andra hållet gäller timmar × 60 = minuter, så 7,5 timmar × 60 = 450 minuter." },
      { question: "Vad är 08:30 till 16:45 i timmar och minuter?", answer: "Det är 8 timmar och 15 minuter, alltså 8,25 decimaltimmar. Räkna ut det direkt i tabellen över vanliga tidsintervall ovanför, eller skriv in klockslagen i kalkylatorn." },
      { question: "Hur lägger jag ihop två tidsintervall?", answer: "Lägg ihop minuterna och dela med 60 igen. 8 timmar och 15 minuter + 5 timmar och 15 minuter är 495 + 315 = 810 minuter, och 810 ÷ 60 = 13,50 timmar, alltså 13 timmar och 30 minuter. I Excel är det =(B1-A1)*24+(D1-C1)*24, och en paus dras av i timmar med -(E1+E2), eftersom =(B1-A1)*24 inte känner en lunchpaus." },
      { question: "Varför blir summan fel när jag har en paus?", answer: "En paus måste dras av FÖR de två tidsintervallen läggs ihop. En paus på 90 minuter är mer än en timme, så 09:00-17:00 med 90 minuters paus är 390 minuter — inte 480. Drar du av den efter summeringen får du antingen ett negativt tal eller dubbelt så många minuter." },
      ],
    },
    "tidszone": {
      slug: "tidszone",
      title: "Tidszonskalkylator",
      description: "Omvandla tid mellan tidszoner och se vad klockan är i andra länder.",
      metaTitle: "Tidszoner: 12 i Sverige = 06 i New York, USA",
      metaDescription: "När det är 12 i Sverige är det 06 i New York och 03 i Los Angeles. Se tidsskillnad till 25 städer och omvandla tid mellan tidszoner. Gratis, utan konto.",
      keywords: ["tidszonskalkylator", "tidszonsomvandlare", "vad är klockan i", "tidsskillnad", "konvertera tid", "world clock", "vad är klockan i usa när det är 21 i sverige", "vad är klockan i florida usa", "vad är klockan i usa miami", "vad är klockan i texas usa", "vad är klockan i usa california", "vad är klockan i arizona usa", "vad är klockan i atlanta usa"],
      ogTitle: "Tidszoner: 12 i Sverige = 06 i New York, USA",
      ogDescription: "Tidsskillnad till 25 städer plus gratis omvandling mellan alla tidszoner.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Tidszonskalkylator",
      schemaDescription: "Gratis tidszonskalkylator. Omvandla tid mellan tidszoner.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Tidsskillnad Sverige-USA?", answer: "New York: -6 timmar. Los Angeles: -9 timmar." },
      { question: "Sommartid i Sverige?", answer: "Sista söndagen i mars till sista söndagen i oktober. UTC+2 sommar, UTC+1 vinter." },
      { question: "Vad är UTC?", answer: "Coordinated Universal Time - den internationella tidsstandarden." },
      { question: "Internationella möten?", answer: "Hitta en tid som passar i alla tidszoner." },
      { question: "Vad är klockan i Japan, Thailand, Turkiet och Spanien när det är 12 i Sverige?", answer: "I svensk sommartid är det 19 i Tokyo, 18 i Bangkok och 14 i Istanbul, medan Aten och Madrid följer Sverige och visar 12. I vintertid är det 20, 19 och 15. Tabellen visar förhållandet för vinter- och sommartid för alla 25 städer." },
      { question: "Varför skiljer sig tidsskillnaden mellan sommar och vinter?", answer: "Städer som byter samtidigt med Sverige, till exempel Aten, Madrid och London, har samma klockslag hela året. Städer som inte använder sommartid, till exempel Tokyo, Bangkok och Shanghai, ligger en timme tidigare när Sverige har sommartid." },
      { question: "Vad är tidsskillnaden till Japan, Thailand och Turkiet?", answer: "Japan är 7 timmar framåt, Thailand 6 timmar framåt och Turkiet 2 timmar framåt i svensk sommartid. I vintertid är det 8, 7 och 3 timmar. Tabellen med de tio länderna visar både vinter- och sommartid." },
      { question: "Vad är klockan i USA när det är 21 i Sverige?", answer: "15 i New York, 14 i Chicago och 12 i Los Angeles. USA ligger 6, 7 och 9 timmar efter Sverige på 337 av årets 365 dagar. USA byter andra söndagen i mars och första söndagen i november, medan Sverige byter sista söndagen i mars och sista söndagen i oktober, så under de 28 dagar där USA står på sommartid medan Sverige står på vintertid ligger städerna en timme närmare. Tabellen visar klockan i USA för alla fyra tidpunkterna." },
      { question: "Hur räknar jag ut tidsskillnaden i Excel?", answer: "Sätt tiderna i två celler och använd =B1-A1, eller =(B1-A1)*24 om cellerna inte är formaterade som Tid. Om måttidspunkten är tidigare på dygnet än starttidspunkten lägger du till =B1-A1+(B1<A1), så att ett skifte över midnat inte ger ett negativt svar." },
      { question: "Vad är klockan i Florida, Texas och Kalifornien när det är 12 i Sverige?", answer: "Florida är 06, Texas 05 och Kalifornien 03, eftersom Florida ligger i Eastern Time som New York, Texas i Central Time som Chicago och Kalifornien i Pacific Time som Los Angeles. USA har fyra tidszoner: Eastern 6 timmar efter, Central 7, Mountain 8 och Pacific 9." },
      { question: "Varför ligger Phoenix en timme efter Denver på sommaren?", answer: "Phoenix ligger i Mountain Time som Denver, men Arizona är undtaget från sommartid sedan 1967. När Sverige går på sommartid flyttar Denver med och står på 04 hela året, medan Phoenix står på 04 vinter och 03 sommar. Det är den enda av de nio delstaterna i tabellen där de två kolumnerna inte är lika." },
      ],
    },
    "rejsebudget": {
      slug: "rejsebudget",
      title: "Resebudget Kalkylator",
      description: "Beräkna din resebudget till populära resmål.",
      metaTitle: "Resebudget Kalkylator - Vad kostar en semester?",
      metaDescription: "Beräkna din resebudget till populära resmål. Se uppskattade utgifter för flyg, hotell, mat och upplevelser. Gratis resebudget kalkylator.",
      keywords: ["resebudget kalkylator", "vad kostar en semester", "semester budget", "resepris", "semesterbudget", "reseutgifter"],
      ogTitle: "Resebudget Kalkylator",
      ogDescription: "Beräkna din totala resebudget med flyg, hotell, mat och upplevelser.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Resebudget Kalkylator",
      schemaDescription: "Gratis resebudget kalkylator.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Vad kostar en veckas semester i Sydeuropa?", answer: "Typiskt 6.000-10.000 SEK per person för en standardresa." },
      { question: "När är det billigast att resa?", answer: "Lågsäsong: januari-mars och november för Sydeuropa." },
      { question: "Reseförsäkring?", answer: "Ja, alltid. EU-sjukförsäkringskortet täcker bara offentlig vård inom EU." },
      { question: "Spara på resebudgeten?", answer: "Boka i god tid, var flexibel med datum, ät lokalt." },
      ],
    },
    "bryllup": {
      slug: "bryllup",
      title: "Bröllopsbudget Kalkylator",
      description: "Beräkna din bröllopsbudget. Se utgifter för lokal, mat, fotograf.",
      metaTitle: "Bröllopsbudget Kalkylator - Vad kostar ett bröllop?",
      metaDescription: "Beräkna din bröllopsbudget. Se utgifter för lokal, mat, fotograf, musik, klänning och ringar. Genomsnittliga svenska bröllopspriser 2026.",
      keywords: ["bröllopsbudget", "vad kostar ett bröllop", "bröllop pris", "bröllop kalkylator", "bröllop utgifter"],
      ogTitle: "Bröllopsbudget Kalkylator",
      ogDescription: "Beräkna din totala bröllopsbudget.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Bröllopsbudget Kalkylator",
      schemaDescription: "Gratis bröllopsbudget kalkylator.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Vad kostar ett bröllop i Sverige?", answer: "150.000-350.000 SEK med 80-100 gäster." },
      { question: "Största utgiftsposten?", answer: "Mat och dryck: 40-50 % av budgeten." },
      { question: "Billigast att ha bröllop?", answer: "November-mars är typiskt billigare." },
      { question: "Spara på budgeten?", answer: "Buffé, DIY-dekoration, DJ istället för band." },
      ],
    },
    "konfirmation": {
      slug: "konfirmation",
      title: "Konfirmationsbudget Kalkylator",
      description: "Beräkna din budget för konfirmation.",
      metaTitle: "Konfirmationsbudget Kalkylator - Vad kostar en konfirmation?",
      metaDescription: "Beräkna din budget för konfirmation. Se utgifter för mat, lokal, kläder och fotograf. Beräkna förväntade gåvobelopp.",
      keywords: ["konfirmation budget", "konfirmation pris", "vad kostar en konfirmation", "konfirmationspresent belopp", "konfirmation kalkylator"],
      ogTitle: "Konfirmationsbudget Kalkylator",
      ogDescription: "Beräkna din totala budget för konfirmation.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Konfirmationsbudget Kalkylator",
      schemaDescription: "Gratis konfirmationsbudget kalkylator.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Vad kostar en konfirmation?", answer: konfirmationFaqSvar("se").koster },
      { question: "Gåvobelopp?", answer: konfirmationFaqSvar("se").gavebelob },
      { question: "När är konfirmation?", answer: "Typiskt april-maj i Sverige." },
      { question: "Spara på festen?", answer: "Ha festen hemma, laga maten själv." },
      ],
    },
    "braendstof": {
      slug: "braendstof",
      title: "Bränslekalkylator",
      description: `500 km bensin kostar ${helekr(bfSeBenzin.pris)} kr. Vid 15 km/l använder du ${kommatal(bfSeBenzin.maengde)} liter, och ${kommatal(bfSeBenzin.maengde)} l × ${bfSeBensinPris} kr. = ${helekr(bfSeBenzin.pris)} kr. — ${kommatal(bfSeBenzin.prisPrKm)} kr. per km. Beräkna pris, förbrukning och årlig kostnad för bensin, diesel och el.`,
      metaTitle: "Bränslekalkylator: 500 km bensin kostar 585 kr.",
      metaDescription: `500 km bensin kostar ${helekr(bfSeBenzin.pris)} kr. vid 15 km/l och ${bfSeBensinPris} kr./l — ${kommatal(bfSeBenzin.prisPrKm)} kr. per km. Beräkna pris, förbrukning och årlig kostnad.`,
      keywords: ["bränslekalkylator", "bensin kalkylator", "diesel kalkylator", "elbil kalkylator", "pris per km", "bränsleförbrukning"],
      ogTitle: "Bränslekalkylator: 500 km bensin kostar 585 kr.",
      ogDescription: `500 km bensin kostar ${helekr(bfSeBenzin.pris)} kr. — ${kommatal(bfSeBenzin.prisPrKm)} kr. per km. Beräkna pris, förbrukning och årlig kostnad för bensin, diesel och el.`,
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Bränslekalkylator",
      schemaDescription: `Beräkna pris för bensin, diesel och el: 500 km bensin kostar ${helekr(bfSeBenzin.pris)} kr. vid 15 km/l och ${bfSeBensinPris} kr./l.`,
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Vad kostar 500 km med bensin?", answer: `Vid 15 km/l använder resan ${braendstofEksempelKm} ÷ 15 = ${kommatal(bfSeBenzin.maengde)} liter. ${kommatal(bfSeBenzin.maengde)} l × ${bfSeBensinPris} kr. = ${helekr(bfSeBenzin.pris)} kr., alltså ${kommatal(bfSeBenzin.prisPrKm)} kr. per km och ${bfSePrisPrMil("benzin")} kr. per mil.` },
      { question: "Varför är diesel dyrare än bensin?", answer: `I Sverige är diesel dyrare både per liter och per kilometer, mätt 21 september 2026: bensin ${bfSeBensinPris} kr./l och diesel ${bfSeDieselPris} kr./l, alltså ${bfSeLiterprisDiff} % dyrare pr. liter (GlobalPetrolPrices). Dieseln kör ${BRAENDSTOF_FORUDSETNINGER_SE.diesel.kmPerLiter} km/l mot bensins ${BRAENDSTOF_FORUDSETNINGER_SE.benzin.kmPerLiter} km/l, men den större literprisen går inte helt vägs. ${braendstofEksempelKm} km kostar ${helekr(bfSeBenzin.pris)} kr. med bensin och ${helekr(bfSeDiesel.pris)} kr. med diesel, så ${bfSeDieselDyrare} kr. mer för diesel.` },
      { question: "Hur räknar man ut bränslekostnad?", answer: `Sträckan delad med förbrukningen ger mängden, och mängden gånger med literpriset ger kostnaden. ${braendstofEksempelKm} ÷ 15 = ${kommatal(bfSeBenzin.maengde)} liter, och ${kommatal(bfSeBenzin.maengde)} l × ${bfSeBensinPris} kr. = ${helekr(bfSeBenzin.pris)} kr.` },
      { question: "Vad kostar bränslet per mil?", answer: `En mil är 10 km, så priset per mil är priset per km × 10. Med sidans förutsättningar: bensin ${bfSePrisPrMil("benzin")} kr. per mil, diesel ${bfSePrisPrMil("diesel")} kr. per mil och el ${bfSePrisPrMil("el")} kr. per mil. Tankinstrumentet visar liter per 100 km, så ${BRAENDSTOF_FORUDSETNINGER_SE.benzin.kmPerLiter} km/l blir ${bfSeForbrukningP100} l/100 km och ${kommatal(literPrMil(BRAENDSTOF_FORUDSETNINGER_SE.benzin.kmPerLiter))} l/mil.` },
      { question: "Hur hittar jag min egen förbrukning?", answer: `Liter som fylls på delat med kilometer som körts ger ditt km/l. Fyra påfyllningar på ${BRAENDSTOF_EGENT_FORBRUG.liter} liter över ${BRAENDSTOF_EGENT_FORBRUG.km} km ger ${BRAENDSTOF_EGENT_FORBRUG.km} ÷ ${BRAENDSTOF_EGENT_FORBRUG.liter} = ${kommatal(BRAENDSTOF_EGENT_FORBRUG.km / BRAENDSTOF_EGENT_FORBRUG.liter)} km/l, alltså ${kommatal((BRAENDSTOF_EGENT_FORBRUG.liter / BRAENDSTOF_EGENT_FORBRUG.km) * 100)} liter per 100 km. Kör gärna 300-400 km på fyra fulla tankar så att du inte missar av en felavläsning på en enda påfyllning.` },
      { question: "Normal km/liter?", answer: `Bensin: 12-18 km/l (${kommatal(literPr100km(18))}-${kommatal(literPr100km(12))} l/100 km). Diesel: 15-22 km/l. El: 15-20 kWh/100 km.` },
      { question: "Är elbilar billigare?", answer: `Ja, om man bara räknar drivmedlet: ${bfSeBesparelse("benzin")} % billigare per km än bensin (${kommatal(bfSeBenzin.prisPrKm)} mot ${kommatal(bfSeEl.prisPrKm)} kr.) och ${bfSeBesparelse("diesel")} % billigare än diesel. Beräkningen använder ${bfSeBensinPris} kr./l bensin, ${bfSeDieselPris} kr./l diesel och ${bfSeElPris} kr./kWh el. Offentlig laddning på 3-6 kr./kWh gör el dyrare än bensin över ${kommatal(bfSeBenzin.prisPrKm / (BRAENDSTOF_FORUDSETNINGER_SE.el.kwhPer100km / 100))} kr./kWh.` },
      { question: "Vad påverkar förbrukningen?", answer: "Körstil, hastighet, väder, däcktryck och luftkonditionering. Ett typiskt bensinbil kör 12-18 km/l, och fel däcktryck ensamt kan flytta förbrukningen med flera procent." },
      ],
    },
    "bil": {
      slug: "bil",
      title: "Bilkostnadskalkylator",
      description: "Beräkna vad det verkligen kostar att äga och köra bil.",
      metaTitle: "Bilkostnadskalkylator - Se vad din bil kostar",
      metaDescription: "Se vad din bil verkligen kostar. Typiskt: 3,50-6,00 SEK/km inkl. värdeminskning, bränsle, försäkring och skatt. Gratis kalkylator 2026.",
      keywords: ["bil kalkylator", "bilkostnader", "bilutgifter", "elbil vs bensin", "bil pris per km", "värdeminskning bil"],
      ogTitle: "Bilkostnadskalkylator",
      ogDescription: "Gratis bilkalkylator. Beräkna de verkliga kostnaderna för att äga bil.",
      category: "Vardag",
      breadcrumbCategory: "Vardag",
      breadcrumbCategoryHref: "/kategori/hverdag",
      schemaName: "Bilkostnadskalkylator",
      schemaDescription: "Gratis bilkalkylator. Beräkna bilkostnader.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Vad kostar det att äga bil?", answer: "Typiskt 3,50-6,00 SEK/km. För 15.000 km/år = ca. 5.000-8.000 SEK/mån." },
      { question: "Största utgiften?", answer: "Värdeminskning: en ny bil tappar 20-25 % första året." },
      { question: "Elbil billigare?", answer: "Lägre drift men högre inköpspris. Över tid ofta billigare." },
      { question: "Pris per km?", answer: "Samla alla årliga utgifter och dela med körda km." },
      ],
    },
    "valuta": {
      slug: "valuta",
      title: "Valutakalkylator",
      description: "Omvandla mellan SEK, EUR, USD, GBP, NOK, DKK och många fler.",
      metaTitle: "Valutakalkylator - Omvandla valuta online",
      metaDescription: "Gratis valutakalkylator. Omvandla mellan SEK, EUR, USD, GBP, NOK, DKK och många fler valutor. Se vägledande kurser.",
      keywords: ["valutakalkylator", "valutaomvandlare", "omvandla valuta", "sek till euro", "dollar till kronor", "valutakurs", "växla pengar"],
      ogTitle: "Valutakalkylator",
      ogDescription: "Omvandla mellan svenska kronor och andra valutor.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Valutakalkylator",
      schemaDescription: "Gratis valutakalkylator. Omvandla valuta.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "SEK till EUR?", answer: "Svenska kronan flyter fritt. Kursen påverkas av Riksbankens ränta och marknadsförhållanden." },
      { question: "Varför svänger kurser?", answer: "Räntenivåer, inflation, handelsbalans och politisk stabilitet." },
      { question: "Var växla?", answer: "Banker, växlingskontor, flygplatser. Wise erbjuder ofta bättre kurser." },
      { question: "Köp- vs säljkurs?", answer: "Banken köper billigare och säljer dyrare. Skillnaden = spread." },
      ],
    },
    "renteberegner": {
      slug: "renteberegner",
      title: "Räntekalkylator",
      description: `${formatBelob(renteHoved.hovedstol, "se")} kr i ${renteHoved.loebetid} år till ${renteHoved.aarsrente} % ränta kostar ${formatBelob(renteHoved.maanedligBetalning, "se")} kr i månaden i ett annuitetslån. Total ränta: ${formatBelob(renteHoved.samletRante, "se")} kr.`,
      metaTitle: `Räntekalkylator: ${formatBelob(renteHoved.hovedstol, "se")} kr i ${renteHoved.loebetid} år = ${formatBelob(renteHoved.maanedligBetalning, "se")} kr/mån`,
      metaDescription: `Annuitetslån på ${formatBelob(renteHoved.hovedstol, "se")} kr med ${renteHoved.aarsrente} % ränta i ${renteHoved.loebetid} år: ${formatBelob(renteHoved.maanedligBetalning, "se")} kr i månaden och ${formatBelob(renteHoved.samletRante, "se")} kr i total ränta. Beräkna även rak amortering.`,
      keywords: ["räntekalkylator", "lånekalkylator", "beräkna lån", "månatlig betalning", "annuitetslån", "ränteberäkning"],
      ogTitle: `Räntekalkylator: ${formatBelob(renteHoved.hovedstol, "se")} kr i ${renteHoved.loebetid} år = ${formatBelob(renteHoved.maanedligBetalning, "se")} kr/mån`,
      ogDescription: `${formatBelob(renteHoved.hovedstol, "se")} kr i ${renteHoved.loebetid} år till ${renteHoved.aarsrente} %: ${formatBelob(renteHoved.maanedligBetalning, "se")} kr i månaden och ${formatBelob(renteHoved.samletRante, "se")} kr i total ränta.`,
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Räntekalkylator",
      schemaDescription: "Beräkna månadskostnad och total ränta på annuitetslån eller rak amortering.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Annuitetslån vs serielån?", answer: "Annuitetslån: fast betalning. Serielån: fast amortering, sjunkande betalning." },
      { question: `Vad blir betalningen på ${formatBelob(renteHoved.hovedstol, "se")} kr med ${renteHoved.aarsrente} % ränta i ${renteHoved.loebetid} år?`, answer: `Ca ${formatBelob(renteHoved.maanedligBetalning, "se")} kr i månaden med annuitetslån, totalt ${formatBelob(renteHoved.samletRante, "se")} kr i ränta under de ${Math.round(renteHoved.antalMaaneder)} betalningarna.` },
      { question: "Effektiv ränta?", answer: "Årliga kostnader inkl. avgifter." },
      { question: "Vad är formeln för ett annuitetslån?", answer: `Betalningen är P × r ÷ (1 − (1 + r)^-n), där r är månadsräntan och n antal månader. Ett lån på ${formatBelob(renteFormel.hovedstol, "se")} kr till ${renteFormel.aarsrente} % i ${renteFormel.loebetid} år ger ${formatBelob(renteFormel.maanedligBetalning, "se")} kr i månaden — ${Math.round(renteFormel.antalMaaneder)} månader, ${formatBelob(renteFormel.samletBetaling, "se")} kr i alt varav ${formatBelob(renteFormel.samletRante, "se")} kr är ränta.` },
      { question: "Hur räknar man ut effektiv ränta?", answer: "Den effektiva årsräntan är (1 + månadsränta)^12 − 1. En månadsränta på 1 % blir 12,68 % per år, och en nominell årsränta på 4 % ger en månadsränta på 0,3333 %, vilket är 4,07 % effektivt." },
      { question: "Avdrag?", answer: "Kontrollera Skatteverket för avdragsregler." },
      { question: "Hur räknar jag ett annuitetslån i Excel?", answer: `Använd BETALNING med semikolon mellan argumenten: =BETALNING(${formatBelob(renteHoved.aarsrente / 100, "se", 2)}/12;${Math.round(renteHoved.antalMaaneder)};-${renteHoved.hovedstol}) ger ${formatBelob(renteHoved.maanedligBetalning, "se")} kr i månaden på ${formatBelob(renteHoved.hovedstol, "se")} kr under ${renteHoved.loebetid} år.` },
      ],
    },
    "opsparing": {
      slug: "opsparing",
      title: "Sparkalkylator",
      description: "Se vad ditt sparande växer till med ränta på ränta.",
      metaTitle: "Sparkalkylator - Ränta på ränta kalkylator",
      metaDescription: "Se vad ditt sparande växer till. Exempel: 1.000 SEK/mån i 30 år med 5 % ränta = 830.000 SEK. Gratis kalkylator.",
      keywords: ["sparkalkylator", "ränta på ränta", "beräkna sparande", "compound interest", "investering kalkylator"],
      ogTitle: "Sparkalkylator",
      ogDescription: "Beräkna vad ditt sparande växer till med ränta på ränta.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Sparkalkylator",
      schemaDescription: "Gratis sparkalkylator. Beräkna ränta på ränta.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Vad är ränta på ränta?", answer: "Du tjänar ränta på räntan. Över tid accelererar detta ditt sparande." },
      { question: "Hur mycket spara?", answer: "10-20 % av inkomsten. Även små belopp växer." },
      { question: "Realistisk ränta?", answer: "Aktier: ~7 %. Obligationer: 2-4 %. Bank: under 1 %." },
      ],
    },
    "laaneberegner": {
      slug: "laaneberegner",
      title: "Lånekalkylator",
      description: "Beräkna månatlig betalning och jämför lån.",
      metaTitle: "Lånekalkylator",
      metaDescription: "Beräkna månatlig betalning och jämför lån. Gratis kalkylator.",
      keywords: ["laaneberegner", "lånekalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Lånekalkylator",
      ogDescription: "Beräkna månatlig betalning och jämför lån.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Lånekalkylator",
      schemaDescription: "Gratis lånekalkylator. Beräkna månatlig betalning och jämför lån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hur använder jag denna kalkylator?", answer: "Ange dina uppgifter och se resultatet direkt. Lånekalkylator är gratis och enkel att använda." },
      { question: "Är resultaten korrekta?", answer: "Kalkylatorn ger en god uppskattning. Individuella förhållanden kan påverka det slutliga resultatet." },
      { question: "Kan jag använda kalkylatorn på mobilen?", answer: "Ja, kalkylatorn är fullt responsiv och fungerar på alla enheter." },
      ],
    },
    "billaan": {
      slug: "billaan",
      title: "Billånkalkylator",
      description: "Beräkna ditt billån. Se månatlig betalning.",
      metaTitle: "Billånkalkylator",
      metaDescription: "Beräkna ditt billån. Se månatlig betalning. Gratis kalkylator.",
      keywords: ["billaan", "billånkalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Billånkalkylator",
      ogDescription: "Beräkna ditt billån. Se månatlig betalning.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Billånkalkylator",
      schemaDescription: "Gratis billånkalkylator. Beräkna ditt billån. Se månatlig betalning.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hur använder jag denna kalkylator?", answer: "Ange dina uppgifter och se resultatet direkt. Billånkalkylator är gratis och enkel att använda." },
      { question: "Är resultaten korrekta?", answer: "Kalkylatorn ger en god uppskattning. Individuella förhållanden kan påverka det slutliga resultatet." },
      { question: "Kan jag använda kalkylatorn på mobilen?", answer: "Ja, kalkylatorn är fullt responsiv och fungerar på alla enheter." },
      ],
    },
    "leasing": {
      slug: "leasing",
      title: LEASING_SE.title,
      description: LEASING_SE.description,
      metaTitle: "Fåretagsleasing bil - beräkna leasingkostnaden",
      metaDescription: LEASING_SE.metaDescription,
      keywords: ["leasing", "leasing kalkylator", "leasingkostnad", "leasing vs billån", "fåretagsleasing bil", "kalkylator", "gratis", "2026"],
      ogTitle: "Fåretagsleasing bil - beräkna leasingkostnaden",
      ogDescription: LEASING_SE.ogDescription,
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Leasingkalkylator",
      schemaDescription: LEASING_SE.schemaDescription,
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: LEASING_SE.faqKostnadQuestion, answer: LEASING_SE.faqKostnadAnswer },
      { question: "Vad är värdetabet på en leasingbil?", answer: LEASING_SE.faqVaerdetabAnswer },
      { question: "Blir leasing dyrare eller billigare än ett billån?", answer: leasingSammenlignFaqSvar(LEASING_SAMMENLIGN, "se") },
      { question: "Vad är fåretagsleasing och vad kostar det?", answer: LEASING_SE.faqFaretagAnswer },
      { question: "Kan jag ändra bilpris, restvärde, ränta och löptid?", answer: "Ja. Alla fält är redigerbara, så att du kan få en beräkning som följer det leasingavtal du jämför." },
      { question: "Är resultatet korrekt?", answer: "Kalkylatorn ger en god uppskattning utifrån effektiv ränta och en genomsnittlig gällande gäld. Den slutliga kostnaden beror på leasingavtalets villkor, till exempel bonus och serviceavgifter." },
      ],
    },
    "forbrugslaan": {
      slug: "forbrugslaan",
      title: "Konsumtionslån Kalkylator",
      description: "Beräkna månatlig betalning på konsumtionslån.",
      metaTitle: "Konsumtionslån Kalkylator",
      metaDescription: "Beräkna månatlig betalning på konsumtionslån. Gratis kalkylator.",
      keywords: ["forbrugslaan", "konsumtionslån kalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Konsumtionslån Kalkylator",
      ogDescription: "Beräkna månatlig betalning på konsumtionslån.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Konsumtionslån Kalkylator",
      schemaDescription: "Gratis konsumtionslån kalkylator. Beräkna månatlig betalning på konsumtionslån.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hur använder jag denna kalkylator?", answer: "Ange dina uppgifter och se resultatet direkt. Konsumtionslån Kalkylator är gratis och enkel att använda." },
      { question: "Är resultaten korrekta?", answer: "Kalkylatorn ger en god uppskattning. Individuella förhållanden kan påverka det slutliga resultatet." },
      { question: "Kan jag använda kalkylatorn på mobilen?", answer: "Ja, kalkylatorn är fullt responsiv och fungerar på alla enheter." },
      ],
    },
    "gaeldsfri": {
      slug: "gaeldsfri",
      title: "Skuldfri Kalkylator",
      description: "Beräkna din väg ut ur skuld. Jämför lavin- och snöbollsmetoden.",
      metaTitle: "Skuldfri Kalkylator",
      metaDescription: "Beräkna din väg ut ur skuld. Jämför lavin- och snöbollsmetoden. Gratis kalkylator.",
      keywords: ["gaeldsfri", "skuldfri kalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Skuldfri Kalkylator",
      ogDescription: "Beräkna din väg ut ur skuld. Jämför lavin- och snöbollsmetoden.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Skuldfri Kalkylator",
      schemaDescription: "Gratis skuldfri kalkylator. Beräkna din väg ut ur skuld. Jämför lavin- och snöbollsmetoden.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hur använder jag denna kalkylator?", answer: "Ange dina uppgifter och se resultatet direkt. Skuldfri Kalkylator är gratis och enkel att använda." },
      { question: "Är resultaten korrekta?", answer: "Kalkylatorn ger en god uppskattning. Individuella förhållanden kan påverka det slutliga resultatet." },
      { question: "Kan jag använda kalkylatorn på mobilen?", answer: "Ja, kalkylatorn är fullt responsiv och fungerar på alla enheter." },
      ],
    },
    "boliglaan": {
      slug: "boliglaan",
      title: "Bolånekalkylator",
      description: "Beräkna ditt bolån. Se månatlig betalning och ränteavdrag.",
      metaTitle: "Bolånekalkylator",
      metaDescription: "Beräkna ditt bolån. Se månatlig betalning och ränteavdrag. Gratis kalkylator.",
      keywords: ["boliglaan", "bolånekalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Bolånekalkylator",
      ogDescription: "Beräkna ditt bolån. Se månatlig betalning och ränteavdrag.",
      category: "Bostad",
      breadcrumbCategory: "Bostad",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Bolånekalkylator",
      schemaDescription: "Gratis bolånekalkylator. Beräkna ditt bolån. Se månatlig betalning och ränteavdrag.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Hur mycket kan jag låna?", answer: "Normalt upp till 85 % av bostadens värde. 15 % kontantinsats krävs." },
      { question: "Fast vs rörlig ränta?", answer: "Fast: fast betalning under avtalad period. Rörlig: ändras med marknaden, ofta lägre." },
      { question: "Ränteavdrag?", answer: "Du kan dra av 30 % av räntekostnader upp till 100.000 SEK och 21 % däröver via Skatteverket." },
      { question: "Amorteringsfrihet?", answer: "Vissa banker erbjuder amorteringsfrihet i perioder. Krav på amortering enligt Finansinspektionen." },
      ],
    },
    "elberegner": {
      slug: "elberegner",
      title: "Elkalkylator",
      description: "Beräkna din elförbrukning och se vad dina apparater kostar i ström.",
      metaTitle: "Elkalkylator",
      metaDescription: "Beräkna din elförbrukning och se vad dina apparater kostar i ström. Gratis kalkylator.",
      keywords: ["elberegner", "elkalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Elkalkylator",
      ogDescription: "Beräkna din elförbrukning och se vad dina apparater kostar i ström.",
      category: "Bostad",
      breadcrumbCategory: "Bostad",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Elkalkylator",
      schemaDescription: "Gratis elkalkylator. Beräkna din elförbrukning och se vad dina apparater kostar i ström.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Beräkna elförbrukning?", answer: "Watt × timmar / 1000 = kWh. 100W × 10t / 1000 = 1 kWh." },
      { question: "Pris per kWh i Sverige?", answer: "Varierar mycket. Typiskt 0,50-2,50 SEK/kWh beroende på elområde och spotpris." },
      { question: "När är elen billigast?", answer: "Som regel om natten och mitt på dagen, när det är mycket vind- och solkraft. Nättariffen är högst kl. 17-21, så kvällen är nästan alltid dyrast." },
      { question: "När kommer morgondagens elpriser?", answer: "Spotpriserna för nästa dygn fastställs på elbörsen och publiceras normalt runt kl. 13. Därefter kan du se morgondagens timmar i grafen." },
      { question: "Hur stor är elskatten 2027?", answer: "Energiskatten på el är cirka 0,45 SEK/kWh med moms (2027). Det är en statlig skatt på elektricitet som ingår i elpriset." },
      { question: "Största elslukarna?", answer: "Torktumlare (3000W), ugn (2500W), vattenkokare (2000W)." },
      { question: "Spara el?", answer: "Stäng av standby, välj A+++-märkta apparater, LED-lampor." },
      ],
    },
    "solceller": {
      slug: "solceller",
      title: "Solcellskalkylator",
      description: "Beräkna besparing och återbetalningstid för solceller.",
      metaTitle: "Solcellskalkylator",
      metaDescription: "Beräkna besparing och återbetalningstid för solceller. Gratis kalkylator.",
      keywords: ["solceller", "solcellskalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Solcellskalkylator",
      ogDescription: "Beräkna besparing och återbetalningstid för solceller.",
      category: "Bostad",
      breadcrumbCategory: "Bostad",
      breadcrumbCategoryHref: "/kategori/bolig",
      schemaName: "Solcellskalkylator",
      schemaDescription: "Gratis solcellskalkylator. Beräkna besparing och återbetalningstid för solceller.",
      schemaCategory: "UtilitiesApplication",
      faqItems: [
      { question: "Pris i Sverige?", answer: "70.000-120.000 SEK för 4-8 kWp inkl. montering. Grönt avdrag på 20 %." },
      { question: "Återbetalningstid?", answer: "Typiskt 8-14 år beroende på elpris och läge." },
      { question: "Sälja överskottsel?", answer: "Du kan sälja överskottsel till elnätet och få skattereduktion." },
      { question: "Batteri?", answer: "Ökar självförsörjningsgraden men ökar återbetalningstiden." },
      ],
    },
    "timepris": {
      slug: "timepris",
      title: "Timpris Kalkylator",
      description: "Hitta ditt freelance timpris inkl. skatt, semester och drift.",
      metaTitle: "Timpris Kalkylator",
      metaDescription: "Hitta ditt freelance timpris inkl. skatt, semester och drift. Gratis kalkylator.",
      keywords: ["timepris", "timpris kalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Timpris Kalkylator",
      ogDescription: "Hitta ditt freelance timpris inkl. skatt, semester och drift.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Timpris Kalkylator",
      schemaDescription: "Gratis timpris kalkylator. Hitta ditt freelance timpris inkl. skatt, semester och drift.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Beräkna timpris som frilansare?", answer: "Börja med önskad nettolön, lägg till skatt (~40 %), drift, semester, sjukdom och admin-tid." },
      { question: "Normalt konsult-timpris?", answer: markedsprisFaqSvar("se") },
      { question: "Moms på timpris?", answer: "Ja, 25 % moms om omsättning över ca. 80.000 SEK/år. Registrera hos Skatteverket." },
      { question: "Fakturerbara timmar?", answer: "Realistiskt 100-130 timmar/månad." },
      ],
    },
    "termin": {
      slug: "termin",
      title: "Beräknad Förlossning Kalkylator",
      description: "Beräkna ditt beräknade förlossningsdatum och se graviditetsvecka.",
      metaTitle: "Beräknad Förlossning Kalkylator",
      metaDescription: "Beräkna ditt beräknade förlossningsdatum och se graviditetsvecka. Gratis kalkylator.",
      keywords: ["termin", "beräknad förlossning kalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Beräknad Förlossning Kalkylator",
      ogDescription: "Beräkna ditt beräknade förlossningsdatum och se graviditetsvecka.",
      category: "Hälsa",
      breadcrumbCategory: "Hälsa",
      breadcrumbCategoryHref: "/kategori/sundhed",
      schemaName: "Beräknad Förlossning Kalkylator",
      schemaDescription: "Gratis beräknad förlossning kalkylator. Beräkna ditt beräknade förlossningsdatum och se graviditetsvecka.",
      schemaCategory: "HealthApplication",
      faqItems: [
      { question: "Hur beräknas beräknat förlossningsdatum?", answer: "280 dagar (40 veckor) från första dagen i senaste menstruationen." },
      { question: "Hur exakt?", answer: "Ca. 5 % föds på beräknat datum. De flesta mellan vecka 38 och 42." },
      { question: "Föräldraledighet i Sverige?", answer: "480 dagar totalt, varav 90 dagar öronmärkta per förälder. Via Försäkringskassan." },
      { question: "Tre trimestrar?", answer: "1:a trimestern: vecka 1-12. 2:a trimestern: vecka 13-26. 3:e trimestern: vecka 27-40." },
      ],
    },
    "moms": {
      slug: "moms",
      title: "Momskalkylator",
      description: "Beräkna svensk moms på 25 %, 12 % eller 6 %. Lägg till 1 000 kr. och få 1 250 kr. Dra av moms eller hitta momsandelen.",
      metaTitle: "Momskalkylator: 1 000 kr. exkl. moms + 25 % = 1 250 kr.",
      metaDescription: "Beräkna svensk moms på 25 %, 12 % eller 6 %. Lägg till 1 000 kr. och få 1 250 kr. Dra av moms eller hitta momsandelen.",
      keywords: ["moms", "momskalkylator", "kalkylator", "gratis", "2026"],
      ogTitle: "Momskalkylator: 1 000 kr. exkl. moms + 25 % = 1 250 kr.",
      ogDescription: "Beräkna svensk moms på 25 %, 12 % eller 6 %. Lägg till 1 000 kr. och få 1 250 kr. Dra av moms eller hitta momsandelen.",
      category: "Ekonomi",
      breadcrumbCategory: "Ekonomi",
      breadcrumbCategoryHref: "/kategori/oekonomi",
      schemaName: "Momskalkylator",
      schemaDescription: "Gratis momskalkylator. Beräkna svensk moms på 25 %, 12 % och 6 % med priser inkl. och exkl. moms.",
      schemaCategory: "FinanceApplication",
      faqItems: [
      { question: "Vilka momssatser finns i Sverige?", answer: "Standardsatsen är 25 %. För livsmedel, restaurang och hotell finns 12 %, medan böcker, kollektivtrafik och kultur ofta omfattas av 6 %." },
      { question: "Hur beräknar man moms vid 25 %, 12 % och 6 %?", answer: "Lägg till: 1 000 kr × 1,25 = 1 250 kr, × 1,12 = 1 120 kr eller × 1,06 = 1 060 kr. Dra av: dividera beloppet inkl. moms med samma faktor." },
      { question: "Vad är momsandelen i ett pris inklusive moms?", answer: "Momsandelen är cirka 20 % vid 25 % moms, 10,71 % vid 12 % och 5,66 % vid 6 %." },
      { question: "När kan företag dra av moms?", answer: "Momsregistrerade företag kan dra av ingående moms och rapporterar till Skatteverket." },
      { question: "Hur räknar man ut moms baklänges?", answer: "Del priset med 1,25: 1 250 kr inkl. moms ÷ 1,25 = 1 000 kr exkl. moms, och momsen var 250 kr. Kortvägen är att ta 20 % av priset (1 250 × 0,20 = 250), men den ger ett runt tal på 499 kr — 499 ÷ 1,25 = 399,20 kr exkl. moms." },
      { question: "Hur beräknar man moms i Excel?", answer: "Svensk Excel har ingen inbyggd momsfunktion, så du skriver formeln själv: =A1*1,25 lägger till moms, =A1/1,25 räknar baklänges och =A1*0,20 ger momsandelen. Använd semikolon som argumentavskiljare i svensk Excel och se till att cellen är formaterad som Tal, inte text." },
      { question: "Vad är momssatsen i Tyskland?", answer: landSvarSprogholdig("DE", "se", MOMS_FAQ_FORMAT.se) },
      { question: "Vad är momssatsen i Holland?", answer: landSvarSprogholdig("NL", "se", MOMS_FAQ_FORMAT.se) },
      { question: "Vilket EU-land har lägst och högst momssats?", answer: satsUdenraekkeSvar("se", MOMS_FAQ_FORMAT.se) },
      { question: "Vad är momssatsen i Norge?", answer: landSvarSprogholdig("NO", "se", MOMS_FAQ_FORMAT.se) },
      { question: "Hur mycket moms är det på mat i Sverige?", answer: "På mat, restaurang och hotell är satsen 12 %, så 100 kr. exkl. moms kostar 112 kr. inkl. moms. Böcker, kollektivtrafik och kultur har 6 % (100 kr. blir 106 kr.). Standardvaror har 25 % (100 kr. blir 125 kr.). I Danmark finns ingen reducerad sats, så mat där är 25 %." },
      { question: importmomsSvar("se").spg1, answer: importmomsSvar("se").svar1 },
      { question: importmomsSvar("se").spg2, answer: importmomsSvar("se").svar2 },
      ],
    },
  };

// ─── LOOKUP FUNCTIONS ────────────────────────────────────────────────────────

// /lommeregner and the random tools live in their own module (Danish only).
const siderPrAar = new Map<number, Record<Locale, Record<string, PageData>>>();

/** All pages for the rate year `aar`, built on first use. */
function siderFor(aar: number): Record<Locale, Record<string, PageData>> {
  let sider = siderPrAar.get(aar);
  if (!sider) {
    sider = { da: { ...byggDaSider(aar), ...TILFAELDIG_PAGES }, no: noPages, se: sePages };
    siderPrAar.set(aar, sider);
  }
  return sider;
}

/**
 * Sider, hvis tekst afhænger af dagens dato, og derfor må regnes **ved
 * hvert kald** frem for ved modulens import.
 *
 * `/alder` skrev "36 år, 6 måneder og 10 dage pr. 25. september 2026" i
 * `description`, `metaDescription`, `ogDescription` og fire FAQ-svar. Da
 * `allPages` er et modul-niveau-`const`, ville de tal være frosset ved
 * processens start — altså ved deploy, ikke ved build — og blive dagsvis
 * mere forkert i Googles snippet. Pladsholderne `{ALDER}`, `{DATO}` og
 * resten løses nu her, af `alderLevet` og `foedselsaarRaekker`: de samme
 * moduler som selve værktøjet bruger.
 *
 * Kaldet sker i `getPageData`, som både `generateMetadata` og sidens egen
 * render går igennem. `/alder` er dynamisk, fordi den læser `getLocale()`,
 * der læser `headers()` — tallene er altså et rigtigt serverkald og ikke en
 * frossen byggeværdi. Det er samme mønster som `/dato`s nedtællinger.
 */
const LEVENDE_SIDER = new Set(["alder", "dato"]);

/** Dagens dato i sidens egen tidszone, så tallene ikke er en dag bag. */
function referenceDato(locale: Locale): string {
  return iDagPaSiden(new Date(), locale);
}

function medLevendeTekst(
  side: PageData,
  slug: string,
  locale: Locale
): PageData {
  if (!LEVENDE_SIDER.has(slug)) return side;

  // `/dato` har ét token, `{DAGE_TIL_DEC}`, og det er hele «58 dage» /
  // «58 dagar». Datoens navn står i titlen selv, fordi det er forskelligt
  // pr. sprog og ikke ændrer sig med dagen — kun dagene gør det.
  if (slug === "dato") {
    const { kort } = dageTilDecember(locale === "se" ? "se" : "da", new Date());
    const saet = (tekst: string) => tekst.replaceAll("{DAGE_TIL_DEC}", kort);
    return {
      ...side,
      metaTitle: saet(side.metaTitle),
      metaDescription: saet(side.metaDescription),
      ogTitle: saet(side.ogTitle),
      ogDescription: saet(side.ogDescription),
    };
  }

  const vaerdier = alderSideTekst(referenceDato(locale), locale);
  const saet = (tekst: string) => erstatAlderTokens(tekst, vaerdier);
  return {
    ...side,
    description: saet(side.description),
    // `metaTitle`/`ogTitle` er ikke rørt før 3/10, fordi ingen af dem havde et
    // token. /alders har nu `{AAR}` i titlen (se `alder-side-tekst.ts`), så
    // uden disse to linjer ville titlen løbe ud i Google som «{AAR} år».
    metaTitle: saet(side.metaTitle),
    metaDescription: saet(side.metaDescription),
    ogTitle: saet(side.ogTitle),
    ogDescription: saet(side.ogDescription),
    faqItems: side.faqItems.map((item) => ({ ...item, answer: saet(item.answer) })),
  };
}

/**
 * Page data for `slug`. `aar` is the rate year the copy describes; a year
 * without a rate file falls back to the nearest one that has.
 */
export function getPageData(slug: string, locale: Locale, aar: number = AKTIVT_AAR): PageData | undefined {
  const side = siderFor(aar === AKTIVT_AAR ? aar : naermesteSatsAar(aar))[locale]?.[slug];
  return side ? medLevendeTekst(side, slug, locale) : undefined;
}

export function getAvailableSlugs(locale: Locale): string[] {
  return Object.keys(siderFor(AKTIVT_AAR)[locale] || {});
}
