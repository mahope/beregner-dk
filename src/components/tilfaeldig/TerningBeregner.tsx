"use client";

import { useRef, useState } from "react";
import { Select } from "@/components/ui/controls";
import { ResultCard } from "@/components/ui/ResultCard";
import { trackCalculation } from "@/lib/analytics";
import { rollDice, TILFAELDIG_FAKTA } from "@/lib/tilfaeldig";
import { PrimaryButton, prefersReducedMotion, SecondaryButton, useRandomSource } from "./shared";

const ROLL_MS = 600;

/** Pip positions on a 3x3 grid (0-8, row by row) for each face. */
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export function DieFace({ value, label }: { value: number; label: string }) {
  return (
    <svg viewBox="0 0 60 60" role="img" aria-label={label} className="size-16 sm:size-20">
      <rect x="2" y="2" width="56" height="56" rx="10" className="fill-surface stroke-line-strong" strokeWidth="2" />
      {(PIPS[value] ?? []).map((cell) => (
        <circle key={cell} cx={15 + (cell % 3) * 15} cy={15 + Math.floor(cell / 3) * 15} r="5.5" className="fill-ink" />
      ))}
    </svg>
  );
}

const COUNT_OPTIONS = Array.from({ length: TILFAELDIG_FAKTA.maksTerninger }, (_, i) => ({
  value: String(i + 1),
  label: i === 0 ? "1 terning" : `${i + 1} terninger`,
}));

export default function TerningBeregner() {
  const getSource = useRandomSource();
  const diceRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState("2");
  const [dice, setDice] = useState<number[] | null>(null);
  const [history, setHistory] = useState<number[][]>([]);
  const [rolling, setRolling] = useState(false);

  function roll() {
    if (rolling) return;
    const result = rollDice(Number(count), getSource());
    const show = () => {
      setDice(result);
      setHistory((list) => [result, ...list].slice(0, 10));
      setRolling(false);
    };
    if (history.length === 0) trackCalculation("terning");
    const el = diceRef.current;
    if (prefersReducedMotion() || !el || typeof el.animate !== "function") {
      show();
      return;
    }
    setRolling(true);
    const animation = el.animate(
      [
        { transform: "rotate(0deg) translateY(0)" },
        { transform: "rotate(-12deg) translateY(-6px)" },
        { transform: "rotate(10deg) translateY(2px)" },
        { transform: "rotate(0deg) translateY(0)" },
      ],
      { duration: ROLL_MS, easing: "ease-out" }
    );
    animation.onfinish = show;
    animation.oncancel = show;
  }

  const sum = dice?.reduce((a, b) => a + b, 0) ?? null;
  const shown = dice ?? Array.from({ length: Number(count) }, () => 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,14rem)_auto] sm:items-end">
        <Select
          label="Antal terninger"
          value={count}
          onChange={(value) => {
            setCount(value);
            setDice(null);
          }}
          options={COUNT_OPTIONS}
        />
        <PrimaryButton onClick={roll} disabled={rolling}>
          {rolling ? "Terningerne ruller …" : count === "1" ? "Slå med terningen" : "Slå med terningerne"}
        </PrimaryButton>
      </div>

      <div ref={diceRef} className="flex min-h-24 flex-wrap items-center justify-center gap-3 rounded-lg border border-line bg-surface p-4">
        {shown.map((value, index) =>
          value === 0 ? (
            <span
              key={index}
              aria-hidden="true"
              className="flex size-16 items-center justify-center rounded-[10px] border-2 border-dashed border-line-strong text-2xl text-ink-3 sm:size-20"
            >
              ?
            </span>
          ) : (
            <DieFace key={index} value={value} label={`Terning ${index + 1} viser ${value}`} />
          )
        )}
      </div>

      <ResultCard
        label={count === "1" ? "Terningen viser" : "Summen af terningerne"}
        value={rolling || sum === null ? null : String(sum)}
        emptyText={rolling ? "Terningerne ruller …" : "Tryk på knappen for at slå."}
        explanation={dice && dice.length > 1 ? `${dice.join(" + ")} = ${sum}` : undefined}
        actions={
          history.length > 0 && (
            <SecondaryButton
              onClick={() => {
                setHistory([]);
                setDice(null);
              }}
              disabled={rolling}
            >
              Nulstil
            </SecondaryButton>
          )
        }
      >
        {history.length > 1 && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-ink-2">Seneste slag</h3>
            <ol className="mt-1 space-y-0.5 text-sm text-ink-3 tabular-nums">
              {history.map((h, i) => (
                <li key={i}>
                  {h.join(" + ")}
                  {h.length > 1 && ` = ${h.reduce((a, b) => a + b, 0)}`}
                </li>
              ))}
            </ol>
          </div>
        )}
      </ResultCard>
    </div>
  );
}
