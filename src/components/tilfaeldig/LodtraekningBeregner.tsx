"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/controls";
import { CopyResultButton } from "@/components/ui/CopyResultButton";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { trackCalculation } from "@/lib/analytics";
import { drawNumbers, drawWinners, parseNames, TILFAELDIG_FAKTA } from "@/lib/tilfaeldig";
import { NamesField, PrimaryButton, useRandomSource } from "./shared";

const fmt = (n: number) => n.toLocaleString("da-DK");

/** Validation for the number draw, shared by the button and the message. */
export function numberDrawError(min: number | null, max: number | null, count: number | null, unique: boolean): string | null {
  if (min === null || max === null) return "Skriv både fra og til.";
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max)) return "Brug hele tal.";
  if (min > max) return "Fra skal være mindre end eller lig med til.";
  if (count === null || !Number.isInteger(count) || count < 1 || count > TILFAELDIG_FAKTA.maksTal) {
    return `Vælg mellem 1 og ${TILFAELDIG_FAKTA.maksTal} tal.`;
  }
  if (!Number.isSafeInteger(max - min + 1)) return "Intervallet er for stort.";
  if (unique && count > max - min + 1) return `Der er kun ${fmt(max - min + 1)} forskellige tal i intervallet.`;
  return null;
}

function NameDraw() {
  const getSource = useRandomSource();
  const [text, setText] = useState("");
  const [count, setCount] = useState<number | null>(1);
  const [winners, setWinners] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const names = parseNames(text);

  function draw() {
    if (names.length === 0) return setError("Skriv mindst ét navn.");
    if (count === null || count < 1) return setError("Vælg mindst én vinder.");
    if (count > names.length) return setError(`Der er kun ${fmt(names.length)} navne på listen.`);
    setError(null);
    setWinners(drawWinners(names, count, getSource()));
    trackCalculation("lodtraekning");
  }

  return (
    <div data-calculator="" className="space-y-4">
      <NamesField
        label="Deltagere (én pr. linje)"
        value={text}
        onChange={(value) => {
          setText(value);
          setWinners(null);
        }}
        helpText={`${fmt(names.length)} ${names.length === 1 ? "navn" : "navne"}. Du kan også indsætte en liste adskilt med kommaer. Navnene bliver i din browser.`}
      />
      <div className="grid gap-4 sm:grid-cols-[minmax(0,12rem)_auto] sm:items-end">
        <NumberInput
          label="Antal vindere"
          value={count}
          onValueChange={(value) => {
            setCount(value);
            setWinners(null);
          }}
          decimal={false}
          min={1}
          max={Math.max(1, names.length)}
        />
        <PrimaryButton onClick={draw}>{count !== null && count > 1 ? "Træk vindere" : "Træk en vinder"}</PrimaryButton>
      </div>
      {error && (
        <p role="alert" className="text-[0.9375rem] text-bad">
          {error}
        </p>
      )}
      <ResultCard
        label={winners && winners.length > 1 ? "Vinderne" : "Vinderen"}
        value={winners === null ? null : winners.length === 1 || winners.join(", ").length <= 24 ? winners.join(", ") : `${winners.length} vindere`}
        emptyText="Skriv navnene og tryk på Træk."
        explanation={winners && `Trukket blandt ${fmt(names.length)} deltagere. Alle havde samme chance.`}
        actions={winners && <CopyResultButton text={winners.map((w, i) => `${i + 1}. ${w}`).join("\n")} />}
      >
        {winners && winners.length > 1 && (
          <ol className="mt-4 list-decimal space-y-1 pl-6 text-lg text-ink">
            {winners.map((winner, index) => (
              <li key={index}>{winner}</li>
            ))}
          </ol>
        )}
      </ResultCard>
    </div>
  );
}

function NumberDraw() {
  const getSource = useRandomSource();
  const [min, setMin] = useState<number | null>(1);
  const [max, setMax] = useState<number | null>(100);
  const [count, setCount] = useState<number | null>(1);
  const [unique, setUnique] = useState(true);
  const [numbers, setNumbers] = useState<number[] | null>(null);
  const [touched, setTouched] = useState(false);
  const error = numberDrawError(min, max, count, unique);

  function draw() {
    setTouched(true);
    if (error || min === null || max === null || count === null) return;
    setNumbers(drawNumbers(min, max, count, unique, getSource()));
    trackCalculation("tilfaeldigt-tal");
  }

  const reset = () => setNumbers(null);

  return (
    <div data-calculator="" className="space-y-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <NumberInput label="Fra" value={min} onValueChange={(v) => { setMin(v); reset(); }} decimal={false} allowNegative />
        <NumberInput label="Til" value={max} onValueChange={(v) => { setMax(v); reset(); }} decimal={false} allowNegative />
        <NumberInput
          label="Antal tal"
          value={count}
          onValueChange={(v) => { setCount(v); reset(); }}
          decimal={false}
          min={1}
          max={TILFAELDIG_FAKTA.maksTal}
          className="col-span-2 sm:col-span-1"
        />
      </div>
      {count !== null && count > 1 && (
        <Checkbox label="Uden gentagelser" description="Hvert tal kan kun komme én gang, som ved lotto." checked={unique} onChange={(v) => { setUnique(v); reset(); }} />
      )}
      <PrimaryButton onClick={draw}>{count !== null && count > 1 ? "Træk tal" : "Træk et tal"}</PrimaryButton>
      {touched && error && (
        <p role="alert" className="text-[0.9375rem] text-bad">
          {error}
        </p>
      )}
      <ResultCard
        label={numbers && numbers.length > 1 ? "Dine tilfældige tal" : "Dit tilfældige tal"}
        value={numbers === null ? null : numbers.length === 1 ? fmt(numbers[0]) : `${numbers.length} tal`}
        summary={numbers ? numbers.slice(0, 6).map(fmt).join(", ") + (numbers.length > 6 ? " …" : "") : undefined}
        emptyText="Vælg et interval og tryk på Træk."
        explanation={
          numbers &&
          min !== null &&
          max !== null &&
          `Mellem ${fmt(min)} og ${fmt(max)}, begge med.${numbers.length > 1 ? (unique ? " Ingen gentagelser." : " Tal kan gentage sig.") : ""}`
        }
        actions={numbers && <CopyResultButton text={numbers.map(fmt).join(", ")} />}
      >
        {numbers && numbers.length > 1 && (
          <p data-drawn-numbers="" className="mt-4 text-2xl font-semibold leading-relaxed text-ink tabular-nums wrap-anywhere">
            {numbers.map(fmt).join(", ")}
          </p>
        )}
      </ResultCard>
    </div>
  );
}

export default function LodtraekningBeregner() {
  return (
    <div className="space-y-10">
      <section aria-labelledby="lodtraekning-navne" className="space-y-3">
        <h2 id="lodtraekning-navne" className="text-xl font-semibold text-ink">
          Træk lod mellem navne
        </h2>
        <NameDraw />
      </section>
      <section aria-labelledby="tilfaeldigt-tal" className="space-y-3" id="tal">
        <h2 id="tilfaeldigt-tal" className="text-xl font-semibold text-ink">
          Tilfældigt tal i et interval
        </h2>
        <NumberDraw />
      </section>
    </div>
  );
}
