"use client";

import { useRef, useState } from "react";
import { ResultCard } from "@/components/ui/ResultCard";
import { trackCalculation } from "@/lib/analytics";
import { type CoinSide, flipCoin } from "@/lib/tilfaeldig";
import { PrimaryButton, prefersReducedMotion, SecondaryButton, useRandomSource } from "./shared";

const NAMES: Record<CoinSide, string> = { plat: "Plat", krone: "Krone" };
const FLIP_MS = 900;

export function streakOf(history: readonly CoinSide[]): number {
  if (history.length === 0) return 0;
  let n = 1;
  while (n < history.length && history[n] === history[0]) n++;
  return n;
}

export default function PlatEllerKroneBeregner() {
  const getSource = useRandomSource();
  const coinRef = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState<CoinSide[]>([]);
  const [flipping, setFlipping] = useState(false);

  const current = history[0] ?? null;
  const plat = history.filter((s) => s === "plat").length;
  const krone = history.length - plat;
  const streak = streakOf(history);

  function flip() {
    if (flipping) return;
    const side = flipCoin(getSource());
    const show = () => {
      setHistory((list) => [side, ...list].slice(0, 1000));
      setFlipping(false);
    };
    if (history.length === 0) trackCalculation("plat-eller-krone");
    const coin = coinRef.current;
    if (prefersReducedMotion() || !coin || typeof coin.animate !== "function") {
      show();
      return;
    }
    setFlipping(true);
    const animation = coin.animate(
      [{ transform: "rotateY(0deg) scale(1)" }, { transform: "rotateY(900deg) scale(1.15)" }, { transform: "rotateY(1800deg) scale(1)" }],
      { duration: FLIP_MS, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" }
    );
    animation.onfinish = show;
    animation.oncancel = show;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center gap-5 rounded-lg border border-line bg-surface p-6 sm:flex-row sm:justify-center">
        <div
          ref={coinRef}
          aria-hidden="true"
          className={`flex size-32 shrink-0 select-none flex-col items-center justify-center rounded-full border-4 text-center font-bold ${
            current === "krone" ? "border-accent bg-accent text-on-accent" : "border-accent bg-accent-soft text-accent-ink"
          }`}
        >
          <span className="text-4xl leading-none">{current === null ? "?" : current === "plat" ? "P" : "K"}</span>
          <span className="mt-1 text-sm font-medium">{current === null ? "Klar" : NAMES[current]}</span>
        </div>
        <div className="flex flex-col items-center gap-3 sm:items-start">
          <PrimaryButton onClick={flip} disabled={flipping} className="w-full sm:w-auto">
            {flipping ? "Mønten snurrer …" : "Kast mønten"}
          </PrimaryButton>
          <p className="text-sm text-ink-3">Mellemrum eller Enter kaster igen, når knappen har fokus.</p>
        </div>
      </div>

      <ResultCard
        label="Mønten viser"
        value={flipping || current === null ? null : NAMES[current]}
        emptyText={flipping ? "Mønten snurrer …" : "Tryk på Kast mønten."}
        explanation={
          current &&
          `Kast nr. ${history.length.toLocaleString("da-DK")}. ${
            streak > 1 ? `${NAMES[current]} ${streak} gange i træk.` : "Hvert kast er 50/50, uanset hvad der kom før."
          }`
        }
        breakdown={[
          { label: "Plat", value: `${plat.toLocaleString("da-DK")} ${plat === 1 ? "gang" : "gange"}` },
          { label: "Krone", value: `${krone.toLocaleString("da-DK")} ${krone === 1 ? "gang" : "gange"}` },
          { label: "Kast i alt", value: history.length.toLocaleString("da-DK"), total: true },
        ]}
        actions={
          history.length > 0 && (
            <SecondaryButton onClick={() => setHistory([])} disabled={flipping}>
              Nulstil tælleren
            </SecondaryButton>
          )
        }
      >
        {history.length > 1 && (
          <p className="mt-4 text-sm text-ink-3">
            Seneste kast: {history.slice(0, 20).map((s) => (s === "plat" ? "P" : "K")).join(" ")}
          </p>
        )}
      </ResultCard>
    </div>
  );
}
