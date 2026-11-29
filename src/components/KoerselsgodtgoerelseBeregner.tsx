"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ShareCalculation } from "@/components/ShareCalculation";
import { CopyResultButton, ResetButton } from "@/components/ui";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Segmented } from "@/components/ui/controls";
import { trackCalculation, initScrollDepthTracking } from "@/lib/analytics";
import { generateShareableLink, getStateFromUrl, type CalculationState } from "@/lib/calculation-state";
import { beregnKoerselsgodtgoerelse, standardAar, type Koeretoej } from "@/lib/koerselsgodtgoerelse";
import { KOERSEL_AAR, KOERSELSGODTGOERELSE, type KoerselAar } from "@/lib/satser-koerselsgodtgoerelse";

const kr = (v: number) => Math.round(v).toLocaleString("da-DK");
const kr2 = (v: number) => v.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const km = (v: number) => Math.round(v).toLocaleString("da-DK");
const GRAENSE = KOERSELSGODTGOERELSE.kmGraense;

const START = { kmPrTur: 50, turePrMaaned: 8, maaneder: 12 };

export default function KoerselsgodtgoerelseBeregner() {
  const [aar, setAar] = useState<KoerselAar>(standardAar());
  const [koeretoej, setKoeretoej] = useState<Koeretoej>("bil");
  const [kmPrTur, setKmPrTur] = useState<number | null>(START.kmPrTur);
  const [turePrMaaned, setTurePrMaaned] = useState<number | null>(START.turePrMaaned);
  const [maaneder, setMaaneder] = useState<number | null>(START.maaneder);
  const [alleredeKoert, setAlleredeKoert] = useState<number | null>(null);
  const [syncKey, setSyncKey] = useState(0);
  const hasLoadedUrl = useRef(false);
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;
    const s = getStateFromUrl();
    if (s?.type !== "koerselsgodtgoerelse") return;
    const i = s.inputs;
    if ((KOERSEL_AAR as readonly number[]).includes(i.aar)) setAar(i.aar);
    if (i.koeretoej === "bil" || i.koeretoej === "cykel") setKoeretoej(i.koeretoej);
    const tal = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
    if (tal(i.kmPrTur) !== null) setKmPrTur(i.kmPrTur);
    if (tal(i.turePrMaaned) !== null) setTurePrMaaned(i.turePrMaaned);
    if (tal(i.maaneder) !== null) setMaaneder(i.maaneder);
    if (tal(i.alleredeKoert) !== null) setAlleredeKoert(i.alleredeKoert);
    setSyncKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking("koerselsgodtgoerelse");
    const timer = setTimeout(() => {
      trackCalculation("koerselsgodtgoerelse");
      hasTracked.current = true;
    }, 2000);
    return () => {
      clearTimeout(timer);
      cleanupScroll();
    };
  }, []);

  const resultat = useMemo(
    () =>
      kmPrTur === null || turePrMaaned === null || maaneder === null
        ? null
        : beregnKoerselsgodtgoerelse({ aar, koeretoej, kmPrTur, turePrMaaned, maaneder, alleredeKoert: alleredeKoert ?? 0 }),
    [aar, koeretoej, kmPrTur, turePrMaaned, maaneder, alleredeKoert],
  );

  const nulstil = useCallback(() => {
    setAar(standardAar());
    setKoeretoej("bil");
    setKmPrTur(START.kmPrTur);
    setTurePrMaaned(START.turePrMaaned);
    setMaaneder(START.maaneder);
    setAlleredeKoert(null);
    setSyncKey((k) => k + 1);
  }, []);

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: "koerselsgodtgoerelse",
      inputs: { aar, koeretoej, kmPrTur, turePrMaaned, maaneder, alleredeKoert },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [aar, koeretoej, kmPrTur, turePrMaaned, maaneder, alleredeKoert]);

  const resume = resultat ? `Kørselsgodtgørelse ${aar}: ${kr(resultat.prAar)} kr. om året, ${kr(resultat.prMaaned)} kr. om måneden` : "";

  const breakdown = resultat
    ? [
        { label: "Pr. tur", value: `${kr2(resultat.prTur)} kr.` },
        { label: "Pr. måned", value: `${kr(resultat.prMaaned)} kr.` },
        { label: "Km i alt i året", value: `${km(resultat.kmPrAar)} km` },
        ...(koeretoej === "bil"
          ? [
              { label: `${km(resultat.kmHoej)} km × ${kr2(resultat.sats.hoej)} kr.`, value: `${kr(resultat.beloebHoej)} kr.` },
              ...(resultat.kmLav > 0 && resultat.sats.lav !== null
                ? [{ label: `${km(resultat.kmLav)} km × ${kr2(resultat.sats.lav)} kr.`, value: `${kr(resultat.beloebLav)} kr.` }]
                : []),
            ]
          : [{ label: `${km(resultat.kmPrAar)} km × ${kr2(resultat.sats.hoej)} kr.`, value: `${kr(resultat.prAar)} kr.` }]),
        { label: "I alt pr. år", value: `${kr(resultat.prAar)} kr.`, total: true },
      ]
    : undefined;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Segmented
          label="År"
          value={String(aar)}
          onChange={(v) => setAar(Number(v) as KoerselAar)}
          options={KOERSEL_AAR.map((a) => ({ value: String(a), label: String(a) }))}
        />
        <Segmented
          label="Køretøj"
          value={koeretoej}
          onChange={setKoeretoej}
          options={[
            { value: "bil", label: "Bil eller MC" },
            { value: "cykel", label: "Cykel, knallert" },
          ]}
        />
      </div>
      <NumberInput
        label="Km pr. tur"
        value={kmPrTur}
        onValueChange={setKmPrTur}
        unit="km"
        min={0}
        size="lg"
        valueSyncKey={syncKey}
        helpText="Hele den erhvervsmæssige tur, også hjem igen, hvis det er en del af arbejdet."
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <NumberInput
          label="Ture pr. måned"
          value={turePrMaaned}
          onValueChange={setTurePrMaaned}
          unit="ture"
          min={0}
          decimal={false}
          valueSyncKey={syncKey}
        />
        <NumberInput
          label="Måneder med kørsel"
          value={maaneder}
          onValueChange={setMaaneder}
          unit="mdr."
          min={1}
          max={12}
          decimal={false}
          valueSyncKey={syncKey}
        />
      </div>
      {koeretoej === "bil" && (
        <NumberInput
          label="Allerede godtgjort i år hos samme arbejdsgiver"
          value={alleredeKoert}
          onValueChange={setAlleredeKoert}
          unit="km"
          min={0}
          decimal={false}
          valueSyncKey={syncKey}
          placeholder="0"
          helpText={`Bruges til grænsen ved ${km(GRAENSE)} km. Lad feltet stå tomt, hvis du starter fra januar.`}
        />
      )}

      <ResultCard
        label={`Skattefri kørselsgodtgørelse pr. år (${aar})`}
        value={resultat ? kr(resultat.prAar) : null}
        unit="kr."
        summary={resume}
        emptyText="Skriv km pr. tur og antal ture, så står godtgørelsen her."
        explanation={
          resultat ? (
            resultat.graenseMaaned === 0 && resultat.sats.lav !== null ? (
              <>
                Du har allerede kørt over {km(GRAENSE)} km i år, så hele kørslen får den lave sats på {kr2(resultat.sats.lav)} kr. pr. km.
              </>
            ) : resultat.graenseMaaned !== null && resultat.sats.lav !== null ? (
              <>
                Du passerer {km(GRAENSE)} km i måned {resultat.graenseMaaned}. Derefter er satsen {kr2(resultat.sats.lav)} kr. pr. km i stedet for{" "}
                {kr2(resultat.sats.hoej)} kr.
              </>
            ) : (
              <>
                Statens takst for {aar}: {kr2(resultat.sats.hoej)} kr. pr. km, og en tur på {km(kmPrTur ?? 0)} km giver {kr2(resultat.prTurHoejSats)} kr.
              </>
            )
          ) : null
        }
        breakdown={breakdown}
        actions={
          <>
            <CopyResultButton text={resume} />
            <ShareCalculation getShareableLink={getShareableLink} calculatorName="Kørselsgodtgørelse" resultSummary={resume} />
            <ResetButton onReset={nulstil} className="ml-auto" />
          </>
        }
      >
        <p className="mt-4 text-sm text-ink-3">
          Godtgørelsen er skattefri, når arbejdsgiveren betaler efter kørte km og højst statens takst. Den kan ikke kombineres med kørselsfradrag for den samme kørsel.
        </p>
      </ResultCard>
      {!resultat && (
        <div className="flex justify-end">
          <ResetButton onReset={nulstil} />
        </div>
      )}
    </div>
  );
}
