"use client";

import { useId } from "react";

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
 */
export function AarVaelger({ aar, valg, onChange, label = "Satser for" }: AarVaelgerProps) {
  const name = useId();
  if (valg.length < 2) return null;
  return (
    <fieldset className="mb-4 flex flex-wrap items-center gap-3" data-testid="aar-vaelger">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden="true" className="text-sm font-medium text-gray-700 dark:text-gray-200">
        {label}
      </span>
      <div className="inline-flex rounded-lg border border-gray-300 bg-gray-100 p-0.5 dark:border-gray-600 dark:bg-gray-800">
        {valg.map((v) => {
          const valgt = v === aar;
          return (
            <label
              key={v}
              htmlFor={`${name}-${v}`}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-sm font-semibold transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-600 ${
                valgt
                  ? "bg-white text-blue-800 shadow-sm dark:bg-gray-950 dark:text-blue-200"
                  : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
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
