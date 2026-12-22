"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import type { Calculator } from "@/lib/calculator-list";
import type { Locale } from "@/lib/i18n";
import { trackEvent } from "@/lib/analytics";
import { trackSearch } from "@/lib/analytics-da";
import { CalcIcon } from "@/components/ui/icons";

function fuzzyMatch(query: string, text: string): boolean {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t.includes(q)) return true;

  // Simple character-by-character fuzzy match
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length;
}

function getUrlSuggestion(): string | null {
  if (typeof window === "undefined") return null;
  const path = window.location.pathname.replace(/^\//, "").replace(/-/g, " ");
  return path.length > 1 ? path : null;
}

const searchText = {
  da: { placeholder: "Søg efter en beregner...", hint: "Mente du en af disse?", noMatch: "Ingen beregnere matchede din søgning. Prøv et andet søgeord." },
  no: { placeholder: "Søk etter en kalkulator...", hint: "Mente du en av disse?", noMatch: "Ingen kalkulatorer matchet søket ditt. Prøv et annet søkeord." },
  se: { placeholder: "Sök efter en kalkylator...", hint: "Menade du en av dessa?", noMatch: "Inga kalkylatorer matchade din sökning. Prova ett annat sökord." },
} as const;

/**
 * `calculators` comes from the server (not-found.tsx). Importing
 * calculator-list here put the whole list (~8.5 KB gzip) into the JavaScript
 * of every page, because the root not-found boundary ships with each route.
 */
export default function NotFoundSearch({ calculators }: { calculators: Calculator[] }) {
  const { locale } = useLocale();
  const l = locale as Locale;
  const texts = searchText[l] || searchText.da;
  const allCalcs = calculators;
  const [query, setQuery] = useState("");
  const [urlHint, setUrlHint] = useState<string | null>(null);

  useEffect(() => {
    const hint = getUrlSuggestion();
    if (hint) {
      setUrlHint(hint);
      setQuery(hint);
    }
    if (typeof window !== "undefined") {
      trackEvent("404", { path: window.location.pathname });
    }
  }, []);

  const results = query.length > 1
    ? allCalcs
        .filter(
          (b) =>
            fuzzyMatch(query, b.title) ||
            fuzzyMatch(query, b.description)
        )
        .slice(0, 6)
    : [];

  // Analytics (Danish site only): which calculator was meant, never the typed
  // text, and only once the visitor has typed; the prefill from the URL is
  // already in the 404 event.
  const typed = query.length > 1 && query !== urlHint;
  const normalized = query.trim().toLowerCase();
  const known = results.find((b) => b.title.toLowerCase() === normalized || b.href.slice(1) === normalized.replace(/\s+/g, "-"));
  const knownSlug = known ? known.href.replace(/^\//, "") : null;
  useEffect(() => {
    if (!typed) return;
    const timer = setTimeout(() => trackSearch(knownSlug, normalized.length, results.length), 1200);
    return () => clearTimeout(timer);
  }, [typed, knownSlug, normalized.length, results.length]);

  return (
    <div className="space-y-4">
      <div className="relative max-w-md mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={texts.placeholder}
          className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:ring-blue-400"
          autoFocus
        />
      </div>

      {urlHint && results.length > 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {texts.hint}
        </p>
      )}

      {results.length > 0 && (
        <div className="max-w-md mx-auto space-y-2">
          {results.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-sm transition-all text-left"
            >
              <CalcIcon href={b.href} className="h-7 w-7 text-gray-500 dark:text-gray-400 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  {b.title}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {b.description}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {query.length > 1 && results.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {texts.noMatch}
        </p>
      )}
    </div>
  );
}
