"use client";

import { NumberInput } from "@/components/ui/NumberInput";
import { useLocaleOptional } from "@/components/LocaleProvider";
import { LegacyInputField } from "@/components/legacy/lazy";

interface InputFieldProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  ariaLabel?: string;
  min?: number;
  max?: number;
  required?: boolean;
  /** Kept for API compatibility. The field is text now, so `step` has no effect. */
  step?: number | string;
  unit?: string;
  className?: string;
  inline?: boolean;
  placeholder?: string;
  helpText?: string;
  valueSyncKey?: number;
  customValidation?: (value: number, rawValue: string) => string | null;
}

/**
 * Legacy number field for calculators that keep plain `number` state.
 * Renders the shared NumberInput, so all callers get Danish parsing ("4,5"),
 * a numeric keyboard and no "0" snapping back into a cleared field. An empty
 * field reports 0 to the caller, as it always did.
 *
 * The non-Danish site is frozen: there it renders the pre-redesign field
 * (native number input, step, parseFloat), lazy-loaded only on those pages.
 */
export function InputField(props: InputFieldProps) {
  const locale = useLocaleOptional()?.locale ?? "da";
  if (locale !== "da") return <LegacyInputField {...props} />;
  return <DanishInputField {...props} />;
}

function DanishInputField({
  value,
  onChange,
  label,
  ariaLabel,
  min,
  max,
  required,
  unit,
  className,
  inline,
  placeholder,
  helpText,
  valueSyncKey,
  customValidation,
}: InputFieldProps) {
  return (
    <NumberInput
      label={label}
      ariaLabel={ariaLabel ?? (inline ? label : undefined)}
      value={value}
      onValueChange={(v) => onChange(v ?? 0)}
      emptyValue={0}
      allowNegative={min === undefined || min < 0}
      min={min}
      max={max}
      required={required}
      unit={unit}
      inline={inline}
      placeholder={placeholder}
      helpText={helpText}
      valueSyncKey={valueSyncKey}
      validate={customValidation ? (v, raw) => customValidation(v ?? 0, raw) : undefined}
      className={inline ? "inline-flex flex-col" : undefined}
      inputClassName={inline ? `text-center ${className || "w-28"}` : className}
    />
  );
}
