"use client";

import { useId, type ReactNode } from "react";

/**
 * Native date field in the design-system style (48 px tall, semantic tokens),
 * used by the job and pension calculators. The value is an ISO date string.
 */
export function DatoFelt({
  label,
  value,
  onChange,
  helpText,
  min,
  max,
}: {
  label: ReactNode;
  value: string;
  onChange: (iso: string) => void;
  helpText?: ReactNode;
  min?: string;
  max?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-base font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={helpText ? `${id}-hjaelp` : undefined}
        className="block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
      />
      {helpText && (
        <p id={`${id}-hjaelp`} className="mt-1.5 text-[0.9375rem] text-ink-3">
          {helpText}
        </p>
      )}
    </div>
  );
}
