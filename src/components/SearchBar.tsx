"use client";

import { useState, useRef, useEffect, useCallback, useId } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import { CalcIcon } from "@/components/ui/icons";
import { useLocale } from "@/components/LocaleProvider";
import { getTranslations, type Locale } from "@/lib/i18n";
import type { SearchItem } from "@/lib/search-index";
import { getCalculatorSearchKeywords } from "@/lib/search-keywords";
import { trackDa, trackSearch } from "@/lib/analytics-da";

interface SearchBarProps {
  /** Pre-built index (homepage). Without it the index loads on first focus. */
  beregnere?: SearchItem[];
  variant?: "hero" | "header";
  autoFocus?: boolean;
  /** Called after the user picks a result (closes the header search). */
  onNavigate?: () => void;
  /** Called on Escape in an empty field (closes the header search). */
  onEscape?: () => void;
}

export default function SearchBar({ beregnere, variant = "hero", autoFocus, onNavigate, onEscape }: SearchBarProps) {
  const { locale } = useLocale();
  const placeholder = getTranslations(locale).ui.searchPlaceholder;
  const [items, setItems] = useState<SearchItem[] | null>(beregnere ?? null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const inputId = `${baseId}-search`;
  const listId = `${baseId}-results`;

  const loadIndex = useCallback(() => {
    if (items) return;
    import("@/lib/search-index-light").then((m) => setItems(m.buildLightSearchIndex(locale as Locale)));
  }, [items, locale]);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
      loadIndex();
    }
  }, [autoFocus, loadIndex]);

  const normalizedQuery = query.toLowerCase().trim();
  // Exact synonym hits first ("barsel" -> /barselsdagpenge), then partial matches.
  const exactMatches: SearchItem[] = [];
  const partialMatches: SearchItem[] = [];
  if (normalizedQuery.length > 0 && items) {
    for (const calculator of items) {
      const synonyms = getCalculatorSearchKeywords(locale as Locale, calculator.href);
      if (synonyms.some((synonym) => synonym.toLowerCase() === normalizedQuery)) {
        exactMatches.push(calculator);
      } else if (
        [calculator.title, calculator.description, calculator.category, ...(calculator.keywords ?? []), ...synonyms].some(
          (value) => value.toLowerCase().includes(normalizedQuery),
        )
      ) {
        partialMatches.push(calculator);
      }
    }
  }
  const results = [...exactMatches, ...partialMatches].slice(0, 8);
  // Analytics only learns which calculator was meant, never the typed text.
  const slugQuery = normalizedQuery.replace(/\s+/g, "-");
  const known = exactMatches[0] ?? results.find((r) => r.title.toLowerCase() === normalizedQuery || r.href.slice(1) === slugQuery);
  const knownSlug = known ? known.href.replace(/^\//, "") : null;
  const resultCount = results.length;
  const searchReady = items !== null && normalizedQuery.length > 1;

  useEffect(() => {
    if (!searchReady) return;
    const timer = setTimeout(() => trackSearch(knownSlug, normalizedQuery.length, resultCount), 1200);
    return () => clearTimeout(timer);
  }, [searchReady, knownSlug, normalizedQuery.length, resultCount]);

  const showDropdown = open && results.length > 0;
  // Danish only: the frozen Swedish site keeps its current behaviour.
  const showEmpty = locale === "da" && open && normalizedQuery.length > 1 && items !== null && results.length === 0;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Reset the highlighted row whenever the query changes.
  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  // Click the result's own <Link>, so navigation stays client-side.
  const go = (index: number) => {
    document.getElementById(`${listId}-${index}`)?.click();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      if (query && open) {
        setOpen(false);
      } else {
        onEscape?.();
      }
      setActiveIndex(-1);
      return;
    }
    if (!showDropdown) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i < results.length - 1 ? i + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i > 0 ? i - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(Math.max(activeIndex, 0));
    }
  };

  const hero = variant === "hero";

  return (
    <div ref={containerRef} className={`relative w-full ${hero ? "max-w-xl" : ""}`}>
      <label htmlFor={inputId} className="sr-only">
        {placeholder}
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-3 ${hero ? "left-4 h-[22px] w-[22px]" : "left-3 h-[18px] w-[18px]"}`}
        />
        <input
          id={inputId}
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setOpen(true);
            loadIndex();
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full rounded-md border bg-surface text-ink placeholder:text-ink-3 transition-colors focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden ${
            hero
              ? "min-h-14 border-line-strong pl-12 pr-4 text-lg shadow-raised"
              : "min-h-11 border-line pl-10 pr-3 text-base"
          }`}
          role="combobox"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        />
      </div>

      {showDropdown && (
        <ul
          id={listId}
          role="listbox"
          aria-label={placeholder}
          className="absolute z-50 mt-2 max-h-[min(70vh,28rem)] w-full overflow-y-auto rounded-lg border border-line bg-surface py-1 shadow-overlay"
        >
          {results.map((b, i) => (
            <li key={b.href} role="presentation">
              <Link
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                href={b.href}
                onClick={() => {
                  trackDa("soegeresultat_valgt", { til: b.href, position: i + 1 });
                  setOpen(false);
                  onNavigate?.();
                }}
                className={`flex min-h-12 items-center gap-3 px-4 py-2 transition-colors ${
                  i === activeIndex ? "bg-accent-soft" : "hover:bg-surface-2"
                }`}
              >
                <CalcIcon href={b.href} className="h-5 w-5 flex-shrink-0 text-ink-3" />
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{b.title}</span>
                  <span className="block truncate text-sm text-ink-3">{b.category || b.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {showEmpty && (
        <p role="status" className="absolute z-50 mt-2 w-full rounded-lg border border-line bg-surface px-4 py-3 text-ink-2 shadow-overlay">
          Ingen beregner matcher «{query.trim()}». Prøv et kortere ord, fx «løn» eller «dage».
        </p>
      )}
    </div>
  );
}
