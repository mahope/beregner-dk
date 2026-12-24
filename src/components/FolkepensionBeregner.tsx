"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AarVaelger, CopyResultButton, ForeloebigSats, ResetButton } from "@/components/ui";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard, type ResultBreakdownRow } from "@/components/ui/ResultCard";
import { Checkbox, Segmented } from "@/components/ui/controls";
import { trackCalculation } from "@/lib/analytics";
import { beregnSamletFolkepension, type FolkepensionSamliv } from "@/lib/folkepension";
import { erSatsAar } from "@/lib/satser";

export interface FolkepensionBeregnerProps {
  /**
   * `folkepension`: the monthly pension is the headline, ældrecheck a row.
   * `aeldrecheck`: the yearly ældrecheck is the headline.
   */
  fokus?: "folkepension" | "aeldrecheck";
  /** Year selected on load (the page passes the shown year). */
  standardAar: number;
  /** Years in the year selector (the page passes `valgbareAar()`). */
  valgbareAar?: readonly number[];
}

/** Rate fields this calculator shows; the notice appears when one is provisional. */
export const FOLKEPENSION_FELTER = [
  "folkepension",
  "pensionstillaeg.tillaegsprocent",
  "pensionstillaeg.aeldrecheck",
  "pensionstillaeg.helbredstillaeg",
] as const;

const kr = (n: number) => Math.round(n).toLocaleString("da-DK");
const pct = (n: number) => `${(Math.round(n * 1000) / 10).toLocaleString("da-DK")} %`;

const STANDARD = {
  samliv: "enlig" as FolkepensionSamliv,
  samleverErPensionist: true,
  egenAndenIndkomst: 30000 as number | null,
  egenArbejdsindkomst: null as number | null,
  samleverAndenIndkomst: null as number | null,
  formue: 50000 as number | null,
};

