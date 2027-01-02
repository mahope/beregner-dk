"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { trackCalculation, initScrollDepthTracking } from "@/lib/analytics";
import { ShareCalculation } from "@/components/ShareCalculation";
import { PrintResult } from "@/components/PrintResult";
import { InputField } from "@/components/InputField";
import { generateShareableLink, getStateFromUrl, CalculationState } from "@/lib/calculation-state";
import { ModeSelector, ModeOption } from "@/components/ModeSelector";
import { AnimatedNumber, CopyResultButton, ResetButton } from "@/components/ui";
import { ResultCard } from "@/components/ui/ResultCard";
import { useLocale } from "@/components/LocaleProvider";
import { formatNumber, formatSvenskText } from "@/lib/format";
import {
  laegProcentTil,
  procentForskel,
  procentForskelMellemTal,
  procentRabat,
  procentRetning,
  rabatProcent,
  RABAT_EKSEMPEL,
  traekProcentFra,
  decimalerFor,
  PROCENT_TILLAEG_EKSEMPEL,
} from "@/lib/procent";
import type { Locale } from "@/lib/i18n";

type BeregningsMode = "find-procent" | "find-resultat" | "find-heltal" | "stigning" | "forskel" | "rabat" | "tillaeg";

/** Om procenten lægges til eller trækkes fra i tillaeg-tilstanden. */
type TillaegRetning = "til" | "fra";

