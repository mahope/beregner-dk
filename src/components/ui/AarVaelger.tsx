"use client";

import { useEffect, useId, useRef } from "react";
import { aarFraSoegning } from "@/lib/aar-fra-url";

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
 */
export function AarVaelger({ aar, valg, onChange, label = "Satser for" }: AarVaelgerProps) {
  const name = useId();
  const anvendt = useRef(false);
  useEffect(() => {
    if (anvendt.current) return;
    anvendt.current = true;
    const fraUrl = aarFraSoegning(window.location.search, valg);
    if (fraUrl !== undefined && fraUrl !== aar) onChange(fraUrl);
  }, [aar, valg, onChange]);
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
                onChange={() => onChange(v)}
                className="sr-only"
              />
              {v}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
