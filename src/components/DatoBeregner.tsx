"use client";

import { useState, useMemo, useEffect, useRef, useCallback, type ReactNode } from "react";
import { ShareCalculation } from "@/components/ShareCalculation";
import { CopyResultButton, ResetButton } from "@/components/ui";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { generateShareableLink, getStateFromUrl, CalculationState } from "@/lib/calculation-state";
import { trackCalculation, initScrollDepthTracking } from "@/lib/analytics";
import { useLocale } from '@/components/LocaleProvider';
import { useRenderTid } from "@/components/RenderTidProvider";
import { getIntlLocale, formatNumber } from '@/lib/format';
import {
  foegArbejdsdage,
  taellArbejdsdage,
  taellHelligdagePaaHverdag,
  taellNytarsaften,
  taellWeekender,
  type HelligdagLocale,
} from '@/lib/helligdage';
import { dageTilDato, naesteJuleaften, type DageMellemLocale } from '@/lib/dage-mellem-datoer';
import { heleDageMellem, parseIsoDato, plusIsoMaaneder, tilIsoDato } from '@/lib/lokal-dato';
import { beregnAlder } from '@/lib/alder';

type BeregningsMode =
  | "dage-mellem"
  | "dage-til"
  | "tilfoej-dage"
  | "arbejdsdage"
  | "alder";

function helligdagLocale(locale: string): HelligdagLocale {
  return locale === "se" ? "se" : "da";
}