const labels = {
  da: {
    modeFindProcentLabel: "Find procent",
    modeFindProcentDesc: "X er ? % af Y",
    modeFindResultatLabel: "Find resultat",
    modeFindResultatDesc: "X % af Y = ?",
    modeFindHeltalLabel: "Find heltal",
    modeFindHeltalDesc: "X er Y % af ?",
    modeStigningLabel: "Procentvis ændring",
    modeStigningDesc: "Fra X til Y = ? %",
    modeForskelLabel: "Forskel mellem to tal",
    modeForskelDesc: "Hvor stor er forskellen?",
    modeRabatLabel: "Rabat i procent",
    modeRabatDesc: "Pris før → pris efter = ? %",
    modeTillaegLabel: "Læg til / træk fra",
    modeTillaegDesc: "X % til eller fra Y",
    tillaegRetningLabel: "Om procenten lægges til eller trækkes fra",
    tillaegTilLabel: "Læg til",
    tillaegFraLabel: "Træk fra",
    tillaegBeloebLabel: "Beløb (kr.)",
    tillaegProcentLabel: "Procent (%)",
    tillaegAendringLabel: "Ændring",
    modeSelectorName: "Beregningstype",
    ariaDeltalTael: "Del-tal (tælleren)",
    ariaHeltalNaev: "Heltal (nævneren)",
    ariaProcent: "Procent",
    ariaGrundvaerdi: "Grundværdi",
    ariaDelVaerdi: "Del-værdi",
    ariaStartvaerdi: "Startværdi",
    ariaSlutvaerdi: "Slutværdi",
    ariaFoersteTal: "Første tal",
    ariaAndetTal: "Andet tal",
    ariaResultProcent: "Resultat procent",
    ariaResult: "Resultat",
    ariaResultHeltal: "Resultat heltal",
    ariaProcentvis: "Procentvis ændring",
    wordEr: "er",
    wordAf: "af",
    wordPctAf: "% af",
    wordFra: "Fra",
    wordTil: "til",
    wordOg: "og",
    valueNotZero: "Værdien kan ikke være nul",
    resultHeading: "Resultat",
    quickReference: "Hurtig reference",
    formulas: "Formler",
    formulaProcent: "Procent = (Del / Heltal) × 100",
    formulaDel: "Del = (Procent / 100) × Heltal",
    formulaHeltal: "Heltal = Del × (100 / Procent)",
    formulaAendring: "Ændring = ((Ny - Gammel) / Gammel) × 100",
    calcName: "Procentberegner",
    explainFindProcent: (deltal: string, pct: string, heltal: string) => `${deltal} er ${pct} % af ${heltal}`,
    explainFindResultat: (procent: string, baseVal: string, val: string) => `${procent} % af ${baseVal} er ${val}`,
    explainFindHeltal: (deltal: string, procent: string, val: string) => `Hvis ${deltal} er ${procent} %, så er 100 % = ${val}`,
    explainStigning: (erStigning: boolean, fra: string, til: string, pct: string) =>
      `${erStigning ? "Stigning" : "Fald"} fra ${fra} til ${til} er ${pct} %`,
    forklarNegativStart: (stiger: boolean, fra: string, til: string, pct: string) =>
      `Ændringen fra ${fra} til ${til} er ${pct} %. Startværdien er negativ, så fortegnet vender: tallet ${stiger ? "stiger" : "falder"}, men procenten bliver ${stiger ? "negativ" : "positiv"}.`,
    forklarAendring: (a: string, b: string, pct: string) =>
      `Regnet fra ${a} er bevægelsen til ${b} ${pct} %.`,
    forklarDifferens: (pct: string) => `Regnet på middelværdien er forskellen ${pct} %.`,
    udefineretDifferens: "Middelværdien er 0, så forskellen kan ikke regnes i procent.",
    forklarNulStart: (b: string) => `Ændringen fra 0 til ${b} kan ikke regnes i procent, fordi startværdien er 0.`,
    retningStigning: "stigning",
    retningFald: "fald",
    retningUaendret: "uændret",
    forskelOverskrift: "Procentvis ændring",
    forskelDifferensOverskrift: "Forskel på middelværdien",
    forskelMiddel: "Middelværdi",
    forskelNote:
      "De to tal er forskellige spørgsmål. Vælg den ovenfor, der passer på dit.",
    forklaringRabat: (foer: string, efter: string, pct: string, besparelse: string) =>
      `${foer} kr. → ${efter} kr. er ${pct} % rabat, så du sparer ${besparelse} kr.`,
    forklaringRabatStigning: (foer: string, efter: string, pct: string, ekstra: string) =>
      `${foer} kr. → ${efter} kr. er ${pct} % stigning, så du betaler ${ekstra} kr. mere.`,
    forklaringRabatUaendret: (foer: string) => `${foer} kr. er den samme pris begge steder.`,
    forklarTillaeg: (erTil: boolean, beloeb: string, procent: string, ny: string) =>
      `${beloeb} kr. ${erTil ? "+" : "−"} ${procent} % = ${ny} kr.`,
    prisFoerLabel: "Pris før rabat (kr.)",
    prisEfterLabel: "Pris efter rabat (kr.)",
    rabatOverskrift: "Rabatten er",
    rabatBesparelse: "Du sparer",
    rabatStigning: "Prisen steg",
    rabatUaendret: "Prisen er uændret",
    rabatNote: (kr: (tal: number) => string, pct: (tal: number) => string) =>
      `Rabatten regnes på prisen FØR nedsættelsen. ${kr(RABAT_BESPARELSE)} kr. er ${pct(RABAT_MOD_NY_PRIS)} % af de ${kr(RABAT_EKSEMPEL.nedsatPris)} kr. du betaler, men rabatten er ${pct(RABAT_SATS_PCT)} % af de ${kr(RABAT_EKSEMPEL.normalPris)} kr.`
  },
  se: {
    modeFindProcentLabel: "Hitta procent",
    modeFindProcentDesc: "X är ? % av Y",
    modeFindResultatLabel: "Hitta resultat",
    modeFindResultatDesc: "X % av Y = ?",
    modeFindHeltalLabel: "Hitta heltal",
    modeFindHeltalDesc: "X är Y % av ?",
    modeStigningLabel: "Procentuell förändring",
    modeStigningDesc: "Från X till Y = ? %",
    modeForskelLabel: "Skillnad mellan två tal",
    modeForskelDesc: "Hur stor är skillnaden?",
    modeRabatLabel: "Rabatt i procent",
    modeRabatDesc: "Pris före → pris efter = ? %",
    modeTillaegLabel: "Lägg till / dra av",
    modeTillaegDesc: "X % till eller från Y",
    tillaegRetningLabel: "Om procenten läggs till eller dras av",
    tillaegTilLabel: "Lägg till",
    tillaegFraLabel: "Dra av",
    tillaegBeloebLabel: "Belopp (kr)",
    tillaegProcentLabel: "Procent (%)",
    tillaegAendringLabel: "Ändring",
    modeSelectorName: "Beräkningstyp",
    ariaDeltalTael: "Deltal (täljaren)",
    ariaHeltalNaev: "Heltal (nämnaren)",
    ariaProcent: "Procent",
    ariaGrundvaerdi: "Grundvärde",
    ariaDelVaerdi: "Delvärde",
    ariaStartvaerdi: "Startvärde",
    ariaSlutvaerdi: "Slutvärde",
    ariaFoersteTal: "Första talet",
    ariaAndetTal: "Andra talet",
    ariaResultProcent: "Resultat procent",
    ariaResult: "Resultat",
    ariaResultHeltal: "Resultat heltal",
    ariaProcentvis: "Procentuell förändring",
    wordEr: "är",
    wordAf: "av",
    wordPctAf: "% av",
    wordFra: "Från",
    wordTil: "till",
    wordOg: "och",
    valueNotZero: "Värdet kan inte vara noll",
    resultHeading: "Resultat",
    quickReference: "Snabbreferens",
    formulas: "Formler",
    formulaProcent: "Procent = (Del / Heltal) × 100",
    formulaDel: "Del = (Procent / 100) × Heltal",
    formulaHeltal: "Heltal = Del × (100 / Procent)",
    formulaAendring: "Förändring = ((Ny - Gammal) / Gammal) × 100",
    calcName: "Procentkalkylator",
    explainFindProcent: (deltal: string, pct: string, heltal: string) => `${deltal} är ${pct} % av ${heltal}`,
    explainFindResultat: (procent: string, baseVal: string, val: string) => `${procent} % av ${baseVal} är ${val}`,
    explainFindHeltal: (deltal: string, procent: string, val: string) => `Om ${deltal} är ${procent} %, så är 100 % = ${val}`,
    explainStigning: (erStigning: boolean, fra: string, til: string, pct: string) =>
      `${erStigning ? "Ökning" : "Minskning"} från ${fra} till ${til} är ${pct} %`,
    forklarNegativStart: (stiger: boolean, fra: string, til: string, pct: string) =>
      `Förändringen från ${fra} till ${til} är ${pct} %. Startvärdet är negativt, så tecknet blir omvänt: talet ${stiger ? "ökar" : "minskar"}, men procenten blir ${stiger ? "negativ" : "positiv"}.`,
    forklarAendring: (a: string, b: string, pct: string) =>
      `Räknat från ${a} är förändringen till ${b} ${pct} %.`,
    forklarDifferens: (pct: string) => `Räknat på medelvärdet är skillnaden ${pct} %.`,
    udefineretDifferens: "Medelvärdet är 0, så skillnaden går inte att räkna i procent.",
    forklarNulStart: (b: string) => `Förändringen från 0 till ${b} går inte att räkna i procent, eftersom startvärdet är 0.`,
    retningStigning: "ökning",
    retningFald: "minskning",
    retningUaendret: "oförändrat",
    forskelOverskrift: "Procentuell förändring",
    forskelDifferensOverskrift: "Skillnad på medelvärdet",
    forskelMiddel: "Medelvärde",
    forskelNote: "De två talen är två olika frågor. Välj den överst som passar din.",
    forklaringRabat: (foer: string, efter: string, pct: string, besparelse: string) =>
      `${foer} kr. → ${efter} kr. är ${pct} % rabatt, så du sparar ${besparelse} kr.`,
    forklaringRabatStigning: (foer: string, efter: string, pct: string, ekstra: string) =>
      `${foer} kr. → ${efter} kr. är ${pct} % ökning, så du betalar ${ekstra} kr. mer.`,
    forklaringRabatUaendret: (foer: string) => `${foer} kr. är samma pris båda ställena.`,
    forklarTillaeg: (erTil: boolean, beloeb: string, procent: string, ny: string) =>
      `${beloeb} kr. ${erTil ? "+" : "−"} ${procent} % = ${ny} kr.`,
    prisFoerLabel: "Pris före rabatt (kr)",
    prisEfterLabel: "Pris efter rabatt (kr)",
    rabatOverskrift: "Rabatten är",
    rabatBesparelse: "Du sparar",
    rabatStigning: "Prisen steg",
    rabatUaendret: "Prisen är oförändrad",
    rabatNote: (kr: (tal: number) => string, pct: (tal: number) => string) =>
      `Rabatten räknas på prisen FÖRE sänkningen. ${kr(RABAT_BESPARELSE)} kr är ${pct(RABAT_MOD_NY_PRIS)} % av de ${kr(RABAT_EKSEMPEL.nedsatPris)} kr du betalar, men rabatten är ${pct(RABAT_SATS_PCT)} % av de ${kr(RABAT_EKSEMPEL.normalPris)} kr.`
  },
} as const;