export default function FolkepensionBeregner({
  fokus = "folkepension",
  standardAar,
  valgbareAar = [],
}: FolkepensionBeregnerProps) {
  const [aar, setAar] = useState(standardAar);
  const [samliv, setSamliv] = useState(STANDARD.samliv);
  const [samleverErPensionist, setSamleverErPensionist] = useState(STANDARD.samleverErPensionist);
  const [egenAndenIndkomst, setEgenAndenIndkomst] = useState(STANDARD.egenAndenIndkomst);
  const [egenArbejdsindkomst, setEgenArbejdsindkomst] = useState(STANDARD.egenArbejdsindkomst);
  const [samleverAndenIndkomst, setSamleverAndenIndkomst] = useState(STANDARD.samleverAndenIndkomst);
  const [formue, setFormue] = useState(STANDARD.formue);
  const [nulstilNoegle, setNulstilNoegle] = useState(0);
  const sporet = useRef(false);
  const roert = useRef(false);

  const samlevende = samliv === "samlevende";
  const r = useMemo(
    () =>
      beregnSamletFolkepension(
        {
          samliv,
          samleverErPensionist,
          egenAndenIndkomst: egenAndenIndkomst ?? 0,
          egenArbejdsindkomst: egenArbejdsindkomst ?? 0,
          samleverAndenIndkomst: samleverAndenIndkomst ?? 0,
          formue: formue ?? 0,
        },
        erSatsAar(aar) ? aar : standardAar,
      ),
    [aar, standardAar, samliv, samleverErPensionist, egenAndenIndkomst, egenArbejdsindkomst, samleverAndenIndkomst, formue],
  );

  useEffect(() => {
    if (!roert.current || sporet.current) return;
    const timer = setTimeout(() => {
      trackCalculation(fokus);
      sporet.current = true;
    }, 2000);
    return () => clearTimeout(timer);
  }, [r, fokus]);

  const aendr = <T,>(set: (v: T) => void) => (v: T) => {
    roert.current = true;
    set(v);
  };

  const nulstil = () => {
    setAar(standardAar);
    setSamliv(STANDARD.samliv);
    setSamleverErPensionist(STANDARD.samleverErPensionist);
    setEgenAndenIndkomst(STANDARD.egenAndenIndkomst);
    setEgenArbejdsindkomst(STANDARD.egenArbejdsindkomst);
    setSamleverAndenIndkomst(STANDARD.samleverAndenIndkomst);
    setFormue(STANDARD.formue);
    setNulstilNoegle((n) => n + 1);
  };

  const fp = r.folkepension;
  const ae = r.aeldrecheck;
  const tp = ae.tillaegsprocent;
  const s = ae.satser;

  const aeldrecheckTekst =
    ae.udenBeloeb === "formue"
      ? `Ingen ældrecheck: formuen er over ${kr(s.aeldrecheck.formuegraense)} kr.`
      : ae.udenBeloeb === "indkomst"
        ? "Ingen ældrecheck: din tillægsprocent er 0."
        : ae.udenBeloeb === "under-mindste"
          ? `Ingen ældrecheck: beløbet er under ${kr(s.aeldrecheck.mindsteUdbetaling)} kr.`
          : `${kr(ae.beloeb)} kr. i ældrecheck i januar ${r.aar}.`;

  const pensionstillaegTekst = fp.bortfaldet
    ? "Pensionstillægget er bortfaldet, fordi indkomsten er over bortfaldsgrænsen."
    : fp.nedsatMed > 0
      ? `Pensionstillægget er sat ned med ${kr(fp.nedsatMed)} kr. om måneden.`
      : "Du får hele pensionstillægget.";

  const folkepensionRaekker: ResultBreakdownRow[] = [
    { label: "Grundbeløb", value: `${kr(fp.grundbeloeb)} kr.` },
    {
      label: fp.nedsatMed > 0 ? `Pensionstillæg (fuldt ${kr(fp.tillaegFuld)} kr.)` : "Pensionstillæg",
      value: `${kr(fp.tillaeg)} kr.`,
    },
    { label: "Folkepension pr. måned", value: `${kr(fp.iAlt)} kr.`, total: true },
  ];
  const aeldreRaekker: ResultBreakdownRow[] = [
    { label: "Personlig tillægsprocent", value: `${tp.procent} %` },
    { label: `Ældrecheck ${r.aar} (én gang i januar)`, value: `${kr(ae.beloeb)} kr.` },
    {
      label: "Helbredstillæg dækker af egen betaling",
      value: ae.helbredstillaegDaekning > 0 ? `op til ${pct(ae.helbredstillaegDaekning)}` : "0 %",
    },
  ];

  const kopiTekst =
    fokus === "aeldrecheck"
      ? `Ældrecheck ${r.aar}: ${kr(ae.beloeb)} kr. før skat (tillægsprocent ${tp.procent} %)`
      : `Folkepension ${r.aar}: ${kr(fp.iAlt)} kr. pr. måned før skat, ældrecheck ${kr(ae.beloeb)} kr.`;

  const handlinger = (
    <>
      <CopyResultButton text={kopiTekst} />
      <ResetButton onReset={nulstil} className="ml-auto" />
    </>
  );

  return (
    <div className="space-y-6" data-calculator="">
      <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <AarVaelger aar={aar} valg={valgbareAar} onChange={aendr(setAar)} />
        <ForeloebigSats aar={aar} felter={FOLKEPENSION_FELTER} />
        <div className="space-y-5">
          <Segmented
            label="Civilstand"
            value={samliv}
            onChange={aendr(setSamliv)}
            options={[
              { value: "enlig", label: "Enlig" },
              { value: "samlevende", label: "Gift eller samlevende" },
            ]}
          />
          {samlevende && (
            <Checkbox
              label="Min ægtefælle eller samlever får også folke- eller førtidspension"
              checked={samleverErPensionist}
              onChange={aendr(setSamleverErPensionist)}
            />
          )}
          <NumberInput
            key={`egen-${nulstilNoegle}`}
            label="Din indkomst ud over folkepension og løn"
            unit="kr. om året"
            value={egenAndenIndkomst}
            onValueChange={aendr(setEgenAndenIndkomst)}
            min={0}
            helpText="Før skat: ATP, udbetalinger fra arbejdsmarkeds- og privat pension, renter og aktieindkomst."
          />
          <NumberInput
            key={`arbejde-${nulstilNoegle}`}
            label="Din lønindkomst"
            unit="kr. om året"
            value={egenArbejdsindkomst}
            onValueChange={aendr(setEgenArbejdsindkomst)}
            min={0}
            helpText={`Løn sætter ikke folkepensionen ned, men tæller over ${kr(s.tillaegsprocent.arbejdsindkomstBundfradrag)} kr. i tillægsprocenten.`}
          />
          {samlevende && (
            <NumberInput
              key={`samlever-${nulstilNoegle}`}
              label="Ægtefællens eller samleverens indkomst ud over løn"
              unit="kr. om året"
              value={samleverAndenIndkomst}
              onValueChange={aendr(setSamleverAndenIndkomst)}
              min={0}
              helpText="Uden løn og uden ægtefællens egen folke- eller førtidspension."
            />
          )}
          <NumberInput
            key={`formue-${nulstilNoegle}`}
            label={samlevende ? "Jeres samlede likvide formue 1. januar" : "Din likvide formue 1. januar"}
            unit="kr."
            value={formue}
            onValueChange={aendr(setFormue)}
            min={0}
            helpText="Kontanter, bankindestående (også aldersopsparing og aktiesparekonto i banken), aktier, investeringsbeviser og obligationer. Friværdi i boligen tæller som udgangspunkt ikke."
          />
        </div>
      </div>

      {fokus === "aeldrecheck" ? (
        <ResultCard
          label={`Din ældrecheck ${r.aar}`}
          value={kr(ae.beloeb)}
          unit="kr. før skat"
          summary={`Ældrecheck ${kr(ae.beloeb)} kr.`}
          status={ae.udenBeloeb === null ? `Tillægsprocent ${tp.procent} %` : "Ingen ældrecheck"}
          statusTone={ae.udenBeloeb === null ? "good" : "warn"}
          explanation={aeldrecheckTekst}
          breakdown={[
            { label: "Personlig tillægsprocent", value: `${tp.procent} %` },
            { label: "Fuld ældrecheck ved 100 %", value: `${kr(s.aeldrecheck.maksBeloeb)} kr.` },
            {
              label: "Helbredstillæg dækker af egen betaling",
              value: ae.helbredstillaegDaekning > 0 ? `op til ${pct(ae.helbredstillaegDaekning)}` : "0 %",
            },
            { label: "Folkepension pr. måned", value: `${kr(fp.iAlt)} kr.` },
          ]}
          actions={handlinger}
        >
          <TillaegsprocentForklaring r={r} />
        </ResultCard>
      ) : (
        <ResultCard
          label={`Din folkepension ${r.aar} pr. måned`}
          value={kr(fp.iAlt)}
          unit="kr. før skat"
          summary={`Folkepension ${kr(fp.iAlt)} kr. pr. måned`}
          explanation={`${pensionstillaegTekst} ${aeldrecheckTekst}`}
          breakdown={[
            ...folkepensionRaekker,
            ...aeldreRaekker,
            { label: `I alt for ${r.aar} med ældrecheck`, value: `${kr(r.aarligIAlt)} kr.`, total: true },
          ]}
          actions={handlinger}
        >
          <TillaegsprocentForklaring r={r} />
        </ResultCard>
      )}
    </div>
  );
}

/** One line on how the numbers came about, so the user can check them. */
function TillaegsprocentForklaring({ r }: { r: ReturnType<typeof beregnSamletFolkepension> }) {
  const fp = r.folkepension;
  const tp = r.aeldrecheck.tillaegsprocent;
  return (
    <div className="mt-4 space-y-2 text-[0.9375rem] text-ink-3">
      <p>
        Pensionstillægget: {kr(fp.indkomstGrundlag)} kr. tæller med
        {fp.samleverUdeladt > 0 ? ` (${kr(fp.samleverUdeladt)} kr. af samleverens indkomst er holdt ude)` : ""}. Det
        sættes ned med {pct(fp.graense.pct)} af indkomsten over {kr(fp.graense.nedsaetningOver)} kr. og forsvinder over{" "}
        {kr(fp.graense.bortfaldOver)} kr.
      </p>
      <p>
        Tillægsprocenten: {kr(tp.indkomstGrundlag)} kr. tæller med. Den falder ét procentpoint pr.{" "}
        {kr(tp.kronerPrProcentpoint)} kr. over {kr(tp.fradrag)} kr. og er 0 fra {kr(tp.nulVed)} kr.
      </p>
    </div>
  );
}
