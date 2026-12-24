"use client";

import { useMemo, useState } from "react";
import { AarVaelger, CopyResultButton, ResetButton } from "@/components/ui";
import { Segmented } from "@/components/ui/controls";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { beregnFoertidspension, type Civilstand } from "@/lib/foertidspension";
import { satserFor } from "@/lib/satser";

const kr = (n: number) => `${Math.round(n).toLocaleString("da-DK")} kr.`;

const STANDARD = { egen: 60_000, partner: 0 } as const;

export default function FoertidspensionBeregner({
  standardAar,
  valgbareAar,
}: {
  standardAar: number;
  valgbareAar: readonly number[];
}) {
  const [aar, setAar] = useState(standardAar);
  const [civilstand, setCivilstand] = useState<Civilstand>("enlig");
  const [partnerPensionist, setPartnerPensionist] = useState<"ja" | "nej">("nej");
  const [egen, setEgen] = useState<number | null>(STANDARD.egen);
  const [partner, setPartner] = useState<number | null>(STANDARD.partner);
  const satser = satserFor(aar).foertidspension;
  const samlevende = civilstand === "samlevende";

  const r = useMemo(
    () =>
      egen === null
        ? null
        : beregnFoertidspension({
            civilstand,
            partnerPensionist: partnerPensionist === "ja",
            egenIndkomst: egen,
            partnerIndkomst: samlevende ? (partner ?? 0) : 0,
            satser,
          }),
    [civilstand, partnerPensionist, egen, partner, samlevende, satser]
  );

  const nulstil = () => {
    setAar(standardAar);
    setCivilstand("enlig");
    setPartnerPensionist("nej");
    setEgen(STANDARD.egen);
    setPartner(STANDARD.partner);
  };

  const pct = r ? `${Math.round(r.nedsaettelsePct * 100)} %` : "";

  return (
    <div className="space-y-5">
      <AarVaelger aar={aar} valg={valgbareAar} onChange={setAar} />
      <Segmented
        label="Bor du alene?"
        value={civilstand}
        onChange={setCivilstand}
        options={[
          { value: "enlig", label: "Enlig" },
          { value: "samlevende", label: "Gift eller samlevende" },
        ]}
      />
      {samlevende && (
        <Segmented
          label="Er din partner selv pensionist?"
          value={partnerPensionist}
          onChange={setPartnerPensionist}
          options={[
            { value: "nej", label: "Nej" },
            { value: "ja", label: "Ja" },
          ]}
        />
      )}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <NumberInput
          label="Din egen indkomst om året"
          value={egen}
          onValueChange={setEgen}
          unit="kr."
          min={0}
          helpText="Løn, privat pension og positiv kapitalindkomst før skat."
        />
        {samlevende && (
          <NumberInput
            label="Partnerens indkomst om året, ikke løn"
            value={partner}
            onValueChange={setPartner}
            unit="kr."
            min={0}
            helpText="Fx privat pension, kapitalindkomst og ydelser. Partnerens løn tæller ikke."
          />
        )}
      </div>

      <ResultCard
        label="Førtidspension om måneden før skat"
        value={r ? r.pensionMaaned.toLocaleString("da-DK") : null}
        unit="kr."
        status={r && r.pensionAar === 0 ? "Bortfaldet på grund af indkomst" : undefined}
        statusTone="warn"
        explanation={
          r
            ? r.pensionAar === r.fuldPension
              ? `Fuld førtidspension i ${aar}: din indkomst er under fradraget på ${kr(r.fradrag)}`
              : `Pensionen nedsættes med ${pct} af indkomsten over ${kr(r.fradrag)} Den er helt væk ved en egen indkomst på ${kr(r.bortfaldVedEgenIndkomst)}`
            : undefined
        }
        breakdown={
          r
            ? [
                { label: `Fuld førtidspension ${aar}, pr. år`, value: kr(r.fuldPension) },
                ...(samlevende ? [{ label: "Partnerens indkomst, der tæller", value: kr(r.partnerMedregnet) }] : []),
                { label: "Samlet indkomst (rundet ned til 100 kr.)", value: kr(r.samletIndkomst) },
                { label: "Fradrag", value: `-${kr(r.fradrag)}` },
                { label: `Nedsættelse (${pct})`, value: r.nedsaettelse > 0 ? `-${kr(r.nedsaettelse)}` : kr(0) },
                { label: "Førtidspension pr. år", value: kr(r.pensionAar), total: true },
              ]
            : undefined
        }
        actions={
          <>
            {r && <CopyResultButton text={`Førtidspension ${aar}: ${kr(r.pensionMaaned)} om måneden før skat`} />}
            <ResetButton onReset={nulstil} className="ml-auto" />
          </>
        }
      >
        <p className="mt-4 text-[0.9375rem] text-ink-3">
          Gælder førtidspension tilkendt fra 2003. Udbetaling Danmark regner ud fra din forskudsopgørelse og efterregulerer,
          når årsopgørelsen kommer.
        </p>
      </ResultCard>
    </div>
  );
}