function formatDate(date: Date, intlLocale: string): string {
  return date.toLocaleDateString(intlLocale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Kort dato til deleteksten: "27. september 2026". Uden ugedagsnavn, fordi
 * teksten skal kunne ligge i én linje i en mail eller en besked.
 */
function formatDateShort(date: Date, intlLocale: string): string {
  return date.toLocaleDateString(intlLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const labels = {
  da: {
    modeDageMellemLabel: "Dage mellem",
    modeDageMellemDesc: "Beregn dage mellem to datoer",
    modeDageTilLabel: "Dage til dato",
    modeDageTilDesc: "Hvor mange dage er der til …?",
    modeTilfoejLabel: "Tilføj dage",
    modeTilfoejDesc: "Tilføj/træk dage fra en dato",
    modeArbejdsdageLabel: "Arbejdsdage",
    modeArbejdsdageDesc: "Beregn arbejdsdage fremad",
    modeAlderLabel: "Alder",
    modeAlderDesc: "Beregn præcis alder",
    maalDato: "Hvilken dato",
    dageTil: "Dage til datoen",
    dageSiden: "Dage siden",
    heleUger: "Hele uger",
    restDage: "Restdage",
    fraDato: "Fra dato",
    tilDato: "Til dato",
    udgangsdato: "Udgangsdato",
    antal: "Antal",
    arbejdsdageWord: "arbejdsdage",
    dageWord: "dage",
    dageSuffix: "dage",
    negativHint: "Brug negativ værdi for at trække fra",
    foedselsdato: "Fødselsdato",
    antalDage: "Antal dage",
    ugerWord: "uger",
    ogWord: "og",
    uger: "Uger",
    caMaaneder: "Ca. måneder",
    arbejdsdage: "Arbejdsdage",
    fridage: "Weekenddage",
    helligdage: "Helligdage",
    resultat: "Resultat",
    arbejdsdageFra: "arbejdsdage fra",
    kalenderdageIAlt: "Kalenderdage i alt",
    fridageSprunget: "Weekenddage sprunget",
    helligdageIPerioden: "helligdage i perioden",
    nytarsaftenNote:
      "Nytårsaften er ikke en officiel helligdag og tælles heller ikke som arbejdsdag. Derfor ligger der {n} dag i antal dage, som ikke er fordelt på felterne ovenfor.",
    dinAlder: "Din alder",
    aarWord: "år",
    maanederWord: "måneder",
    totalDage: "Total dage",
    totalUger: "Total uger",
    naesteFoedselsdag: "Næste fødselsdag",
    om: "Om",
    dageMellem: "mellem",
    dagEntyd: "dag",
    fra: "fra",
    foer: "før",
    aarSummary: "år",
    mdrSummary: "mdr",
    dageSummary: "dage",
    calculatorName: "Datoberegner",
  },
  se: {
    modeDageMellemLabel: "Dagar mellan",
    modeDageMellemDesc: "Beräkna dagar mellan två datum",
    modeDageTilLabel: "Dagar till datum",
    modeDageTilDesc: "Hur många dagar är det till …?",
    modeTilfoejLabel: "Lägg till dagar",
    modeTilfoejDesc: "Lägg till/dra av dagar från ett datum",
    modeArbejdsdageLabel: "Arbetsdagar",
    modeArbejdsdageDesc: "Beräkna arbetsdagar framåt",
    modeAlderLabel: "Ålder",
    modeAlderDesc: "Beräkna exakt ålder",
    maalDato: "Vilket datum",
    dageTil: "Dagar till datumet",
    dageSiden: "Dagar sedan",
    heleUger: "Hela veckor",
    restDage: "Restdagar",
    fraDato: "Från datum",
    tilDato: "Till datum",
    udgangsdato: "Utgångsdatum",
    antal: "Antal",
    arbejdsdageWord: "arbetsdagar",
    dageWord: "dagar",
    dageSuffix: "dagar",
    negativHint: "Använd negativt värde för att dra av",
    foedselsdato: "Födelsedatum",
    antalDage: "Antal dagar",
    ugerWord: "veckor",
    ogWord: "och",
    uger: "Veckor",
    caMaaneder: "Ca. månader",
    arbejdsdage: "Arbetsdagar",
    fridage: "Lördagar/söndagar",
    helligdage: "Helgdagar",
    resultat: "Resultat",
    arbejdsdageFra: "arbetsdagar från",
    kalenderdageIAlt: "Kalenderdagar totalt",
    fridageSprunget: "Skippade lörd/sön",
    helligdageIPerioden: "helgdagar i perioden",
    nytarsaftenNote:
      "Nyårsafton är inte en officiell helgdag och räknas inte heller som arbetsdag. Därför finns {n} dag i antalet dagar som inte är fördelad på rutorna ovan.",
    dinAlder: "Din ålder",
    aarWord: "år",
    maanederWord: "månader",
    totalDage: "Totalt dagar",
    totalUger: "Totalt veckor",
    naesteFoedselsdag: "Nästa födelsedag",
    om: "Om",
    dageMellem: "mellan",
    dagEntyd: "dag",
    fra: "från",
    foer: "före",
    aarSummary: "år",
    mdrSummary: "mån",
    dageSummary: "dagar",
    calculatorName: "Datumberäknare",
  },
} as const;

export default function DatoBeregner({ resultAd }: { resultAd?: ReactNode }) {
  const { locale } = useLocale();
  const intlLocale = getIntlLocale(locale);
  const l = labels[locale as keyof typeof labels] || labels.da;
  const [mode, setMode] = useState<BeregningsMode>("dage-mellem");

  // Dage mellem mode. Datoerne er kalenderdatoer i læserens egen tidszone:
  // `toISOString()` skriver dem i UTC, så en dansk læser kl. 01.00 ville få
  // dagen i går som standard.
  //
  // The first render uses the day the server rendered the (cached) HTML, so
  // hydration matches it; the mount effect below then switches the untouched
  // fields to the reader's own today.
  const renderTid = useRenderTid();
  const today = renderTid.iDag;
  const [startDato, setStartDato] = useState<string>(today);
  const [slutDato, setSlutDato] = useState<string>(
    () => plusIsoMaaneder(today, 1) ?? today
  );

  // Dage til dato. Feltet er forudvalgt til den næste juleaften, fordi det er
  // den dato GSC's to største søgninger på `/dato` spørger om («hvor mange dage
  // er der til den 24 december», 1.036 visninger, pos. 5) — så den læser der
  // lander i tilstanden får et rigtigt svar uden at røre noget. I dag læses i
  // sidens egen tidszone, altså `Europe/Copenhagen` på dansk, så nedtællingen
  // ikke springer en dag mellem dansk og svensk aften.
  const dageMellemLocale: DageMellemLocale = locale === "se" ? "se" : "da";
  const [malDato, setMalDato] = useState<string>(() =>
    naesteJuleaften(dageMellemLocale, new Date(renderTid.nu))
  );

  // Tilføj dage mode
  const [baseDato, setBaseDato] = useState<string>(today);
  const [antalDage, setAntalDage] = useState<number>(30);

  // Alder mode
  const [foedselsdato, setFoedselsdato] = useState<string>("1990-01-01");
  const hasLoadedUrl = useRef(false);
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;
    const urlState = getStateFromUrl();
    if (!urlState || urlState.type !== 'dato') {
      const iDag = tilIsoDato(new Date());
      if (iDag !== today) {
        setStartDato(iDag);
        setSlutDato(plusIsoMaaneder(iDag, 1) ?? iDag);
        setBaseDato(iDag);
      }
      setMalDato(naesteJuleaften(dageMellemLocale, new Date()));
    }
    if (urlState && urlState.type === 'dato') {
      const inputs = urlState.inputs;
      if (inputs.mode) setMode(inputs.mode);
      if (inputs.startDato) setStartDato(inputs.startDato);
      if (inputs.slutDato) setSlutDato(inputs.slutDato);
      if (inputs.baseDato) setBaseDato(inputs.baseDato);
      if (inputs.malDato) setMalDato(inputs.malDato);
      if (inputs.antalDage !== undefined) setAntalDage(inputs.antalDage);
      if (inputs.foedselsdato) setFoedselsdato(inputs.foedselsdato);
    }
  }, []);

  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking("dato");
    const timer = setTimeout(() => {
      trackCalculation("dato");
      hasTracked.current = true;
    }, 2000);
    return () => { clearTimeout(timer); cleanupScroll(); };
  }, []);

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: 'dato',
      inputs: { mode, startDato, slutDato, malDato, baseDato, antalDage, foedselsdato },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [mode, startDato, slutDato, malDato, baseDato, antalDage, foedselsdato]);

  const handleReset = useCallback(() => {
    const iDag = tilIsoDato(new Date());
    setMode("dage-mellem");
    setStartDato(iDag);
    setMalDato(naesteJuleaften(locale === "se" ? "se" : "da", new Date()));
    setSlutDato(plusIsoMaaneder(iDag, 1) ?? iDag);
    setBaseDato(iDag);
    setAntalDage(30);
    setFoedselsdato("1990-01-01");
  }, []);

  const resultat = useMemo(() => {
    switch (mode) {
      case "dage-mellem": {
        // Et tomt datofelt giver ingen dato at regne på, så der vises intet
        // resultat frem for "NaN dage".
        const start = parseIsoDato(startDato);
        const slut = parseIsoDato(slutDato);
        if (!start || !slut) return null;
        const diffDays = heleDageMellem(start, slut);
        const diffWeeks = Math.floor(Math.abs(diffDays) / 7);
        const diffMonths = Math.round(Math.abs(diffDays) / 30.44);
        const hl = helligdagLocale(locale);

        // Slutdatoen kan ligge før startdatoen, så intervallet sorteres før
        // tællerne kører. `dage` beholder sin fortegn, så et negativt tal stadig
        // kan trækkes fra.
        const fra = slut < start ? slut : start;
        const til = slut < start ? start : slut;

        // "Antal dage" er forskellen mellem datoerne, altså intervallet
        // [fra, til). Tællerne skal derfor starte dagen efter `fra`, ellers
        // summerer de tre dagstyper til ét mere end det store tal.
        const dagEfterFra = new Date(fra);
        dagEfterFra.setDate(dagEfterFra.getDate() + 1);

        const arbejdsdage = taellArbejdsdage(dagEfterFra, til, hl);
        // En helligdag på en lørdag eller søndag tælles som weekenddag, ellers
        // tælles samme dag to gange, og felterne kan så summere til mere end
        // "Antal dage".
        const helligdage = taellHelligdagePaaHverdag(dagEfterFra, til, hl);
        const nytarsaften = taellNytarsaften(dagEfterFra, til);

        return {
          type: "dage-mellem" as const,
          dage: diffDays,
          uger: diffWeeks,
          maaneder: diffMonths,
          arbejdsdage,
          helligdage,
          nytarsaften,
          fridage: taellWeekender(dagEfterFra, til),
        };
      }

      case "dage-til": {
        // Samme `heleDageMellem` som `/dage-til/*` og resten af værktøjet, så
        // et tal på denne side og et tal på `/dage-til/juleaften` ikke kan
        // glide fra hinanden. Et tomt felt giver intet svar frem for «NaN dage».
        const udregnet = dageTilDato(dageMellemLocale, malDato, new Date());
        return udregnet ? { type: "dage-til" as const, ...udregnet } : null;
      }

      case "tilfoej-dage": {
        const base = parseIsoDato(baseDato);
        if (!base) return null;
        const resultatDato = new Date(base);
        resultatDato.setDate(resultatDato.getDate() + antalDage);

        return {
          type: "tilfoej-dage" as const,
          resultatDato,
          formatteret: formatDate(resultatDato, intlLocale),
        };
      }

      case "arbejdsdage": {
        const base = parseIsoDato(baseDato);
        if (!base) return null;
        const hl = helligdagLocale(locale);
        const resultatDato = foegArbejdsdage(base, antalDage, hl);

        // Tæl samlede dage inkl. weekender
        const samledeDage = heleDageMellem(base, resultatDato);

        // Et negativt antal løber baglæns, så intervallet skal vendes for tællingerne.
        const fra = antalDage >= 0 ? base : resultatDato;
        const til = antalDage >= 0 ? resultatDato : base;

        return {
          type: "arbejdsdage" as const,
          resultatDato,
          formatteret: formatDate(resultatDato, intlLocale),
          samledeDage,
          fridage: taellWeekender(fra, til),
          helligdage: taellHelligdagePaaHverdag(fra, til, hl),
        };
      }

      case "alder": {
        // Samme modul som `/alder` bruger, så de to værktøjer ikke kan give
        // forskellige svar på den samme fødselsdato. Et tomt eller umuligt
        // felt, og en fødselsdato i fremtiden, giver intet resultat.
        const alder = beregnAlder({
          foedselsdato,
          beregningsdato: tilIsoDato(new Date()),
        });
        if (!alder) return null;

        return {
          type: "alder" as const,
          aar: alder.aar,
          maaneder: alder.maaneder,
          dage: alder.dage,
          totalDage: alder.totalDage,
          totalUger: alder.totalUger,
          dageTilFoedselsdag: alder.dageTilFoedselsdag,
          naesteFoedselsdag: formatDate(alder.naesteFoedselsdagDato, intlLocale),
        };
      }

      default:
        return null;
    }
  }, [mode, startDato, slutDato, malDato, baseDato, antalDage, foedselsdato, dageMellemLocale]);

  const baseDatoKort = useMemo(() => {
    const base = parseIsoDato(baseDato);
    return base ? formatDateShort(base, intlLocale) : "";
  }, [baseDato, intlLocale]);

  // Én tekst til både kopier og deling, så de to aldrig kan komme til at sige
  // hver sit (/moms gjorde det, før C52 lagde dem i samme kald). Et dag-tal er
  // værd intet uden de datoer det gælder, så datoerne er med i alle tre
  // datotilstande: modtageren får ellers "61 dage mellem datoer" og ingen
  // idé om hvilke.
  const resultatTekst = useMemo(() => {
    if (!resultat) return "";
    switch (resultat.type) {
      case "dage-mellem": {
        const fra = parseIsoDato(startDato);
        const til = parseIsoDato(slutDato);
        if (!fra || !til) return "";
        const antal = Math.abs(resultat.dage);
        return `${formatNumber(antal, locale)} ${antal === 1 ? l.dagEntyd : l.dageWord} ${l.dageMellem} ${formatDateShort(fra, intlLocale)} ${l.ogWord} ${formatDateShort(til, intlLocale)}`;
      }
      case "dage-til":
        // Sætningen er den komplette svar-som-brugere-sender-videre: den har
        // både dag-tallet og datoen det gælder, så modtageren ikke skal spørge
        // «til hvilken dato?».
        return resultat.sætning;
      case "tilfoej-dage": {
        if (!baseDatoKort) return "";
        const antal = Math.abs(antalDage);
        return `${formatNumber(antal, locale)} ${antal === 1 ? l.dagEntyd : l.dageWord} ${antalDage < 0 ? l.foer : l.fra} ${baseDatoKort}`;
      }
      case "arbejdsdage": {
        if (!baseDatoKort) return "";
        const antal = Math.abs(antalDage);
        return `${formatNumber(antal, locale)} ${l.arbejdsdageWord} ${antalDage < 0 ? l.foer : l.fra} ${baseDatoKort}`;
      }
      case "alder":
        return `${formatNumber(resultat.aar, locale)} ${l.aarSummary}, ${formatNumber(resultat.maaneder, locale)} ${l.mdrSummary}, ${formatNumber(resultat.dage, locale)} ${l.dageSummary}`;
      default:
        return "";
    }
  }, [resultat, startDato, slutDato, antalDage, baseDatoKort, locale, intlLocale, l]);

  const modes = [
    {
      id: "dage-mellem" as BeregningsMode,
      label: l.modeDageMellemLabel,
      desc: l.modeDageMellemDesc,
    },
    {
      id: "dage-til" as BeregningsMode,
      label: l.modeDageTilLabel,
      desc: l.modeDageTilDesc,
    },
    {
      id: "tilfoej-dage" as BeregningsMode,
      label: l.modeTilfoejLabel,
      desc: l.modeTilfoejDesc,
    },
    {
      id: "arbejdsdage" as BeregningsMode,
      label: l.modeArbejdsdageLabel,
      desc: l.modeArbejdsdageDesc,
    },
    {
      id: "alder" as BeregningsMode,
      label: l.modeAlderLabel,
      desc: l.modeAlderDesc,
    },
  ];

  const actions = (
    <>
      <CopyResultButton text={resultatTekst} />
      <ShareCalculation
        getShareableLink={getShareableLink}
        calculatorName={l.calculatorName}
        resultSummary={resultatTekst || undefined}
      />
      <ResetButton onReset={handleReset} className="ml-auto" />
    </>
  );

  return (
    <div className="space-y-6">
      {/* Mode selection */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {modes.map((m) => (
          <button type="button"
            key={m.id}
            onClick={() => setMode(m.id)}
            aria-pressed={mode === m.id}
            className={`min-h-12 rounded-md border px-3 py-2 text-left transition-colors ${
              mode === m.id
                ? "border-accent bg-accent-soft text-accent-ink"
                : "border-line bg-surface text-ink hover:border-line-strong"
            }`}
          >
            <span className="block text-[0.9375rem] font-medium">{m.label}</span>
            <span className="hidden text-sm text-ink-3 sm:block">{m.desc}</span>
          </button>
        ))}
      </div>

      {/* Input */}
      <div>
        {mode === "dage-mellem" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dato-fra-dato" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">{l.fraDato}</label>
              <input
                id="dato-fra-dato"
                type="date"
                value={startDato}
                onChange={(e) => setStartDato(e.target.value)}
                className="block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="dato-til-dato" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">{l.tilDato}</label>
              <input
                id="dato-til-dato"
                type="date"
                value={slutDato}
                onChange={(e) => setSlutDato(e.target.value)}
                className="block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>
        )}

        {mode === "dage-til" && (
          <div>
            <label htmlFor="dato-mal-dato" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
              {l.maalDato}
            </label>
            <input
              id="dato-mal-dato"
              type="date"
              value={malDato}
              onChange={(e) => setMalDato(e.target.value)}
              className="block min-h-12 w-full sm:w-1/2 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
            />
          </div>
        )}

        {(mode === "tilfoej-dage" || mode === "arbejdsdage") && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dato-udgangsdato" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
                {l.udgangsdato}
              </label>
              <input
                id="dato-udgangsdato"
                type="date"
                value={baseDato}
                onChange={(e) => setBaseDato(e.target.value)}
                className="block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="dato-antal" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
                {l.antal} {mode === "arbejdsdage" ? l.arbejdsdageWord : l.dageWord}
              </label>
              <NumberInput
                id="dato-antal"
                decimal={false}
                allowNegative
                value={antalDage}
                emptyValue={0}
                onValueChange={(v) => setAntalDage(Math.round(v ?? 0))}
                unit={l.dageSuffix}
                helpText={l.negativHint}
              />
            </div>
          </div>
        )}

        {mode === "alder" && (
          <div>
            <label htmlFor="dato-foedselsdato" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
              {l.foedselsdato}
            </label>
            <input
              id="dato-foedselsdato"
              type="date"
              value={foedselsdato}
              onChange={(e) => setFoedselsdato(e.target.value)}
              className="block min-h-12 w-full sm:w-1/2 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Resultat */}
      {resultat && (
        <>
          {resultat.type === "dage-mellem" && (
            <ResultCard
              label={l.antalDage}
              value={String(resultat.dage)}
              unit={l.dageWord}
              explanation={<>{resultat.uger} {l.ugerWord} {l.ogWord} {Math.abs(resultat.dage) % 7} {l.dageWord}</>}
              breakdown={[
                { label: l.uger, value: resultat.uger },
                { label: l.caMaaneder, value: resultat.maaneder },
                { label: l.arbejdsdage, value: resultat.arbejdsdage },
                { label: l.fridage, value: resultat.fridage },
                { label: l.helligdage, value: resultat.helligdage },
              ]}
              actions={actions}
            >
              {resultat.nytarsaften > 0 && locale === "da" && (
                <p className="mt-3 text-sm text-ink-3">
                  {l.nytarsaftenNote.replace("{n}", String(resultat.nytarsaften))}
                </p>
              )}
            </ResultCard>
          )}

          {resultat.type === "dage-til" && (
            <ResultCard
              label={resultat.overskredet ? l.dageSiden : l.dageTil}
              value={String(Math.abs(resultat.dage))}
              unit={l.dageWord}
              // Kun ugedagen sættes med stort forbogstav. `capitalize` på hele
              // linjen ville også gøre «24. December 2026».
              explanation={<>{resultat.datoTekst} · <span className="capitalize">{resultat.ugedagTekst}</span></>}
              breakdown={[
                { label: l.heleUger, value: resultat.uger },
                { label: l.restDage, value: resultat.restDage },
              ]}
              actions={actions}
            />
          )}

          {resultat.type === "tilfoej-dage" && (
            <ResultCard label={l.resultat} value={resultat.formatteret} actions={actions} />
          )}

          {resultat.type === "arbejdsdage" && (
            <ResultCard
              label={`${antalDage} ${l.arbejdsdageFra} ${baseDatoKort}`}
              value={resultat.formatteret}
              breakdown={[
                { label: l.kalenderdageIAlt, value: resultat.samledeDage },
                { label: l.fridageSprunget, value: resultat.fridage },
                { label: l.helligdageIPerioden, value: resultat.helligdage },
              ]}
              actions={actions}
            />
          )}

          {resultat.type === "alder" && (
            <ResultCard
              label={l.dinAlder}
              value={String(resultat.aar)}
              unit={l.aarWord}
              explanation={<>{resultat.maaneder} {l.maanederWord} {l.ogWord} {resultat.dage} {l.dageWord}</>}
              breakdown={[
                { label: l.totalDage, value: resultat.totalDage.toLocaleString(intlLocale) },
                { label: l.totalUger, value: resultat.totalUger.toLocaleString(intlLocale) },
                {
                  label: l.naesteFoedselsdag,
                  value: (
                    <>
                      {l.om} {resultat.dageTilFoedselsdag} {l.dageWord}
                      <span className="block text-sm capitalize text-ink-3">{resultat.naesteFoedselsdag}</span>
                    </>
                  ),
                },
              ]}
              actions={actions}
            />
          )}
        </>
      )}

      {/* Without a result the card and its actions are gone; Nulstil must
          stay, since it is how a cleared or invalid field gets its defaults back. */}
      {!resultat && (
        <div className="flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      )}

      {resultat && resultAd}
    </div>
  );
}
