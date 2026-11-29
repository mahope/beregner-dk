"use client";

import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/*
 * Form controls for the calculator shell. All of them:
 * - have a real label element or a legend,
 * - are at least 44 px tall on every pointer (not only coarse),
 * - use tokens only (see globals.css @theme).
 */

const labelClass = "mb-1.5 block text-[0.9375rem] font-medium text-ink";
const helpClass = "mt-1.5 text-sm text-ink-3";

export interface Option<T extends string = string> {
  value: T;
  label: ReactNode;
  /** Secondary line under the label (Radio cards). */
  description?: ReactNode;
}

/* ------------------------------------------------------------------ Select */

export interface SelectProps<T extends string> {
  label: ReactNode;
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string }>;
  helpText?: ReactNode;
  id?: string;
  name?: string;
  className?: string;
}

export function Select<T extends string>({ label, value, onChange, options, helpText, id: idProp, name, className }: SelectProps<T>) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          aria-describedby={helpText ? `${id}-help` : undefined}
          className="block min-h-12 w-full appearance-none truncate rounded-md border border-line-strong bg-surface py-2 pl-3.5 pr-10 text-base text-ink transition-colors hover:border-ink-3 focus:border-accent focus:outline-none"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
      </div>
      {helpText && (
        <p id={`${id}-help`} className={helpClass}>
          {helpText}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------- Segmented control */

export interface SegmentedProps<T extends string> {
  label: ReactNode;
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: ReactNode }>;
  /** Visually hide the legend (still read by screen readers). */
  hideLabel?: boolean;
  name?: string;
  className?: string;
}

/**
 * Two to four mutually exclusive choices, side by side. Built on native
 * radios, so arrow keys, form semantics and screen readers work for free.
 */
export function Segmented<T extends string>({ label, value, onChange, options, hideLabel, name, className }: SegmentedProps<T>) {
  const autoName = useId();
  const groupId = name ?? autoName;
  return (
    <fieldset className={className}>
      <legend className={hideLabel ? "sr-only" : labelClass}>{label}</legend>
      <div className="flex rounded-md bg-surface-2 p-1">
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              htmlFor={`${groupId}-${o.value}`}
              className={`relative flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-sm px-3 text-center text-[0.9375rem] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-focus ${
                checked ? "bg-surface text-ink shadow-raised" : "text-ink-2 hover:text-ink"
              }`}
            >
              <input
                id={`${groupId}-${o.value}`}
                type="radio"
                className="sr-only"
                name={name ?? autoName}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
              />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------- Radio */

export interface RadioGroupProps<T extends string> {
  label: ReactNode;
  value: T;
  onChange: (value: T) => void;
  options: Array<Option<T>>;
  name?: string;
  columns?: 1 | 2;
  className?: string;
}

/** Choice cards: a radio per option with an optional description line. */
export function RadioGroup<T extends string>({ label, value, onChange, options, name, columns = 1, className }: RadioGroupProps<T>) {
  const autoName = useId();
  const groupId = name ?? autoName;
  return (
    <fieldset className={className}>
      <legend className={labelClass}>{label}</legend>
      <div className={`grid gap-2 ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              htmlFor={`${groupId}-${o.value}`}
              className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-md border px-3.5 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                checked ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-line-strong"
              }`}
            >
              <input
                id={`${groupId}-${o.value}`}
                type="radio"
                name={name ?? autoName}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="mt-0.5 size-5 shrink-0 accent-accent"
              />
              <span className="min-w-0">
                <span className="block font-medium text-ink">{o.label}</span>
                {o.description && <span className="mt-0.5 block text-sm text-ink-3">{o.description}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ---------------------------------------------------------------- Checkbox */

export interface CheckboxProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  description?: ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Checkbox({ label, checked, onChange, description, disabled, id: idProp, className }: CheckboxProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    // The whole 44 px row is the label element, so a tap on its padding toggles too.
    // The name comes from the label text only (aria-labelledby), the
    // description is read as a description.
    <label
      htmlFor={id}
      className={`flex min-h-11 items-start gap-3 py-2 ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"} ${className ?? ""}`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-desc` : undefined}
        className="mt-0.5 size-5 shrink-0 accent-accent"
      />
      <span className="min-w-0">
        <span id={`${id}-label`} className="block font-medium text-ink">
          {label}
        </span>
        {description && (
          <span id={`${id}-desc`} className="mt-0.5 block text-sm text-ink-3">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

/* ------------------------------------------------------------------ Slider */

export interface SliderProps {
  label: ReactNode;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  /** Text read out and shown next to the label, e.g. "25 år". */
  valueText: string;
  id?: string;
  className?: string;
}

/**
 * Inline style for a `.mb-range` input: how far the accent track fills.
 * Every `.mb-range` must set it, or the track stays at a fixed width.
 */
export function rangeFill(value: number | string, min: number | string, max: number | string): React.CSSProperties {
  const v = Number(value);
  const lo = Number(min);
  const hi = Number(max);
  const raw = hi > lo ? ((v - lo) / (hi - lo)) * 100 : 0;
  // A hand-edited share link can carry a non-number; show no fill then.
  const pct = Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : 0;
  // Unitless; globals.css turns it into a percentage of the track.
  return { "--mb-range-pct": pct } as React.CSSProperties;
}

/** Range input with a 28 px thumb on a 44 px tall hit area. */
export function Slider({ label, value, onChange, min, max, step = 1, valueText, id: idProp, className }: SliderProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <div className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[0.9375rem] font-medium text-ink">
          {label}
        </label>
        <span aria-hidden="true" className="font-semibold tabular-nums text-ink">
          {valueText}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mb-range"
        style={rangeFill(value, min, max)}
      />
    </div>
  );
}
