"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ResultCard } from "@/components/ui/ResultCard";
import { trackCalculation } from "@/lib/analytics";
import { takeLykkehjulFragment } from "@/lib/lykkehjul-fragment-privacy";
import {
  decodeNamesFragment,
  encodeNamesFragment,
  parseNames,
  randomInt,
  rotationForWinner,
  TILFAELDIG_FAKTA,
} from "@/lib/tilfaeldig";
import { NamesField, PrimaryButton, prefersReducedMotion, SecondaryButton, useRandomSource } from "./shared";

/** A neutral start list: no personal data in the HTML or a shared link. */
export const DEFAULT_WHEEL = ["Pizza", "Burger", "Sushi", "Tacos", "Pasta", "Salat"];
const SPIN_MS = 4500;
const TURNS = 6;
/** Wheel radius 100 plus room for the pointer, centred on 0,0 so it rotates in place. */
const VIEW_BOX = [-110, -110, 220, 220].join(" ");

/** Segment colours from the theme, so both themes work without new tokens. */
const FILLS = [
  { fill: "fill-accent", text: "fill-on-accent" },
  { fill: "fill-accent-soft", text: "fill-accent-ink" },
  { fill: "fill-warn-soft", text: "fill-ink" },
  { fill: "fill-surface-2", text: "fill-ink" },
  { fill: "fill-good-soft", text: "fill-ink" },
  { fill: "fill-bad-soft", text: "fill-ink" },
];

function fillFor(index: number, count: number) {
  // Avoid two neighbours with the same colour where the circle closes.
  const i = index === count - 1 && count % FILLS.length === 1 ? 2 : index % FILLS.length;
  return FILLS[i];
}

