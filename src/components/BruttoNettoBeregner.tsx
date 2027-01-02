'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Banknote } from 'lucide-react';
import { ShareCalculation } from '@/components/ShareCalculation';
import { CopyResultButton, ResetButton } from '@/components/ui';
import { generateShareableLink, getStateFromUrl, CalculationState } from '@/lib/calculation-state';
import { trackCalculation, initScrollDepthTracking } from '@/lib/analytics';
import { erSatsAar, satserFor } from "@/lib/satser";
import { AarVaelger, ForeloebigSats } from "@/components/ui";
import { beregnSkat, findBruttoFraNetto } from "@/lib/skattefordeling";
import { useLocale } from "@/components/LocaleProvider";
import { getCurrencySuffix } from "@/lib/format";

// Satser pr. år fra sats-filerne (src/lib/satser/<år>.ts).
const kommuneSnitPct = (aar: number) => (satserFor(aar).skat.kommuneskatSnit * 100).toFixed(3);

export interface BruttoNettoBeregnerProps {
  /** Rate year selected on first render (the page passes `AKTIVT_AAR`). */
  standardAar?: number;
  /** Years in the year selector (the page passes `valgbareAar()`). */
  valgbareAar?: readonly number[];
}

export default function BruttoNettoBeregner({ standardAar = 2026, valgbareAar = [] }: BruttoNettoBeregnerProps = {}) {
  const { locale } = useLocale();
  const [valgtAar, setValgtAar] = useState(standardAar);
  // Kun den danske side har årsvælger; de andre locales regner som før med 2026.
  const aar = locale === "da" ? valgtAar : 2026;
  const SATSER = satserFor(aar).skat;
  const KOMMUNE_SNIT = SATSER.kommuneskatSnit;
  // Kirkeskat for et medlem uden valgt kommune: gennemsnittet for medlemmer af
  // folkekirken, ikke gennemsnittet for alle skatteydere.
  const KIRKESKAT_SNIT = SATSER.kirkeskatSnitMedlemmer;

  const labels = {
    da: {
      desiredPayout: "Ønsket udbetaling (netto)",
      perMonth: "Pr. måned",
      perYear: "Pr. år",
      periodeLabel: "Beregnesperiode",
      municipalTax: "Kommuneskat (%)",
      paysChurchTax: "Betaler kirkeskat",
      youNeedToEarn: "Du skal tjene",
      requiredGross: "Nødvendig bruttoløn",
      desiredPayoutResult: "Ønsket udbetaling",
      amContribution: "AM-bidrag (8 %)",
      baseTax: "Bundskat",
      municipalTaxLabel: "Kommuneskat",
      churchTax: "Kirkeskat",
      middleTax: "Mellemskat",
      topTax: "Topskat",
      totalTax: "Samlet skat",
      effectiveTax: "Effektiv skat",
      effectiveTaxDesc: "For hver 100 kr. du tjener, betaler du",
      enterDesiredPayout: "Indtast din ønskede udbetaling",
      forNegotiation: "Til lønforhandling",
      forNegotiationDesc: "Brug beregneren til at finde ud af hvilken bruttoløn du skal forhandle dig til for at nå din ønskede udbetaling. Husk at pension og fradrag også påvirker resultatet.",
      reverseCalc: "Den omvendte beregning",
      reverseCalcDesc: "Kender du din bruttoløn og vil vide hvad du får udbetalt? Brug vores",
      reverseCalcLink: "løn efter skat beregner",
      reverseCalcSuffix: "i stedet.",
    },
    se: {
      desiredPayout: "Önskad utbetalning (netto)",
      perMonth: "Per månad",
      perYear: "Per år",
      periodeLabel: "Beräkningsperiod",
      municipalTax: "Kommunalskatt (%)",
      paysChurchTax: "Betalar kyrkoskatt",
      youNeedToEarn: "Du behöver tjäna",
      requiredGross: "Nödvändig bruttolön",
      desiredPayoutResult: "Önskad utbetalning",
      amContribution: "AM-bidrag (8 %)",
      baseTax: "Grundskatt",
      municipalTaxLabel: "Kommunalskatt",
      churchTax: "Kyrkoskatt",
      middleTax: "Mellanskatt",
      topTax: "Toppskatt",
      totalTax: "Total skatt",
      effectiveTax: "Effektiv skatt",
      effectiveTaxDesc: "För varje 100 kr du tjänar, betalar du",
      enterDesiredPayout: "Ange din önskade utbetalning",
      forNegotiation: "För löneförhandling",
      forNegotiationDesc: "Använd kalkylatorn för att ta reda på vilken bruttolön du behöver förhandla dig till för att nå din önskade utbetalning. Kom ihåg att pension och avdrag också påverkar resultatet.",
      reverseCalc: "Den omvända beräkningen",
      reverseCalcDesc: "Vet du din bruttolön och vill veta vad du får utbetalt? Använd vår",
      reverseCalcLink: "lön efter skatt-kalkylator",
      reverseCalcSuffix: "istället.",
    },
    no: {
      desiredPayout: "Ønsket utbetaling (netto)",
      perMonth: "Per måned",
      perYear: "Per år",
      periodeLabel: "Beregningsperiode",
      municipalTax: "Kommuneskatt (%)",
      paysChurchTax: "Betaler kirkeskatt",
      youNeedToEarn: "Du må tjene",
      requiredGross: "Nødvendig bruttolønn",
      desiredPayoutResult: "Ønsket utbetaling",
      amContribution: "AM-bidrag (8 %)",
      baseTax: "Bunnsskatt",
      municipalTaxLabel: "Kommuneskatt",
      churchTax: "Kirkeskatt",
      middleTax: "Mellomskatt",
      topTax: "Toppskatt",
      totalTax: "Samlet skatt",
      effectiveTax: "Effektiv skatt",
      effectiveTaxDesc: "For hver 100 kr du tjener, betaler du",
      enterDesiredPayout: "Skriv inn ønsket utbetaling",
      forNegotiation: "Til lønnsforhandling",
      forNegotiationDesc: "Bruk kalkulatoren til å finne ut hvilken bruttolønn du må forhandle deg til for å nå ønsket utbetaling. Husk at pensjon og fradrag også påvirker resultatet.",
      reverseCalc: "Den omvendte beregningen",
      reverseCalcDesc: "Vet du bruttolønnen din og vil vite hva du får utbetalt? Bruk vår",
      reverseCalcLink: "lønn etter skatt-kalkulator",
      reverseCalcSuffix: "i stedet.",
    },
  };
  const l = labels[locale as keyof typeof labels] || labels.da;

  const [oensketNetto, setOensketNetto] = useState<string>('25000');
  const [periode, setPeriode] = useState<'maaned' | 'aar'>('maaned');
  const [kommuneSkat, setKommuneSkat] = useState<string>(() => kommuneSnitPct(locale === "da" ? standardAar : 2026));
  const [medKirkeskat, setMedKirkeskat] = useState(false);

  const hasLoadedUrl = useRef(false);
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;
    const urlState = getStateFromUrl();
    if (urlState && urlState.type === 'brutto-netto') {
      const inputs = urlState.inputs;
      if (inputs.oensketNetto !== undefined) setOensketNetto(inputs.oensketNetto);
      if (inputs.periode) setPeriode(inputs.periode);
      if (inputs.kommuneSkat !== undefined) setKommuneSkat(inputs.kommuneSkat);
      if (inputs.medKirkeskat !== undefined) setMedKirkeskat(inputs.medKirkeskat);
      if (inputs.aar !== undefined && erSatsAar(Number(inputs.aar))) setValgtAar(Number(inputs.aar));
    }
  }, []);

  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking('brutto-netto');
    const timer = setTimeout(() => {
      trackCalculation('brutto-netto');
      hasTracked.current = true;
    }, 2000);
    return () => { clearTimeout(timer); cleanupScroll(); };
  }, []);

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: 'brutto-netto',
      inputs: { oensketNetto, periode, kommuneSkat, medKirkeskat, aar },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [oensketNetto, periode, kommuneSkat, medKirkeskat, aar]);

  const handleReset = useCallback(() => {
    setOensketNetto('25000');
    setPeriode('maaned');
    setValgtAar(standardAar);
    setKommuneSkat(kommuneSnitPct(locale === "da" ? standardAar : 2026));
    setMedKirkeskat(false);
  }, [standardAar, locale]);

  // Står kommuneskatten stadig på årets gennemsnit, følger den med til det nye år.
  const skiftAar = useCallback((nyt: number) => {
    if (kommuneSkat === kommuneSnitPct(valgtAar)) setKommuneSkat(kommuneSnitPct(nyt));
    setValgtAar(nyt);
  }, [kommuneSkat, valgtAar]);

  const result = useMemo(() => {
    const nettoInput = parseFloat(oensketNetto) || 0;
    if (nettoInput <= 0) return null;

    const nettoAar = periode === 'maaned' ? nettoInput * 12 : nettoInput;
    // Tomt felt falder tilbage til snittet (KOMMUNE_SNIT er en brøk, ikke procent).
    const komPct = (parseFloat(kommuneSkat) || KOMMUNE_SNIT * 100) / 100;
    const kirPct = medKirkeskat ? KIRKESKAT_SNIT : 0;

    const bruttoAar = findBruttoFraNetto(nettoAar, komPct, kirPct, SATSER);
    const bruttoMd = bruttoAar / 12;

    const skat = beregnSkat({ bruttoloen: bruttoAar, kommuneskat: komPct, kirkeskat: kirPct }, SATSER)!;

    return {
      bruttoAar: Math.round(bruttoAar),
      bruttoMd: Math.round(bruttoMd),
      nettoAar: Math.round(nettoAar),
      nettoMd: Math.round(nettoAar / 12),
      amBidrag: Math.round(skat.amBidrag),
      bundSkat: Math.round(skat.bundSkat),
      kommuneSkatBeloeb: Math.round(skat.kommuneSkat),
      kirkeSkatBeloeb: Math.round(skat.kirkeSkat),
      mellemSkat: Math.round(skat.mellemSkat),
      topSkat: Math.round(skat.topSkat),
      topTopSkat: Math.round(skat.topTopSkat),
      samletSkat: Math.round(skat.samletSkat),
      effektivSkat: Math.round(skat.effektivSkat * 10) / 10,
      betalerMellemskat: skat.betalerMellemskat,
      betalerTopskat: skat.betalerTopskat,
    };
  }, [oensketNetto, periode, kommuneSkat, medKirkeskat, SATSER, KOMMUNE_SNIT, KIRKESKAT_SNIT]);

  const formatKr = (n: number) => n.toLocaleString(locale === "se" ? "sv-SE" : locale === "no" ? "nb-NO" : "da-DK");

  // F5c 3/10: den effektive sats er et kommatal (33,3), så den skal have
  // decimalkomma — rå interpolation skrev «33.3%» og «33.3 kr.» i markup.
  const formatPct = (n: number) => n.toLocaleString(locale === "se" ? "sv-SE" : locale === "no" ? "nb-NO" : "da-DK", { maximumFractionDigits: 1 });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 md:p-8">
      {locale === "da" && (
        <>
          <AarVaelger aar={valgtAar} valg={valgbareAar} onChange={skiftAar} />
          <ForeloebigSats aar={valgtAar} felter={["skat.mellemskatGraense", "skat.bundskat"]} />
        </>
      )}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-4">
          <div>
            <label htmlFor="brutto-netto-oensket" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
              {l.desiredPayout}
            </label>
            <div className="relative">
              <input id="brutto-netto-oensket" type="number" value={oensketNetto} onChange={(e) => setOensketNetto(e.target.value)} className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">{getCurrencySuffix(locale)}</span>
            </div>
          </div>

          <div className="flex gap-4" role="group" aria-label={l.periodeLabel}>
            <button type="button" onClick={() => setPeriode('maaned')} className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${periode === 'maaned' ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'border-gray-200 dark:border-gray-600 dark:text-gray-200'}`}>
              {l.perMonth}
            </button>
            <button type="button" onClick={() => setPeriode('aar')} className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${periode === 'aar' ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'border-gray-200 dark:border-gray-600 dark:text-gray-200'}`}>
              {l.perYear}
            </button>
          </div>

          <div>
            <label htmlFor="brutto-netto-kommuneskat" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">{l.municipalTax}</label>
            <div className="relative">
              <input id="brutto-netto-kommuneskat" type="number" step="0.01" value={kommuneSkat} onChange={(e) => setKommuneSkat(e.target.value)} className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">%</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" id="kirke-bn" checked={medKirkeskat} onChange={(e) => setMedKirkeskat(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
            <label htmlFor="kirke-bn" className="text-sm text-gray-700 dark:text-gray-200">{l.paysChurchTax}</label>
          </div>

          <div className="flex justify-end">
            <ResetButton onReset={handleReset} />
          </div>
        </div>

        {/* Results */}
        <div className="bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-xl p-6">
          {result ? (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{l.youNeedToEarn}</h2>

              <div className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm text-center">
                <div className="text-sm text-gray-500 dark:text-gray-400">{l.requiredGross}</div>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {formatKr(result.bruttoMd)} kr./md
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  = {formatKr(result.bruttoAar)} kr./år
                </div>
              </div>

              <div className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm text-center">
                <div className="text-sm text-gray-500 dark:text-gray-400">{l.desiredPayoutResult}</div>
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatKr(result.nettoMd)} kr./md
                </div>
              </div>

              <div className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm text-sm space-y-1.5">
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">{l.amContribution}</span><span className="dark:text-gray-200">{formatKr(Math.round(result.amBidrag / 12))} kr./md</span></div>
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">{l.baseTax}</span><span className="dark:text-gray-200">{formatKr(Math.round(result.bundSkat / 12))} kr./md</span></div>
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">{l.municipalTaxLabel}</span><span className="dark:text-gray-200">{formatKr(Math.round(result.kommuneSkatBeloeb / 12))} kr./md</span></div>
                {result.kirkeSkatBeloeb > 0 && (
                  <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">{l.churchTax}</span><span className="dark:text-gray-200">{formatKr(Math.round(result.kirkeSkatBeloeb / 12))} kr./md</span></div>
                )}
                {result.betalerMellemskat && (
                  <div className="flex justify-between text-yellow-600 dark:text-yellow-400"><span>{l.middleTax}</span><span>{formatKr(Math.round(result.mellemSkat / 12))} kr./md</span></div>
                )}
                {result.betalerTopskat && (
                  <div className="flex justify-between text-red-600 dark:text-red-400"><span>{l.topTax}</span><span>{formatKr(Math.round(result.topSkat / 12))} kr./md</span></div>
                )}
                {result.topTopSkat > 0 && (
                  <div className="flex justify-between text-red-600 dark:text-red-400"><span>{locale === "da" ? "Toptopskat" : l.topTax}</span><span>{formatKr(Math.round(result.topTopSkat / 12))} kr./md</span></div>
                )}
                <div className="flex justify-between font-medium border-t pt-2 dark:border-gray-600">
                  <span className="dark:text-gray-200">{l.totalTax}</span>
                  <span className="dark:text-gray-200">{formatKr(Math.round(result.samletSkat / 12))} kr./md</span>
                </div>
              </div>

              <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-3 text-xs text-blue-700 dark:text-blue-400">
                <strong>{l.effectiveTax}:</strong> {formatPct(result.effektivSkat)} % — {l.effectiveTaxDesc} {formatPct(result.effektivSkat)} kr.
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              <div className="mb-3 flex justify-center">
                <Banknote className="h-10 w-10 text-gray-300 dark:text-gray-600" strokeWidth={1.75} aria-hidden="true" focusable="false" />
              </div>
              <p>{l.enterDesiredPayout}</p>
            </div>
          )}
        </div>
      </div>

      {/* Share */}
      <div className="flex flex-wrap justify-center mt-6 gap-3">
        <CopyResultButton text={result ? `For ${formatKr(result.nettoMd)} kr. netto skal du tjene ${formatKr(result.bruttoMd)} kr. brutto` : ''} />
        <ShareCalculation
          getShareableLink={getShareableLink}
          calculatorName="Brutto/Netto Beregner"
          resultSummary={result ? `Netto ${formatKr(result.nettoMd)} kr. = Brutto ${formatKr(result.bruttoMd)} kr.` : ''}
        />
      </div>

      {/* Info */}
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">{l.forNegotiation}</h3>
          <p className="text-sm text-blue-700 dark:text-blue-400">
            {l.forNegotiationDesc}
          </p>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
          <h3 className="font-semibold text-green-800 dark:text-green-300 mb-2">{l.reverseCalc}</h3>
          <p className="text-sm text-green-700 dark:text-green-400">
            {l.reverseCalcDesc} <a href="/loen-efter-skat" className="underline">{l.reverseCalcLink}</a> {l.reverseCalcSuffix}
          </p>
        </div>
      </div>
    </div>
  );
}
