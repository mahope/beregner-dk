"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useResultRegistry } from "@/components/shell/CalculatorArea";

export interface ResultBreakdownRow {
  label: ReactNode;
  value: ReactNode;
  /** A sum line: drawn with the ledger double rule. */
  total?: boolean;
}

export interface ResultCardProps {
  /** What the number is, e.g. "Barselsdagpenge pr. uge før skat". */
  label: string;
  /** The formatted number, e.g. "4.912". `null` shows the empty state. */
  value: string | null;
  /** Unit after the number, e.g. "kr." or "dage". */
  unit?: string;
  /** One line that says what the number means or how it came about. */
  explanation?: ReactNode;
  /** A status word next to the number (BMI category, "Over grænsen"). */
  status?: ReactNode;
  statusTone?: "neutral" | "good" | "warn" | "bad";
  breakdown?: ResultBreakdownRow[];
  /** Shown instead of the number when `value` is null. */
  emptyText?: ReactNode;
  /** Text for the sticky bar on phones. Defaults to "value unit". */
  summary?: string;
  /** Copy, share and reset buttons. They follow the result. */
  actions?: ReactNode;
  children?: ReactNode;
  id?: string;
  className?: string;
}

const toneClass = {
  neutral: "bg-surface-2 text-ink-2",
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
} as const;

/**
 * The result: one big number with the ledger double rule under it, a line of
 * explanation, an optional breakdown and the actions. It reports itself to
 * the shell, so the sticky bar on phones can show the same number.
 */
export function ResultCard({
  label,
  value,
  unit,
  explanation,
  status,
  statusTone = "neutral",
  breakdown,
  emptyText = "Udfyld felterne, så står resultatet her.",
  summary,
  actions,
  children,
  id,
  className,
}: ResultCardProps) {
  const ref = useRef<HTMLElement>(null);
  const registry = useResultRegistry();
  const text = value === null ? "" : (summary ?? (unit ? `${value} ${unit}` : value));

  useEffect(() => {
    const el = ref.current;
    if (!registry || !el) return;
    registry.report(text ? { el, label, text } : null, el);
  }, [registry, label, text]);

  useEffect(() => {
    const el = ref.current;
    return () => {
      if (registry && el) registry.report(null, el);
    };
  }, [registry]);

  return (
    <section
      ref={ref}
      id={id}
      aria-label={label}
      className={`rounded-lg border border-line bg-surface p-5 shadow-raised sm:p-6 ${className ?? ""}`}
    >
      {/* A real heading, so the result sits in the page outline (h1 > h2). */}
      <h2 className="text-[0.9375rem] font-medium leading-snug text-ink-2">{label}</h2>
      <div aria-live="polite" aria-atomic="true" className="mt-2">
        {value === null ? (
          <p className="text-base text-ink-3">{emptyText}</p>
        ) : (
          <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
            <p data-result-value="" className="mb-total inline-block text-[2.5rem] font-semibold leading-none tracking-tight text-ink sm:text-5xl">
              {value}
              {unit && " "}
              {unit && <span className="text-xl font-medium tracking-normal text-ink-2 sm:text-2xl">{unit}</span>}
            </p>
            {status && (
              <span className={`mb-1 inline-flex items-center rounded-sm px-2 py-0.5 text-sm font-medium ${toneClass[statusTone]}`}>
                {status}
              </span>
            )}
          </div>
        )}
        {value !== null && explanation && <p className="mt-3 text-base text-ink-2">{explanation}</p>}
      </div>

      {value !== null && breakdown && breakdown.length > 0 && (
        <dl className="mt-5 text-[0.9375rem]">
          {breakdown.map((row, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: rows are positional
              key={i}
              className={`flex items-baseline justify-between gap-4 py-2 ${
                row.total ? "border-t-4 border-double border-accent font-semibold text-ink" : "border-t border-line text-ink-2"
              }`}
            >
              <dt className="min-w-0">{row.label}</dt>
              <dd className="shrink-0 text-right tabular-nums">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {children}

      {actions && <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4 print:hidden">{actions}</div>}
    </section>
  );
}
