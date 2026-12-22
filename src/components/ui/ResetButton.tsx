"use client";

import { RotateCcw } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { trackDa } from "@/lib/analytics-da";

interface ResetButtonProps {
  onReset: () => void;
  label?: string;
  className?: string;
}

const RESET_LABEL: Record<string, string> = {
  da: "Nulstil",
  se: "Återställ",
  no: "Nullstill",
};

export function ResetButton({ onReset, label, className }: ResetButtonProps) {
  const { locale } = useLocale();
  const text = label ?? RESET_LABEL[locale] ?? RESET_LABEL.da;
  return (
    <button
      type="button"
      onClick={() => {
        onReset();
        trackDa("nulstil");
      }}
      className={`inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-[0.9375rem] text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink ${className || ""}`}
    >
      <RotateCcw aria-hidden="true" size={16} />
      {text}
    </button>
  );
}
