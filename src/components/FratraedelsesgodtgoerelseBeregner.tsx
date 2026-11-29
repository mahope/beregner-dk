"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AarVaelger, CopyResultButton, ResetButton } from "@/components/ui";
import { Segmented } from "@/components/ui/controls";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { beregnFratraedelse } from "@/lib/fratraedelse";
import type { OpsigendePart } from "@/lib/opsigelse";
import { satserFor } from "@/lib/satser";

const kr = (n: number) => `${Math.round(n).toLocaleString("da-DK")} kr.`;

const STANDARD = { loen: 40_000, aar: 12, aarsloen: 480_000 } as const;

export default function FratraedelsesgodtgoerelseBeregner({
  standardAar,
  valgbareAar,
}: {
  standardAar: number;
  valgbareAar: readonly number[];
}) {
  const [aar, setAar] = useState(standardAar);
  const [part, setPart] = useState<OpsigendePart>("arbejdsgiver");
  const [loen, setLoen] = useState<number | null>(STANDARD.loen);
  const [ansaettelse, setAnsaettelse] = useState<number | null>(STANDARD.aar);
  const [aarsloen, setAarsloen] = useState<number | null>(STANDARD.aarsloen);
  const satser = satserFor(aar);
  const bundgraense = satser.fratraedelse.skattefriBundgraense;

  const r = useMemo(
    () =>
      loen === null || ansaettelse === null
        ? null
        : beregnFratraedelse({ maanedsloen: loen, ansaettelsesAar: ansaettelse, part, aarsloen: aarsloen ?? 0, aar }),
    [loen, ansaettelse, part, aarsloen, aar]
  );

  const nulstil = () => {
    setAar(standardAar);
    setPart("arbejdsgiver");
    setLoen(STANDARD.loen);
    setAnsaettelse(STANDARD.aar);
    setAarsloen(STANDARD.aarsloen);
  };

  const status =
    r && r.godtgoerelse === 0
      ? part === "medarbejder"
        ? "Ingen godtgørelse, når du selv siger op"
        : `Ingen godtgørelse endnu: ${r.aarTilNaesteTrin} år til 12 år`
      : undefined;

  return (
    <div className="space-y-5">
      <AarVaelger aar={aar} valg={valgbareAar} onChange={setAar} label="Skat for" />
      <Segmented
        label="Hvem opsiger?"
        value={part}
        onChange={setPart}
        options={[
          { value: "arbejdsgiver", label: "Arbejdsgiveren" },
          { value: "medarbejder", label: "Jeg selv" },
        ]}
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <NumberInput
          label="Månedsløn"
          value={loen}
          onValueChange={setLoen}
          unit="kr."
          min={0}
          helpText="Inkl. faste tillæg og pensionsbidrag."
        />
        <NumberInput
          label="Hele års ansættelse ved fratræden"
          value={ansaettelse}
          onValueChange={setAnsaettelse}
          decimal={false}
          unit="år"
          min={0}
          max={60}
          helpText="Uafbrudt i samme virksomhed."
        />
      </div>
      <NumberInput
        label="Din øvrige løn i udbetalingsåret"
        value={aarsloen}
        onValueChange={setAarsloen}
        unit="kr."
        min={0}
        helpText="Før AM-bidrag. Bruges kun til at skønne skatten af godtgørelsen."
      />

      <ResultCard
        label="Fratrædelsesgodtgørelse før skat"
        value={r ? Math.round(r.godtgoerelse).toLocaleString("da-DK") : null}
        unit="kr."
        status={status}
        statusTone="warn"
        explanation={
          r && r.maaneder > 0
            ? `${r.maaneder} ${r.maaneder === 1 ? "måneds" : "måneders"} løn efter funktionærlovens § 2 a. Ca. ${kr(r.udbetalt)} efter skat.`
            : undefined
        }
        breakdown={
          r && r.godtgoerelse > 0
            ? [
                { label: `Skattefri del (op til ${kr(bundgraense)})`, value: kr(r.skattefri) },
                { label: "Skattepligtig del", value: kr(r.skattepligtig) },
                { label: `AM-bidrag (${Math.round(satser.skat.amBidrag * 100)} %)`, value: `-${kr(r.amBidrag)}` },
                { label: "Skønnet skat", value: `-${kr(r.skat)}` },
                { label: "Udbetalt efter skat (skøn)", value: kr(r.udbetalt), total: true },
              ]
            : undefined
        }
        actions={
          <>
            {r && r.godtgoerelse > 0 && (
              <CopyResultButton text={`Fratrædelsesgodtgørelse ${kr(r.godtgoerelse)}, ca. ${kr(r.udbetalt)} efter skat`} />
            )}
            <ResetButton onReset={nulstil} className="ml-auto" />
          </>
        }
      >
        <p className="mt-4 text-[0.9375rem] text-ink-3">
          Skatten er et skøn med gennemsnitlig kommuneskat og uden kirkeskat. Er du i tvivl om din anciennitet, så{" "}
          <Link href="/opsigelsesvarsel" className="font-medium text-accent underline underline-offset-2">
            regn din fratrædelsesdag ud
          </Link>
          .
        </p>
      </ResultCard>
    </div>
  );
}
