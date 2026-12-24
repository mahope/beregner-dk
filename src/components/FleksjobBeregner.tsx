"use client";

import { useMemo, useState } from "react";
import { AarVaelger, CopyResultButton, ForeloebigSats, ResetButton } from "@/components/ui";
import { Segmented } from "@/components/ui/controls";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { beregnFleksjob, maanedsloenFraTimer } from "@/lib/fleksjob";
import { satserFor } from "@/lib/satser";

const kr = (n: number) => `${Math.round(n).toLocaleString("da-DK")} kr.`;

const FLEKS_FELTER = ["fleksjob.loenindtaegtsGraense"] as const;

type Mode = "timer" | "maaned";

const STANDARD = { timeloen: 200, timer: 15, maanedsloen: 13_000, pension: 12 } as const;

export default function FleksjobBeregner({
  standardAar,
  valgbareAar,
}: {
  standardAar: number;
  valgbareAar: readonly number[];
}) {
  const [aar, setAar] = useState(standardAar);
  const [mode, setMode] = useState<Mode>("timer");
  const [timeloen, setTimeloen] = useState<number | null>(STANDARD.timeloen);
  const [timer, setTimer] = useState<number | null>(STANDARD.timer);
  const [maanedsloen, setMaanedsloen] = useState<number | null>(STANDARD.maanedsloen);
  const [pension, setPension] = useState<number | null>(STANDARD.pension);
  const [fuldtid, setFuldtid] = useState<number | null>(null);
  const satser = satserFor(aar).fleksjob;

  const loen =
    mode === "timer"
      ? timeloen !== null && timer !== null
        ? maanedsloenFraTimer(timeloen, timer)
        : null
      : maanedsloen;

  const r = useMemo(
    () => (loen === null ? null : beregnFleksjob({ loen, pensionPct: pension ?? 0, fuldtidsloen: fuldtid, satser })),
    [loen, pension, fuldtid, satser]
  );

  const nulstil = () => {
    setAar(standardAar);
    setMode("timer");
    setTimeloen(STANDARD.timeloen);
    setTimer(STANDARD.timer);
    setMaanedsloen(STANDARD.maanedsloen);
    setPension(STANDARD.pension);
    setFuldtid(null);
  };

  return (
    <div className="space-y-5">
      <AarVaelger aar={aar} valg={valgbareAar} onChange={setAar} />
      <ForeloebigSats aar={aar} felter={FLEKS_FELTER} />
      <Segmented
        label="Din løn fra arbejdsgiveren"
        value={mode}
        onChange={setMode}
        options={[
          { value: "timer", label: "Timeløn og timer" },
          { value: "maaned", label: "Månedsløn" },
        ]}
      />
      {mode === "timer" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <NumberInput label="Timeløn" value={timeloen} onValueChange={setTimeloen} unit="kr." min={0} />
          <NumberInput
            label="Timer om ugen"
            value={timer}
            onValueChange={setTimer}
            unit="timer"
            min={0}
            max={37}
            helpText="De timer, du faktisk arbejder."
          />
        </div>
      ) : (
        <NumberInput
          label="Månedsløn uden pension"
          value={maanedsloen}
          onValueChange={setMaanedsloen}
          unit="kr."
          min={0}
          helpText="Løn for de timer, du arbejder, før skat."
        />
      )}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <NumberInput
          label="Pensionsbidrag i alt"
          value={pension}
          onValueChange={setPension}
          unit="%"
          min={0}
          max={30}
          helpText="Din og arbejdsgiverens andel tilsammen."
        />
        <NumberInput
          label="Fuldtidsløn i stillingen (valgfri)"
          value={fuldtid}
          onValueChange={setFuldtid}
          unit="kr."
          min={0}
          helpText="Løn og tilskud kan højst nå denne løn inkl. pension."
        />
      </div>

      <ResultCard
        label="Samlet månedsindkomst før skat"
        value={r ? Math.round(r.samletIndkomst).toLocaleString("da-DK") : null}
        unit="kr."
        explanation={
          r
            ? `Løn fra arbejdsgiveren plus ${kr(r.tilskudEfterAtp)} i fleksløntilskud fra kommunen. Pensionen på ${kr(r.pension)} kommer oveni.`
            : undefined
        }
        breakdown={
          r
            ? [
                { label: "Løn fra arbejdsgiveren", value: kr(r.loenInklPension - r.pension) },
                { label: "Højeste fleksløntilskud", value: kr(r.maksTilskud) },
                {
                  label: `${Math.round(satser.nedsaettelseLav * 100)} % af lønnen inkl. pension op til ${kr(satser.loenindtaegtsGraense)}`,
                  value: `-${kr(r.fradragLav)}`,
                },
                ...(r.fradragHoej > 0 ? [{ label: `${Math.round(satser.nedsaettelseHoej * 100)} % af lønnen over grænsen`, value: `-${kr(r.fradragHoej)}` }] : []),
                ...(r.loftNedsaettelse > 0
                  ? [{ label: "Nedsat til fuldtidslønnen", value: `-${kr(r.loftNedsaettelse)}` }]
                  : []),
                { label: "ATP-bidrag af tilskuddet", value: `-${kr(r.atp)}` },
                { label: "Fleksløntilskud udbetalt", value: kr(r.tilskudEfterAtp) },
                { label: "Samlet før skat", value: kr(r.samletIndkomst), total: true },
              ]
            : undefined
        }
        actions={
          <>
            {r && <CopyResultButton text={`Fleksjob: ${kr(r.samletIndkomst)} om måneden før skat`} />}
            <ResetButton onReset={nulstil} className="ml-auto" />
          </>
        }
      >
        <p className="mt-4 text-[0.9375rem] text-ink-3">
          Kommunen regner tilskuddet ud fra lønnen måneden før. Andre indtægter som løn under sygdom og feriegodtgørelse
          nedsætter også tilskuddet.
        </p>
      </ResultCard>
    </div>
  );
}
