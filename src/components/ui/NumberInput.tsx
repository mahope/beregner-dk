"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useLocaleOptional } from "@/components/LocaleProvider";
import { t, type Locale } from "@/lib/i18n";
import { formatDanishNumber, parseDanishNumber } from "@/lib/parse-number";

export interface NumberInputProps {
  label?: ReactNode;
  /** Accessible name when there is no visible label. */
  ariaLabel?: string;
  id?: string;
  name?: string;
  value: number | null;
  onValueChange: (value: number | null) => void;
  /** Decimal keyboard and decimals allowed (default). `false` = whole numbers. */
  decimal?: boolean;
  allowNegative?: boolean;
  /** Thousands separators after blur ("1.500.000"). Turn off for years. */
  grouping?: boolean;
  maximumFractionDigits?: number;
  unit?: string;
  helpText?: ReactNode;
  /** An error from the calculator itself; shown immediately. */
  error?: string | null;
  min?: number;
  max?: number;
  required?: boolean;
  placeholder?: string;
  /** Extra validation, run after the number parsed. */
  validate?: (value: number | null, raw: string) => string | null;
  /**
   * Compatibility for callers that store numbers, not `number | null`
   * (InputField): an empty field is treated as equal to this value, so the
   * field is not refilled with "0" while the user clears it.
   */
  emptyValue?: number;
  /** Re-sync the text from `value` even when focused (e.g. after "Nulstil"). */
  valueSyncKey?: number;
  inline?: boolean;
  size?: "md" | "lg";
  className?: string;
  inputClassName?: string;
  autoComplete?: string;
}

function messageFor(
  locale: Locale,
  value: number | null,
  ok: boolean,
  raw: string,
  props: Pick<NumberInputProps, "min" | "max" | "required" | "validate" | "decimal">,
): string | null {
  if (!ok) return t(locale, "ui.validationInvalidNumber");
  if (value === null) return props.required ? t(locale, "ui.validationRequired") : null;
  const { min, max } = props;
  if (min !== undefined && min >= 0 && value < 0) return t(locale, "ui.validationNegative");
  if (min !== undefined && max !== undefined && (value < min || value > max)) {
    return t(locale, "ui.validationRange")
      .replace("{min}", formatDanishNumber(min))
      .replace("{max}", formatDanishNumber(max));
  }
  if (min !== undefined && value < min) return t(locale, "ui.validationMin").replace("{min}", formatDanishNumber(min));
  if (max !== undefined && value > max) return t(locale, "ui.validationMax").replace("{max}", formatDanishNumber(max));
  return props.validate ? props.validate(value, raw) : null;
}

/**
 * The one number field. `type="text"` with a numeric keyboard, Danish parsing
 * (see src/lib/parse-number.ts), an empty field stays empty, and the text is
 * tidied ("015000" → "15.000", "4.5" → "4,5") when the field loses focus.
 */
export function NumberInput({
  label,
  ariaLabel,
  id: idProp,
  name,
  value,
  onValueChange,
  decimal = true,
  allowNegative = false,
  grouping = true,
  maximumFractionDigits,
  unit,
  helpText,
  error: externalError,
  min,
  max,
  required,
  placeholder,
  validate,
  emptyValue,
  valueSyncKey,
  inline = false,
  size = "lg",
  className,
  inputClassName,
  autoComplete = "off",
}: NumberInputProps) {
  const locale = (useLocaleOptional()?.locale ?? "da") as Locale;
  const autoId = useId();
  const id = idProp ?? autoId;
  const errorId = `${id}-error`;
  const helpId = `${id}-help`;
  const parseOptions = { allowNegative, integer: !decimal };
  const format = useCallback(
    (n: number) => formatDanishNumber(n, { grouping, maximumFractionDigits }),
    [grouping, maximumFractionDigits],
  );

  const [raw, setRaw] = useState(() => (value === null ? "" : format(value)));
  const [touched, setTouched] = useState(false);
  const focused = useRef(false);
  const lastSyncKey = useRef(valueSyncKey);

  // Follow outside changes (URL state, reset, linked fields) without fighting
  // the user's typing: only rewrite the text when it no longer means `value`.
  useEffect(() => {
    const forced = valueSyncKey !== undefined && valueSyncKey !== lastSyncKey.current;
    lastSyncKey.current = valueSyncKey;
    setRaw((current) => {
      const next = value === null ? "" : format(value);
      if (forced) return next;
      // While the user types, their text wins; blur reconciles (see handleBlur).
      if (focused.current) return current;
      const p = parseDanishNumber(current, { allowNegative, integer: !decimal });
      if (!p.ok) return next;
      const meant = p.value === null ? (emptyValue ?? null) : p.value;
      return meant === value ? current : next;
    });
  }, [value, valueSyncKey, emptyValue, allowNegative, decimal, format]);

  const parsed = parseDanishNumber(raw, parseOptions);
  const ownError = touched ? messageFor(locale, parsed.value, parsed.ok, raw, { min, max, required, validate, decimal }) : null;
  const error = externalError || ownError;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setRaw(next);
    const result = parseDanishNumber(next, parseOptions);
    onValueChange(result.ok ? result.value : null);
  };

  const handleBlur = () => {
    focused.current = false;
    setTouched(true);
    const result = parseDanishNumber(raw, parseOptions);
    if (!result.ok) return;
    const meant = result.value === null ? (emptyValue ?? null) : result.value;
    if (meant !== value) {
      // The calculator adjusted the number (clamped, rounded): show its value.
      setRaw(value === null ? "" : format(value));
    } else if (result.value !== null) {
      setRaw(format(result.value));
    }
  };

  const describedBy = [error ? errorId : null, helpText && !error ? helpId : null].filter(Boolean).join(" ") || undefined;
  const sizeClass = size === "lg" ? "min-h-12 text-lg" : "min-h-11 text-base";
  const stateClass = error
    ? "border-bad focus:border-bad"
    : "border-line-strong hover:border-ink-3 focus:border-accent";

  const input = (
    <div className={`relative ${inline ? "" : "w-full"}`}>
      <input
        id={id}
        name={name}
        type="text"
        inputMode={decimal ? "decimal" : "numeric"}
        autoComplete={autoComplete}
        spellCheck={false}
        value={raw}
        onChange={handleChange}
        onFocus={() => {
          focused.current = true;
        }}
        onBlur={handleBlur}
        placeholder={placeholder}
        aria-label={inline ? (ariaLabel ?? (typeof label === "string" ? label : undefined)) : ariaLabel}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        className={`block w-full rounded-md border bg-surface px-3.5 py-2 text-ink tabular-nums transition-colors placeholder:text-ink-3 focus:outline-none ${sizeClass} ${stateClass} ${inputClassName ?? ""}`}
        style={unit ? { paddingRight: `calc(${unit.length}ch + 1.75rem)` } : undefined}
      />
      {unit && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-base text-ink-3"
        >
          {unit}
        </span>
      )}
    </div>
  );

  return (
    <div className={className}>
      {label && !inline && (
        <label htmlFor={id} className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
          {label}
        </label>
      )}
      {input}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-bad">
          {error}
        </p>
      ) : helpText ? (
        <p id={helpId} className="mt-1.5 text-sm text-ink-3">
          {helpText}
        </p>
      ) : null}
    </div>
  );
}