function segmentPath(index: number, count: number, r: number): string {
  if (count === 1) return `M 0 ${-r} A ${r} ${r} 0 1 1 0 ${r} A ${r} ${r} 0 1 1 0 ${-r} Z`;
  const a0 = (index / count) * 2 * Math.PI;
  const a1 = ((index + 1) / count) * 2 * Math.PI;
  const x0 = r * Math.sin(a0);
  const y0 = -r * Math.cos(a0);
  const x1 = r * Math.sin(a1);
  const y1 = -r * Math.cos(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M 0 0 L ${x0.toFixed(3)} ${y0.toFixed(3)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(3)} ${y1.toFixed(3)} Z`;
}

function shortLabel(text: string, count: number): string {
  const max = count > 24 ? 8 : count > 12 ? 12 : 16;
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function Wheel({ names, rotation, animate }: { names: string[]; rotation: number; animate: boolean }) {
  const count = Math.max(names.length, 1);
  const r = 100;
  const fontSize = count > 24 ? 6 : count > 12 ? 8 : 10;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[22rem]">
      <svg viewBox={VIEW_BOX} aria-hidden="true" className="size-full">
        <g
          data-wheel=""
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: animate ? `transform ${SPIN_MS}ms cubic-bezier(0.15, 0.6, 0.1, 1)` : "none",
          }}
        >
          {names.length === 0 ? (
            <circle r={r} className="fill-surface-2" />
          ) : (
            names.map((name, index) => {
              const { fill, text } = fillFor(index, names.length);
              const mid = ((index + 0.5) / count) * 360;
              return (
                <g key={index}>
                  <path d={segmentPath(index, count, r)} className={`${fill} stroke-surface`} strokeWidth="1" />
                  <text
                    transform={`rotate(${mid - 90}) translate(${r - 8} 0)`}
                    textAnchor="end"
                    dominantBaseline="central"
                    fontSize={fontSize}
                    className={`${text} font-semibold`}
                  >
                    {shortLabel(name, count)}
                  </text>
                </g>
              );
            })
          )}
        </g>
        <circle r={r} className="fill-none stroke-line-strong" strokeWidth="2" />
        <circle r="10" className="fill-surface stroke-line-strong" strokeWidth="2" />
        {/* The pointer at the top. */}
        <path d="M -9 -112 L 9 -112 L 0 -94 Z" className="fill-ink" />
      </svg>
    </div>
  );
}

/** Fallback when the clipboard is blocked: the link to copy by hand. */
function ShareLinkField({ url }: { url: string }) {
  const id = useId();
  return (
    <div className="mt-3">
      <label htmlFor={id} className="block text-sm text-ink-2">
        Link til hjulet
      </label>
      <input
        id={id}
        type="text"
        readOnly
        value={url}
        onFocus={(event) => event.currentTarget.select()}
        className="mt-1 block w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
      />
    </div>
  );
}

export default function LykkehjulBeregner() {
  const getSource = useRandomSource();
  const [text, setText] = useState(DEFAULT_WHEEL.join("\n"));
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [winner, setWinner] = useState<{ name: string; index: number } | null>(null);
  const [shared, setShared] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const names = parseNames(text);

  // A shared wheel arrives in the fragment. Read it after hydration, so the
  // server HTML (the default list) and the first client render match.
  useEffect(() => {
    // The head script has already moved the fragment out of the address, so
    // analytics never saw it (see lykkehjul-fragment-privacy.ts).
    const fromLink = decodeNamesFragment(takeLykkehjulFragment());
    if (fromLink) setText(fromLink.join("\n"));
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function spin() {
    if (spinning || names.length < 2) return;
    const source = getSource();
    const index = randomInt(0, names.length - 1, source);
    const offset = randomInt(0, 1000, source) / 1000;
    const reduced = prefersReducedMotion();
    setWinner(null);
    setShared(null);
    setShareUrl(null);
    setAnimate(!reduced);
    setRotation((current) => rotationForWinner(current, index, names.length, reduced ? 1 : TURNS, offset));
    const done = () => {
      setWinner({ name: names[index], index });
      setSpinning(false);
    };
    if (reduced) {
      done();
    } else {
      setSpinning(true);
      timer.current = setTimeout(done, SPIN_MS + 50);
    }
    trackCalculation("lykkehjul");
  }

  function removeWinner() {
    if (!winner) return;
    const next = [...names];
    // The list may have been edited while the wheel was spinning.
    const index = next[winner.index] === winner.name ? winner.index : next.indexOf(winner.name);
    if (index >= 0) next.splice(index, 1);
    setText(next.join("\n"));
    setWinner(null);
  }

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}${encodeNamesFragment(names)}`;
    // The link goes to the clipboard only. It is not put in the address bar,
    // where the analytics scripts would read it with the next event.
    setShareUrl(null);
    try {
      await navigator.clipboard.writeText(url);
      setShared("Linket er kopieret. Navnene ligger kun i linket, efter #, og bliver ikke sendt til os.");
    } catch {
      setShareUrl(url);
      setShared("Linket kunne ikke kopieres automatisk. Kopiér det fra feltet.");
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:items-start">
      <div className="min-w-0 space-y-4">
        <Wheel names={names} rotation={rotation} animate={animate} />
        <div className="flex justify-center">
          <PrimaryButton onClick={spin} disabled={spinning || names.length < 2} className="min-w-48">
            {spinning ? "Hjulet drejer …" : "Drej hjulet"}
          </PrimaryButton>
        </div>
        {names.length < 2 && <p className="text-center text-[0.9375rem] text-ink-3">Skriv mindst to felter.</p>}
        <ResultCard
          label="Hjulet stoppede på"
          value={winner ? winner.name : null}
          emptyText={spinning ? "Hjulet drejer …" : "Tryk på Drej hjulet."}
          explanation={winner && `Trukket blandt ${names.length.toLocaleString("da-DK")} felter. Alle felter havde samme chance.`}
          actions={
            winner && (
              <>
                <SecondaryButton onClick={removeWinner}>Fjern {winner.name.length > 20 ? "vinderen" : winner.name} fra hjulet</SecondaryButton>
                <SecondaryButton onClick={share}>Del hjulet</SecondaryButton>
              </>
            )
          }
        >
          {shared && (
            <p role="status" className="mt-3 text-sm text-ink-2">
              {shared}
            </p>
          )}
          {shareUrl && winner && <ShareLinkField url={shareUrl} />}
        </ResultCard>
      </div>
      <div className="min-w-0 space-y-3">
        <NamesField
          label="Felter på hjulet (ét pr. linje)"
          value={text}
          rows={8}
          readOnly={spinning}
          onChange={(value) => {
            setText(value);
            setWinner(null);
          }}
          helpText={`${names.length.toLocaleString("da-DK")} felter, højst ${TILFAELDIG_FAKTA.maksNavne}. Indsæt gerne en liste.`}
        />
        <div className="flex flex-wrap gap-2">
          {/* The list is frozen while the wheel spins, so the pointer stops on the announced field. */}
          <SecondaryButton disabled={spinning} onClick={() => { setText(""); setWinner(null); }}>Tøm listen</SecondaryButton>
          <SecondaryButton disabled={spinning} onClick={() => { setText(DEFAULT_WHEEL.join("\n")); setWinner(null); }}>Eksempel</SecondaryButton>
          {!winner && names.length >= 2 && <SecondaryButton onClick={share}>Del hjulet</SecondaryButton>}
        </div>
        {shared && !winner && (
          <p role="status" className="text-sm text-ink-2">
            {shared}
          </p>
        )}
        {shareUrl && <ShareLinkField url={shareUrl} />}
      </div>
    </div>
  );
}