/** Hvor meget der er sparet på {@link RABAT_EKSEMPEL}, og hvor meget prisen er steget. */
const RABAT_BESPARELSE = RABAT_EKSEMPEL.normalPris - RABAT_EKSEMPEL.nedsatPris;
const RABAT_MOD_NY_PRIS = procentForskel(RABAT_EKSEMPEL.normalPris, RABAT_EKSEMPEL.nedsatPris);
const RABAT_SATS_PCT = rabatProcent(RABAT_EKSEMPEL.normalPris, RABAT_EKSEMPEL.nedsatPris);

/** Beløb og procent som løbende tekst: 1.125 kr. på dansk, 1 125 kr. på svensk. */
function rabatTekst(tal: number, locale: Locale, decimaler: number): string {
  return locale === "se"
    ? formatSvenskText(tal, decimaler)
    : formatNumber(tal, locale, {
        minimumFractionDigits: decimaler,
        maximumFractionDigits: decimaler,
      });
}

export default function ProcentBeregner() {
  const { locale } = useLocale();
  // The Swedish page is frozen (docs/design-system.md): fields and result box stay as they were there.
  const erDansk = locale === "da";
  const l = labels[locale as keyof typeof labels] || labels.da;

  const MODES: ModeOption<BeregningsMode>[] = [
    { id: "find-procent", label: l.modeFindProcentLabel, desc: l.modeFindProcentDesc },
    { id: "find-resultat", label: l.modeFindResultatLabel, desc: l.modeFindResultatDesc },
    { id: "find-heltal", label: l.modeFindHeltalLabel, desc: l.modeFindHeltalDesc },
    { id: "stigning", label: l.modeStigningLabel, desc: l.modeStigningDesc },
    { id: "forskel", label: l.modeForskelLabel, desc: l.modeForskelDesc },
    { id: "rabat", label: l.modeRabatLabel, desc: l.modeRabatDesc },
    { id: "tillaeg", label: l.modeTillaegLabel, desc: l.modeTillaegDesc },
  ];

  const [mode, setMode] = useState<BeregningsMode>("find-procent");

  // Find procent mode
  const [deltal, setDeltal] = useState<number>(25);
  const [heltal, setHeltal] = useState<number>(100);

  // Find resultat mode
  const [procent, setProcent] = useState<number>(25);
  const [baseVal, setBaseVal] = useState<number>(200);

  // Stigning mode
  const [fra, setFra] = useState<number>(100);
  const [til, setTil] = useState<number>(125);

  // Forskel mellem to tal mode. 30 000 → 33 000 er løneksemplet fra siden, så
  // værktøjet åbner på de tal brødteksten og FAQ'en allerede bruger.
  const [talA, setTalA] = useState<number>(30000);
  const [talB, setTalB] = useState<number>(33000);

  // Rabat mode. Telefonen fra RABAT_EKSEMPEL (9.000 → 7.875) er de to priser
  // GSC har registreret som spørgsmålet på siden, så værktøjet åbner på dem.
  const [rabatFoer, setRabatFoer] = useState<number>(RABAT_EKSEMPEL.normalPris);
  const [rabatEfter, setRabatEfter] = useState<number>(RABAT_EKSEMPEL.nedsatPris);

  // Læg til / træk fra mode. 150 kr. og 20 % er de tal, sidens egen FAQ
  // bruger ("Læg 20 % til 150: 150 × 1,20 = 180"), så værktøjet åbner på det
  // svar, læseren lige har fået i teksten.
  const [tillaegBeloeb, setTillaegBeloeb] = useState<number>(PROCENT_TILLAEG_EKSEMPEL.beloeb);
  const [tillaegProcent, setTillaegProcent] = useState<number>(PROCENT_TILLAEG_EKSEMPEL.sats);
  const [tillaegRetning, setTillaegRetning] = useState<TillaegRetning>("til");

  const hasTracked = useRef(false);
  const hasLoadedUrl = useRef(false);

  // Load state from URL on mount
  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;

    const urlState = getStateFromUrl();
    if (urlState && urlState.type === 'procent') {
      const inputs = urlState.inputs;
      if (inputs.mode) setMode(inputs.mode);
      if (inputs.deltal !== undefined) setDeltal(inputs.deltal);
      if (inputs.heltal !== undefined) setHeltal(inputs.heltal);
      if (inputs.procent !== undefined) setProcent(inputs.procent);
      if (inputs.baseVal !== undefined) setBaseVal(inputs.baseVal);
      if (inputs.fra !== undefined) setFra(inputs.fra);
      if (inputs.til !== undefined) setTil(inputs.til);
      if (inputs.talA !== undefined) setTalA(inputs.talA);
      if (inputs.talB !== undefined) setTalB(inputs.talB);
      if (inputs.rabatFoer !== undefined) setRabatFoer(inputs.rabatFoer);
      if (inputs.rabatEfter !== undefined) setRabatEfter(inputs.rabatEfter);
      if (inputs.tillaegBeloeb !== undefined) setTillaegBeloeb(inputs.tillaegBeloeb);
      if (inputs.tillaegProcent !== undefined) setTillaegProcent(inputs.tillaegProcent);
      if (inputs.tillaegRetning === "til" || inputs.tillaegRetning === "fra") {
        setTillaegRetning(inputs.tillaegRetning);
      }
    }
  }, []);

  const handleReset = useCallback(() => {
    setMode("find-procent");
    setDeltal(25);
    setHeltal(100);
    setProcent(25);
    setBaseVal(200);
    setFra(100);
    setTil(125);
    setTalA(30000);
    setTalB(33000);
    setRabatFoer(RABAT_EKSEMPEL.normalPris);
    setRabatEfter(RABAT_EKSEMPEL.nedsatPris);
    setTillaegBeloeb(PROCENT_TILLAEG_EKSEMPEL.beloeb);
    setTillaegProcent(PROCENT_TILLAEG_EKSEMPEL.sats);
    setTillaegRetning("til");
  }, []);

  // Get shareable link for current calculation
  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: 'procent',
      inputs: { mode, deltal, heltal, procent, baseVal, fra, til, talA, talB, rabatFoer, rabatEfter, tillaegBeloeb, tillaegProcent, tillaegRetning },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [mode, deltal, heltal, procent, baseVal, fra, til, talA, talB, rabatFoer, rabatEfter, tillaegBeloeb, tillaegProcent, tillaegRetning]);

  const validateNotZero = useCallback((value: number) => {
    if (value === 0) return l.valueNotZero;
    return null;
  }, [l]);

  const resultat = useMemo(() => {
    const num = (value: number) => formatNumber(value, locale as Locale, { maximumFractionDigits: 10 });
    const fixed = (value: number) => {
      const decimaler = decimalerFor(value);
      return formatNumber(value, locale as Locale, {
        minimumFractionDigits: Math.min(2, decimaler),
        maximumFractionDigits: decimaler,
      });
    };
    const kort = (value: number) => formatNumber(value, locale as Locale, { maximumFractionDigits: decimalerFor(value) });

    switch (mode) {
      case "find-procent":
        if (heltal === 0) return null;
        const procentAfHeltal = (deltal / heltal) * 100;
        return {
          type: "find-procent" as const,
          resultat: procentAfHeltal,
          forklaring: l.explainFindProcent(num(deltal), fixed(procentAfHeltal), num(heltal)),
        };

      case "find-resultat":
        const resultatVaerdi = (procent / 100) * baseVal;
        return {
          type: "find-resultat" as const,
          resultat: resultatVaerdi,
          forklaring: l.explainFindResultat(num(procent), num(baseVal), fixed(resultatVaerdi)),
        };

      case "find-heltal":
        if (procent === 0) return null;
        const heltalVaerdi = (deltal / procent) * 100;
        return {
          type: "find-heltal" as const,
          resultat: heltalVaerdi,
          forklaring: l.explainFindHeltal(num(deltal), num(procent), fixed(heltalVaerdi)),
        };

      case "stigning":
        if (fra === 0) return null;
        const aendring = til - fra;
        const procentAendring = aendring === 0 ? 0 : (aendring / fra) * 100;
        const erStigning = aendring >= 0;
        return {
          type: "stigning" as const,
          resultat: procentAendring,
          aendring,
          erStigning,
          forklaring:
            fra < 0 && aendring !== 0
              ? l.forklarNegativStart(erStigning, num(fra), num(til), kort(procentAendring))
              : l.explainStigning(erStigning, num(fra), num(til), fixed(Math.abs(procentAendring))),
        };

      case "forskel": {
        // Begge tal er gyldige her — 0 mod 100 er en forskel på 200 %, så den
        // "kan ikke være nul"-regel fra de andre tilstande hører ikke til.
        const svar = procentForskelMellemTal(talA, talB);
        const negativStart = talA < 0 && talA !== talB;
        // Der findes ingen procentvis ændring fra 0, og `procentForskel` svarer 0.
        const nulStart = talA === 0 && talB !== 0;
        return {
          type: "forskel" as const,
          resultat: svar.differens,
          aendring: negativStart ? svar.aendring : Math.abs(svar.aendring),
          middel: svar.middel,
          udefineret: svar.udefineret,
          nulStart,
          retning: procentRetning(negativStart || nulStart ? talB - talA : svar.aendring),
          forklaring: negativStart
            ? l.forklarNegativStart(talB > talA, num(talA), num(talB), kort(svar.aendring))
            : nulStart
              ? l.forklarNulStart(num(talB))
              : l.forklarAendring(num(talA), num(talB), fixed(Math.abs(svar.aendring))),
          forklaringDifferens: svar.udefineret
            ? l.udefineretDifferens
            : l.forklarDifferens(fixed(svar.differens)),
        };
      }

      case "rabat": {
        // En pris på 0 kr. før nedsættelsen kan ikke give en rabat i procent —
        // `rabatProcent` svarer 0, og læseren skal se «Værdien kan ikke være
        // nul» frem for et tal der ser ud som et svar.
        if (rabatFoer === 0) return null;
        const svar = procentRabat(rabatFoer, rabatEfter);
        return {
          type: "rabat" as const,
          resultat: svar.rabat,
          besparelse: svar.besparelse,
          erRabat: svar.erRabat,
          forklaring: svar.erRabat
            ? l.forklaringRabat(
                num(rabatFoer),
                num(rabatEfter),
                fixed(svar.rabat),
                kort(svar.besparelse),
              )
            : svar.besparelse < 0
              ? l.forklaringRabatStigning(
                  num(rabatFoer),
                  num(rabatEfter),
                  fixed(svar.rabat),
                  kort(-svar.besparelse),
                )
              : l.forklaringRabatUaendret(num(rabatFoer)),
        };
      }

      case "tillaeg": {
        // Samme regel begge veje: `laegProcentTil`/`traekProcentFra` læser
        // `procentAf`, så svaret ikke kan glide fra 10 %-tabellen på siden.
        const erTil = tillaegRetning === "til";
        const nyVaerdi = erTil
          ? laegProcentTil(tillaegBeloeb, tillaegProcent)
          : traekProcentFra(tillaegBeloeb, tillaegProcent);
        const aendring = nyVaerdi - tillaegBeloeb;
        // En lille ændring skal også kunne ses i det nye beløb: 150 kr. + 0,001 % er 150,0015 kr.
        const decimaler = Math.max(decimalerFor(nyVaerdi), decimalerFor(aendring));
        return {
          type: "tillaeg" as const,
          resultat: nyVaerdi,
          decimaler,
          aendring,
          erTil,
          forklaring: l.forklarTillaeg(
            erTil,
            num(tillaegBeloeb),
            num(tillaegProcent),
            formatNumber(nyVaerdi, locale as Locale, { minimumFractionDigits: 2, maximumFractionDigits: decimaler }),
          ),
        };
      }

      default:
        return null;
    }
  }, [mode, deltal, heltal, procent, baseVal, fra, til, talA, talB, rabatFoer, rabatEfter, tillaegBeloeb, tillaegProcent, tillaegRetning, l, locale]);

  // Track calculation once per session
  useEffect(() => {
    if (resultat && !hasTracked.current) {
      const cleanupScroll = initScrollDepthTracking("procent");
    const timer = setTimeout(() => {
        trackCalculation("procent");
        hasTracked.current = true;
      }, 2000);
      return () => { clearTimeout(timer); cleanupScroll(); };
    }
  }, [resultat]);

  const n2 = (value: number) => formatNumber(value, locale as Locale, { maximumFractionDigits: decimalerFor(value) });
  /** The user's own numbers keep their decimals, so the calculation shown adds up. */
  const eget = (value: number) => formatNumber(value, locale as Locale, { maximumFractionDigits: 10 });

  /** The Danish sentence modes: the question with the user's numbers, and a labelled field for each number. */
  const danskeFelter: Partial<
    Record<BeregningsMode, { spoergsmaal: string; felter: { label: string; value: number; onChange: (v: number) => void; ikkeNul?: boolean }[] }>
  > = {
    "find-procent": {
      spoergsmaal: `${eget(deltal)} er hvor mange procent af ${eget(heltal)}?`,
      felter: [
        { label: l.ariaDeltalTael, value: deltal, onChange: setDeltal },
        { label: l.ariaHeltalNaev, value: heltal, onChange: setHeltal, ikkeNul: true },
      ],
    },
    "find-resultat": {
      spoergsmaal: `Hvad er ${eget(procent)} % af ${eget(baseVal)}?`,
      felter: [
        { label: l.ariaProcent, value: procent, onChange: setProcent },
        { label: l.ariaGrundvaerdi, value: baseVal, onChange: setBaseVal },
      ],
    },
    "find-heltal": {
      spoergsmaal: `${eget(deltal)} er ${eget(procent)} % af hvilket tal?`,
      felter: [
        { label: l.ariaDelVaerdi, value: deltal, onChange: setDeltal },
        { label: l.ariaProcent, value: procent, onChange: setProcent, ikkeNul: true },
      ],
    },
    stigning: {
      spoergsmaal: `Hvor mange procent er der fra ${eget(fra)} til ${eget(til)}?`,
      felter: [
        { label: l.ariaStartvaerdi, value: fra, onChange: setFra, ikkeNul: true },
        { label: l.ariaSlutvaerdi, value: til, onChange: setTil },
      ],
    },
    forskel: {
      spoergsmaal: `Hvor stor er forskellen på ${eget(talA)} og ${eget(talB)}?`,
      felter: [
        { label: l.ariaFoersteTal, value: talA, onChange: setTalA },
        { label: l.ariaAndetTal, value: talB, onChange: setTalB },
      ],
    },
  };
  const danskeFelt = erDansk ? danskeFelter[mode] : undefined;

  /** Negative numbers in parentheses, so "100 − (−20)" reads correctly. */
  const led = (value: number) => (value < 0 ? `(${eget(value)})` : eget(value));

  /** The calculation with the user's own numbers, shown under the Danish result. */
  const regnestykke = (() => {
    if (!erDansk || !resultat) return null;
    switch (resultat.type) {
      case "find-procent":
        return `${led(deltal)} ÷ ${led(heltal)} × 100 = ${n2(resultat.resultat)} %`;
      case "find-resultat":
        return `${led(baseVal)} × ${led(procent)} ÷ 100 = ${n2(resultat.resultat)}`;
      case "find-heltal":
        return `${led(deltal)} ÷ ${led(procent)} × 100 = ${n2(resultat.resultat)}`;
      case "stigning":
        return `(${eget(til)} − ${led(fra)}) ÷ ${led(fra)} × 100 = ${n2(resultat.resultat)} %`;
      default:
        return null;
    }
  })();

  const erProcenttal =
    resultat?.type === "find-procent" || resultat?.type === "stigning" || resultat?.type === "forskel" || resultat?.type === "rabat";
  const visTal = (n: number, decimaler = decimalerFor(n)) =>
    `${formatNumber(n, locale as Locale, { maximumFractionDigits: decimaler })}${erProcenttal ? " %" : ""}`;

  /** The new amount needs the same decimals in the big number as in the explanation. */
  const visSvar = (n: number) => visTal(n, resultat?.type === "tillaeg" ? resultat.decimaler : undefined);

  const panel = erDansk ? "bg-surface-2" : "bg-white/60 dark:bg-gray-900/30";
  const detaljer = resultat && (
    <>
      {/* De to svar på «forskel mellem to tal». Begge står, fordi spørgsmålet
          har to rigtige svar, og læseren ikke kan vide på forhånd hvilket
          af dem den anden mener. */}
      {resultat.type === "forskel" && (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          <div className={`rounded-lg p-4 ${panel}`}>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">
              {l.forskelOverskrift}
            </h3>
            <p className="text-2xl font-bold mt-1">
              {resultat.nulStart ? "—" : `${n2(resultat.aendring)} %`}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {resultat.retning === "stigning"
                ? l.retningStigning
                : resultat.retning === "fald"
                  ? l.retningFald
                  : l.retningUaendret}
            </p>
            {resultat.nulStart && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{resultat.forklaring}</p>
            )}
          </div>
          <div className={`rounded-lg p-4 ${panel}`}>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">
              {l.forskelDifferensOverskrift}
            </h3>
            <p className="text-2xl font-bold mt-1">
              {resultat.udefineret
                ? "—"
                : `${n2(resultat.resultat)} %`}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {l.forskelMiddel}: {n2(resultat.middel)}
            </p>
          </div>
          <p className="sm:col-span-2 text-sm text-gray-600 dark:text-gray-400">
            {resultat.forklaringDifferens}
          </p>
          <p className="sm:col-span-2 text-sm text-gray-600 dark:text-gray-400">
            {l.forskelNote}
          </p>
        </div>
      )}

      {/* Besparelsen i kroner. Spørgsmålet «hvor stor er rabatten?» har to
          rigtige svar, og læseren skal have beløbet uden at regne det selv. */}
      {resultat.type === "rabat" && (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          <div className={`rounded-lg p-4 ${panel}`}>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">
              {l.rabatBesparelse}
            </h3>
            <p className="text-2xl font-bold mt-1">
              {n2(Math.abs(resultat.besparelse))}
              {" kr."}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {resultat.erRabat
                ? `${l.rabatOverskrift} ${n2(resultat.resultat)} %`
                : resultat.besparelse < 0
                  ? l.rabatStigning
                  : l.rabatUaendret}
            </p>
          </div>
          <p className="sm:col-span-2 text-sm text-gray-600 dark:text-gray-400">
            {l.rabatNote(
              (tal) => rabatTekst(tal, locale as Locale, 0),
              (tal) => rabatTekst(tal, locale as Locale, 1),
            )}
          </p>
        </div>
      )}

      {/* Ændringen i kroner. Svaret er den nye værdi, men læseren skal
          også se, hvor meget procenten flyttede beløbet. */}
      {resultat.type === "tillaeg" && (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          <div className={`rounded-lg p-4 ${panel}`}>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">
              {l.tillaegAendringLabel}
            </h3>
            <p className="text-2xl font-bold mt-1">
              {resultat.aendring >= 0 ? "+" : "−"}
              {n2(Math.abs(resultat.aendring))}
              {" kr."}
            </p>
          </div>
        </div>
      )}
    </>
  );
  const handlinger = resultat && (
    <>
      <CopyResultButton
        text={
          resultat.type === "forskel"
            ? `${resultat.forklaring} ${resultat.forklaringDifferens}`
            : resultat.forklaring
        }
      />
      <ShareCalculation
        getShareableLink={getShareableLink}
        calculatorName={l.calcName}
        resultSummary={
          resultat.type === "forskel"
            ? `${resultat.forklaring} ${resultat.forklaringDifferens}`
            : resultat.forklaring
        }
      />
      <PrintResult
        calculatorName={l.calcName}
        resultSummary={resultat.forklaring}
      />
    </>
  );

  return (
    <div className="space-y-8 print-area">
      {/* Mode selection with keyboard navigation */}
      <ModeSelector
        modes={MODES}
        currentMode={mode}
        onChange={setMode}
        name={l.modeSelectorName}
        columns={7}
        compact={erDansk}
      />

      {/* Input fields based on mode */}
      <div className={erDansk ? "" : "bg-gray-50 dark:bg-gray-800 rounded-xl p-6"}>
        {danskeFelt && (
          <>
            <p className="mb-4 text-lg font-medium text-ink">{danskeFelt.spoergsmaal}</p>
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              {danskeFelt.felter.map((felt) => (
                <InputField
                  key={`${mode}-${felt.label}`}
                  label={felt.label}
                  value={felt.value}
                  onChange={felt.onChange}
                  customValidation={felt.ikkeNul ? validateNotZero : undefined}
                />
              ))}
            </div>
          </>
        )}

        {!erDansk && mode === "find-procent" && (
          <div className="flex flex-wrap items-center gap-4 text-lg">
            <InputField
              value={deltal}
              onChange={setDeltal}
              ariaLabel={l.ariaDeltalTael}
              inline
            />
            <span className="text-gray-600 dark:text-gray-400">{l.wordEr}</span>
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400" aria-label={l.ariaResultProcent}>? %</span>
            <span className="text-gray-600 dark:text-gray-400">{l.wordAf}</span>
            <InputField
              value={heltal}
              onChange={setHeltal}
              ariaLabel={l.ariaHeltalNaev}
              inline
              customValidation={validateNotZero}
            />
          </div>
        )}

        {!erDansk && mode === "find-resultat" && (
          <div className="flex flex-wrap items-center gap-4 text-lg">
            <InputField
              value={procent}
              onChange={setProcent}
              ariaLabel={l.ariaProcent}
              min={0}
              max={1000}
              inline
            />
            <span className="text-gray-600 dark:text-gray-400">{l.wordPctAf}</span>
            <InputField
              value={baseVal}
              onChange={setBaseVal}
              ariaLabel={l.ariaGrundvaerdi}
              inline
            />
            <span className="text-gray-600 dark:text-gray-400">=</span>
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400" aria-label={l.ariaResult}>?</span>
          </div>
        )}

        {!erDansk && mode === "find-heltal" && (
          <div className="flex flex-wrap items-center gap-4 text-lg">
            <InputField
              value={deltal}
              onChange={setDeltal}
              ariaLabel={l.ariaDelVaerdi}
              inline
            />
            <span className="text-gray-600 dark:text-gray-400">{l.wordEr}</span>
            <InputField
              value={procent}
              onChange={setProcent}
              ariaLabel={l.ariaProcent}
              inline
              customValidation={validateNotZero}
            />
            <span className="text-gray-600 dark:text-gray-400">{l.wordPctAf}</span>
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400" aria-label={l.ariaResultHeltal}>?</span>
          </div>
        )}

        {!erDansk && mode === "stigning" && (
          <div className="flex flex-wrap items-center gap-4 text-lg">
            <span className="text-gray-600 dark:text-gray-400">{l.wordFra}</span>
            <InputField
              value={fra}
              onChange={setFra}
              ariaLabel={l.ariaStartvaerdi}
              inline
              customValidation={validateNotZero}
            />
            <span className="text-gray-600 dark:text-gray-400">{l.wordTil}</span>
            <InputField
              value={til}
              onChange={setTil}
              ariaLabel={l.ariaSlutvaerdi}
              inline
            />
            <span className="text-gray-600 dark:text-gray-400">=</span>
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400" aria-label={l.ariaProcentvis}>? %</span>
          </div>
        )}

        {!erDansk && mode === "forskel" && (
          <div className="flex flex-wrap items-center gap-4 text-lg">
            <InputField
              value={talA}
              onChange={setTalA}
              ariaLabel={l.ariaFoersteTal}
              inline
            />
            <span className="text-gray-600 dark:text-gray-400">{l.wordOg}</span>
            <InputField
              value={talB}
              onChange={setTalB}
              ariaLabel={l.ariaAndetTal}
              inline
            />
          </div>
        )}

        {/* To priser med synlige labels: her er rækkefølgen selve spørgsmålet,
            så felterne må ikke stå som to løse tal med en orddel imellem. */}
        {mode === "rabat" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-lg">
            <InputField
              value={rabatFoer}
              onChange={setRabatFoer}
              label={l.prisFoerLabel}
              customValidation={validateNotZero}
            />
            <InputField
              value={rabatEfter}
              onChange={setRabatEfter}
              label={l.prisEfterLabel}
            />
          </div>
        )}

        {/* Retningen er en del af spørgsmålet ("læg til" eller "træk fra"), så
            den vælges med to knapper og ikke med et minus foran procenten. */}
        {mode === "tillaeg" && (
          <div className="space-y-4">
            <div
              role="group"
              aria-label={l.tillaegRetningLabel}
              className="inline-flex rounded-lg border-2 border-gray-200 dark:border-gray-700 p-1"
            >
              {(["til", "fra"] as const).map((retning) => {
                const valgt = tillaegRetning === retning;
                return (
                  <button
                    key={retning}
                    type="button"
                    aria-pressed={valgt}
                    onClick={() => setTillaegRetning(retning)}
                    className={`px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                      valgt
                        ? "bg-blue-500 text-white"
                        : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    {retning === "til" ? l.tillaegTilLabel : l.tillaegFraLabel}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-lg">
              <InputField
                value={tillaegBeloeb}
                onChange={setTillaegBeloeb}
                label={l.tillaegBeloebLabel}
              />
              <InputField
                value={tillaegProcent}
                onChange={setTillaegProcent}
                label={l.tillaegProcentLabel}
                min={0}
              />
            </div>
          </div>
        )}
      </div>

      {!erDansk && (
        <div className="flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      )}

      {/* Result */}
      {erDansk && (
        <ResultCard
          label={l.resultHeading}
          value={!resultat || (resultat.type === "forskel" && resultat.udefineret) ? null : visSvar(resultat.resultat)}
          emptyText={resultat?.type === "forskel" ? resultat.forklaringDifferens : "Tallet, du deler med, må ikke være 0. Ret det, så står resultatet her."}
          explanation={
            resultat && (
              <>
                {resultat.forklaring}
                {regnestykke && <span className="mt-1 block text-[0.9375rem] tabular-nums text-ink-3">{regnestykke}</span>}
              </>
            )
          }
          actions={
            <>
              {handlinger}
              <ResetButton onReset={handleReset} className="ml-auto" />
            </>
          }
        >
          {detaljer}
        </ResultCard>
      )}
      {!erDansk && resultat && (
        <div className={`p-6 rounded-xl text-center ${
          resultat.type === "stigning" && !resultat.erStigning
            ? "bg-red-50 dark:bg-red-900/20"
            : "bg-green-50 dark:bg-green-900/20"
        }`}>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{l.resultHeading}</p>
          <p className={`text-5xl font-bold ${
            resultat.type === "stigning" && !resultat.erStigning
              ? "text-red-600 dark:text-red-400"
              : "text-green-600 dark:text-green-400"
          }`}>
            <AnimatedNumber
              value={resultat.resultat}
              formatFn={visSvar}
            />
          </p>
          <p className="text-gray-600 dark:text-gray-400 mt-2">{resultat.forklaring}</p>

          {detaljer}

          {/* Share, Copy and Print buttons */}
          <div className="mt-4 flex flex-wrap justify-center gap-3">{handlinger}</div>
        </div>
      )}

      {/* Quick reference */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <h2 className="font-medium mb-2 dark:text-gray-100">{l.quickReference}</h2>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <li>10 % = 1/10</li>
            <li>25 % = 1/4</li>
            <li>33 % ≈ 1/3</li>
            <li>50 % = 1/2</li>
            <li>75 % = 3/4</li>
          </ul>
        </div>
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <h2 className="font-medium mb-2 dark:text-gray-100">{l.formulas}</h2>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <li>{l.formulaProcent}</li>
            <li>{l.formulaDel}</li>
            <li>{l.formulaHeltal}</li>
            <li>{l.formulaAendring}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
