"use client";

import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { trackDa } from "@/lib/analytics-da";

interface CopyResultButtonProps {
  text: string;
  className?: string;
}

const COPY_LABELS: Record<string, { copy: string; copied: string; aria: string }> = {
  da: { copy: "Kopiér", copied: "Kopieret!", aria: "Kopiér resultat" },
  se: { copy: "Kopiera", copied: "Kopierat!", aria: "Kopiera resultat" },
  no: { copy: "Kopier", copied: "Kopiert!", aria: "Kopier resultat" },
};

/**
 * Inline copy-result button. Copies formatted result text to the clipboard.
 */
export function CopyResultButton({ text, className = "" }: CopyResultButtonProps) {
  const { locale } = useLocale();
  const t = COPY_LABELS[locale] ?? COPY_LABELS.da;
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      trackDa("resultat_kopieret");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (ok) trackDa("resultat_kopieret");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [text]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-3.5 text-[0.9375rem] font-medium transition-colors ${
        copied
          ? "border-good bg-good-soft text-good"
          : "border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink"
      } ${className}`}
      aria-label={copied ? t.copied : t.aria}
    >
      {copied ? (
        <>
          <Check aria-hidden="true" className="size-4" />
          {t.copied}
        </>
      ) : (
        <>
          <Copy aria-hidden="true" className="size-4" />
          {t.copy}
        </>
      )}
    </button>
  );
}
