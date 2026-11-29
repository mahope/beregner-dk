"use client";

import { type ButtonHTMLAttributes, type ReactNode, useCallback, useId, useRef } from "react";
import { cryptoSource, type RandomSource } from "@/lib/tilfaeldig";

/**
 * The browser's cryptographic generator, created on first use. Never during
 * server rendering: the pages render a fixed start state, and randomness only
 * happens on a click, so the HTML and the first client render always match.
 */
export function useRandomSource(): () => RandomSource {
  const ref = useRef<RandomSource | null>(null);
  return useCallback(() => {
    ref.current ??= cryptoSource();
    return ref.current;
  }, []);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

export function PrimaryButton({ children, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-accent px-5 text-lg font-semibold text-on-accent transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 ${className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60 ${className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function NamesField({
  label,
  value,
  onChange,
  helpText,
  rows = 6,
  readOnly = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  helpText?: ReactNode;
  rows?: number;
  readOnly?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        readOnly={readOnly}
        aria-describedby={helpText ? `${id}-help` : undefined}
        autoComplete="off"
        spellCheck={false}
        className="block w-full resize-y rounded-md border border-line-strong bg-surface px-3.5 py-2.5 text-lg text-ink placeholder:text-ink-3 hover:border-ink-3 focus:border-accent focus:outline-none"
      />
      {helpText && (
        <p id={`${id}-help`} className="mt-1.5 text-sm text-ink-3">
          {helpText}
        </p>
      )}
    </div>
  );
}
