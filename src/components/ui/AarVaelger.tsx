"use client";

import { useEffect, useId, useRef, useState } from "react";
import { aarFraSoegning, urlMedValgtAar } from "@/lib/aar-fra-url";
import { setValgtAar } from "@/lib/valgt-aar";

export interface AarVaelgerProps {
  /** The selected rate year. */
  aar: number;
  /** Years to offer, oldest first (see `valgbareAar` in `@/lib/satser`). */
  valg: readonly number[];
  onChange: (aar: number) => void;
  /** Visible label; defaults to Danish "Satser for". */
  label?: string;
}

/**
 * Small segmented control for choosing the rate year ("2026 / 2027").
 * Renders nothing when only one year is available.
 *
 * A link with `?aar=2027` selects that year once after mount, so a blog
 * article about 2027 opens the calculator on 2027 even before the site's own
 * default switches on 1 December. It runs after hydration, so the server
 * render and the first client render still agree.
 *
 * The choice is written back to the address (`?aar=2026`, nothing for the
 * page's default year), so it can be shared, and published to `valgt-aar`, so
 * the copy on the page (`AarIndhold`) follows it. The canonical URL is the
 * address without the parameter.
 */
export function AarVaelger({ aar, valg, onChange, label = "Satser for" }: AarVaelgerProps) {
  const name = useId();
  const anvendt = useRef(false);
  // Announced only after the reader has chosen a year, never on load.
  const [harValgt, setHarValgt] = useState(false);
  // The first render carries the page's default year.
  const standardAar = useRef(aar);
  useEffect(() => {
    if (!anvendt.current) {
      anvendt.current = true;
      const fraUrl = aarFraSoegning(window.location.search, valg);
      if (fraUrl !== undefined && fraUrl !== aar) {
        // The next run, with the new year, publishes it.
        onChange(fraUrl);
        return;
      }
    }
    setValgtAar(aar);
    if (valg.length < 2) return;
    const nu = new URL(window.location.href);
    const ny = urlMedValgtAar(nu, aar, standardAar.current);
    if (ny !== `${nu.pathname}${nu.search}${nu.hash}`) {
      window.history.replaceState(window.history.state, "", ny);
    }
  }, [aar, valg, onChange]);
  useEffect(() => () => setValgtAar(undefined), []);
  if (valg.length < 2) return null;
  return (
    <fieldset className="mb-4 flex flex-wrap items-center gap-3" data-testid="aar-vaelger">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden="true" className="text-[0.9375rem] font-medium text-ink">
        {label}
      </span>
      <div className="inline-flex rounded-md bg-surface-2 p-1">
        {valg.map((v) => {
          const valgt = v === aar;
          return (
            <label
              key={v}
              htmlFor={`${name}-${v}`}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-sm px-4 text-[0.9375rem] font-medium tabular-nums transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-focus ${
                valgt
                  ? "bg-surface text-ink shadow-raised"
                  : "text-ink-2 hover:text-ink"
              }`}
            >
              <input
                id={`${name}-${v}`}
                type="radio"
                name={name}
                value={v}
                checked={valgt}
                onChange={() => {
                  setHarValgt(true);
                  onChange(v);
                }}
                className="sr-only"
              />
              {v}
            </label>
          );
        })}
      </div>
      <span role="status" className="sr-only">
        {harValgt ? `Beregneren og teksten på siden bruger nu ${aar}.` : ""}
      </span>
    </fieldset>
  );
}
