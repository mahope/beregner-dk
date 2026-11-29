"use client";

import { useState } from "react";
import { Checkbox, RadioGroup, Segmented, Select, Slider } from "@/components/ui/controls";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { CopyResultButton, ResetButton } from "@/components/ui";
import { formatDanishNumber } from "@/lib/parse-number";

/** Interactive part of /design-system: real components with real state. */
export function DesignSystemShowcase() {
  const [laengde, setLaengde] = useState<number | null>(4.5);
  const [bredde, setBredde] = useState<number | null>(8);
  const [enhed, setEnhed] = useState<"m" | "cm">("m");
  const [form, setForm] = useState<"rektangel" | "cirkel">("rektangel");
  const [type, setType] = useState("gulv");
  const [spild, setSpild] = useState(10);
  const [medSpild, setMedSpild] = useState(true);

  const areal = laengde !== null && bredde !== null ? laengde * bredde * (enhed === "cm" ? 0.0001 : 1) : null;
  const total = areal === null ? null : areal * (medSpild ? 1 + spild / 100 : 1);

  return (
    <>
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold text-ink">Inputs</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberInput label="Længde" value={laengde} onValueChange={setLaengde} unit={enhed} helpText="Skriv 4,5 eller 4.5. Begge giver 4,5." />
          <NumberInput label="Bredde" value={bredde} onValueChange={setBredde} unit={enhed} min={0} max={1000} />
          <Segmented label="Enhed" value={enhed} onChange={setEnhed} options={[{ value: "m", label: "Meter" }, { value: "cm", label: "Centimeter" }]} />
          <Select
            label="Type"
            value={type}
            onChange={setType}
            options={[
              { value: "gulv", label: "Gulv" },
              { value: "vaeg", label: "Væg" },
              { value: "tag", label: "Tag" },
            ]}
          />
          <Slider label="Spild" value={spild} onChange={setSpild} min={0} max={25} valueText={`${spild} %`} />
          <Checkbox label="Læg spild til" checked={medSpild} onChange={setMedSpild} description="Typisk 5-15 % ved fliser og gulv." />
        </div>
        <RadioGroup
          className="mt-5"
          label="Form"
          value={form}
          onChange={setForm}
          columns={2}
          options={[
            { value: "rektangel", label: "Rektangel", description: "Længde gange bredde" },
            { value: "cirkel", label: "Cirkel", description: "Kun som eksempel på valgkort" },
          ]}
        />
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold text-ink">Resultat</h2>
        <ResultCard
          label="Areal med spild"
          value={total === null ? null : formatDanishNumber(Math.round(total * 100) / 100)}
          unit="m²"
          explanation={areal === null ? undefined : `${formatDanishNumber(Math.round(areal * 100) / 100)} m² plus ${medSpild ? spild : 0} % spild.`}
          breakdown={
            areal === null
              ? undefined
              : [
                  { label: "Areal", value: `${formatDanishNumber(Math.round(areal * 100) / 100)} m²` },
                  { label: "Spild", value: `${medSpild ? spild : 0} %` },
                  { label: "I alt", value: `${formatDanishNumber(Math.round((total ?? 0) * 100) / 100)} m²`, total: true },
                ]
          }
          actions={
            <>
              <CopyResultButton text={`${total} m²`} />
              <ResetButton
                onReset={() => {
                  setLaengde(4.5);
                  setBredde(8);
                }}
                className="ml-auto"
              />
            </>
          }
        />
      </section>
    </>
  );
}
