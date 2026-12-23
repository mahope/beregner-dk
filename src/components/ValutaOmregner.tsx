"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowUpDown, ChevronDown } from "lucide-react";
import { ShareCalculation } from "@/components/ShareCalculation";
import { CopyResultButton, ResetButton } from "@/components/ui";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { trackCalculation, initScrollDepthTracking } from "@/lib/analytics";
import { generateShareableLink, getStateFromUrl, type CalculationState } from "@/lib/calculation-state";
import {
  findValuta,
  formatBeloeb,
  formatKurs,
  formatKursDato,
  kildeTekst,
  kursMellem,
  omregn,
  parSti,
  valutaRaekkefoelge,
  type KursData,
} from "@/lib/valuta";
import { fromDomainSegmentPath } from "@/lib/domain-segment";
import { kildeKort } from "@/lib/valuta-indhold";

/*
 * The Danish currency converter (`/valuta` and the pair pages). The rates
 * come from the server (Nationalbanken, ECB or the static fallback), so the
 * first render already holds a result and nothing is fetched in the browser.
 * The frozen non-Danish site keeps `ValutaBeregner`.
 */

export interface ValutaOmregnerProps {
  kursData: KursData;
  startFra?: string;
  startTil?: string;
  startBeloeb?: number;
}

const labelClass = "mb-1.5 block text-[0.9375rem] font-medium text-ink";

function ValutaSelect({
  label,
  value,
  onChange,
  grupper,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  grupper: ReturnType<typeof valutaRaekkefoelge>;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="block min-h-12 w-full appearance-none truncate rounded-md border border-line-strong bg-surface py-2 pl-3.5 pr-10 text-base text-ink transition-colors hover:border-ink-3 focus:border-accent focus:outline-none"
        >
          <optgroup label="Mest brugte">
            {grupper.mestBrugte.map((v) => (
              <option key={v.kode} value={v.kode}>
                {v.kode} {v.navn}
              </option>
            ))}
          </optgroup>
          <optgroup label="Alle valutaer">
            {grupper.oevrige.map((v) => (
              <option key={v.kode} value={v.kode}>
                {v.kode} {v.navn}
              </option>
            ))}
          </optgroup>
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
      </div>
    </div>
  );
}

const forbogstav = (tekst: string) => tekst.charAt(0).toUpperCase() + tekst.slice(1);

export default function ValutaOmregner({ kursData, startFra = "DKK", startTil = "EUR", startBeloeb = 100 }: ValutaOmregnerProps) {
  const { kurser, dato, kilde } = kursData;
  const [beloeb, setBeloeb] = useState<number | null>(startBeloeb);
  const [fra, setFra] = useState(startFra);
  const [til, setTil] = useState(startTil);
  const [syncKey, setSyncKey] = useState(0);
  const grupper = useMemo(() => valutaRaekkefoelge(kurser), [kurser]);
  const hasLoadedUrl = useRef(false);
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;
    const urlState = getStateFromUrl();
    if (urlState?.type !== "valuta") return;
    const { beloeb: b, fraValuta, tilValuta } = urlState.inputs;
    if (typeof b === "number" && Number.isFinite(b) && b >= 0) setBeloeb(b);
    // Only codes the pickers list: the Nationalbanken feed also holds codes such as XDR.
    const gyldig = (kode: unknown): kode is string =>
      typeof kode === "string" && findValuta(kode) !== undefined && kursMellem(kode, "DKK", kurser) !== null;
    if (gyldig(fraValuta)) setFra(fraValuta);
    if (gyldig(tilValuta)) setTil(tilValuta);
    setSyncKey((k) => k + 1);
  }, [kurser]);

  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking("valuta");
    const timer = setTimeout(() => {
      trackCalculation("valuta");
      hasTracked.current = true;
    }, 2000);
    return () => {
      clearTimeout(timer);
      cleanupScroll();
    };
  }, []);

  const byt = useCallback(() => {
    setFra(til);
    setTil(fra);
  }, [fra, til]);

  const nulstil = useCallback(() => {
    setBeloeb(startBeloeb);
    setFra(startFra);
    setTil(startTil);
    setSyncKey((k) => k + 1);
  }, [startBeloeb, startFra, startTil]);

  const kurs = kursMellem(fra, til, kurser);
  const omvendt = kursMellem(til, fra, kurser);
  const resultat = beloeb === null ? null : omregn(beloeb, fra, til, kurser);
  const resultatTekst = resultat === null ? null : formatBeloeb(resultat);
  const beloebTekst = beloeb === null ? "" : formatBeloeb(beloeb);
  const resume = resultatTekst === null ? "" : `${beloebTekst} ${fra} = ${resultatTekst} ${til}`;
  // Public path: on the server the prerendered page sees `/minberegner.dk/valuta/…`.
  const sti = fromDomainSegmentPath(usePathname() ?? "");
  // No link to the page the reader is already on.
  const parLink = parSti(fra, til) === sti ? null : parSti(fra, til);
  const fraNavn = findValuta(fra)?.navn ?? fra;

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: "valuta",
      inputs: { beloeb: beloeb ?? 0, fraValuta: fra, tilValuta: til },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [beloeb, fra, til]);

  return (
    <div className="space-y-5">
      <NumberInput
        label={`Beløb i ${fraNavn.toLowerCase()} (${fra})`}
        value={beloeb}
        onValueChange={setBeloeb}
        unit={fra}
        min={0}
        size="lg"
        valueSyncKey={syncKey}
        maximumFractionDigits={2}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <ValutaSelect label="Fra" value={fra} onChange={setFra} grupper={grupper} />
        <button
          type="button"
          onClick={byt}
          aria-label={`Byt valutaerne om, så du regner fra ${til} til ${fra}`}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-[0.9375rem] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
        >
          <ArrowUpDown aria-hidden="true" className="size-5 sm:rotate-90" />
          <span className="sm:sr-only">Byt valutaerne om</span>
        </button>
        <ValutaSelect label="Til" value={til} onChange={setTil} grupper={grupper} />
      </div>

      <ResultCard
        label={beloeb === null ? "Resultat" : `${beloebTekst} ${fra} svarer til`}
        value={resultatTekst}
        unit={til}
        summary={resume}
        emptyText="Skriv et beløb, så står det omregnede beløb her."
        explanation={
          kurs !== null && omvendt !== null ? (
            <>
              1 {fra} = {formatKurs(kurs)} {til}, og 1 {til} = {formatKurs(omvendt)} {fra}.
            </>
          ) : null
        }
        breakdown={[
          { label: "Kursdato", value: <time dateTime={dato}>{formatKursDato(dato)}</time> },
          { label: "Kilde", value: forbogstav(kildeKort(kilde)) },
        ]}
        actions={
          <>
            <CopyResultButton text={resume} />
            <ShareCalculation getShareableLink={getShareableLink} calculatorName="Valutaomregner" resultSummary={resume} />
            <ResetButton onReset={nulstil} className="ml-auto" />
          </>
        }
      >
        <p className="mt-4 text-sm text-ink-3">
          {kildeTekst(kilde)}. Det er midtkurser: banker og kort lægger et gebyr eller en kursmargin oveni.
        </p>
        {parLink && (
          <p className="mt-2 text-[0.9375rem]">
            <Link href={parLink} className="font-medium text-accent underline underline-offset-2">
              Se tabel og kurshistorik for {fra} til {til}
            </Link>
          </p>
        )}
      </ResultCard>
      {resultatTekst === null && (
        <div className="flex justify-end">
          <ResetButton onReset={nulstil} />
        </div>
      )}
    </div>
  );
}
