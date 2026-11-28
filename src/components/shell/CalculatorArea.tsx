"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

/**
 * The calculator area of CalculatorShell: tracks the latest result card the
 * user changed, and shows a compact sticky result bar on phones once that
 * result has been calculated and is scrolled out of view.
 */

export interface ActiveResult {
  el: HTMLElement;
  label: string;
  text: string;
}

interface ResultRegistry {
  report: (result: ActiveResult | null, el: HTMLElement) => void;
}

const ResultRegistryContext = createContext<ResultRegistry | null>(null);

/** Used by ResultCard. A no-op outside CalculatorShell. */
export function useResultRegistry() {
  return useContext(ResultRegistryContext);
}

export interface StickyInput {
  /** The user typed, picked or clicked something in the calculator. */
  interacted: boolean;
  /** A result card has a value. */
  hasResult: boolean;
  /** The result card is (partly) on screen. */
  resultInView: boolean;
  /** An input has focus, i.e. the on-screen keyboard is likely open. */
  editing: boolean;
}

/**
 * The bar appears only after a real calculation, only while the result is
 * off screen, and never while the user is typing (it would sit on top of
 * the keyboard and the field).
 */
export function shouldShowStickyResult({ interacted, hasResult, resultInView, editing }: StickyInput): boolean {
  return interacted && hasResult && !resultInView && !editing;
}

const EDITABLE = "input, select, textarea";

export function CalculatorArea({ children, stickyLabel = "Se resultat" }: { children: ReactNode; stickyLabel?: string }) {
  const [active, setActive] = useState<ActiveResult | null>(null);
  const [interacted, setInteracted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [inView, setInView] = useState(true);
  const [above, setAbove] = useState(false);
  const activeEl = useRef<HTMLElement | null>(null);

  const report = useCallback((result: ActiveResult | null, el: HTMLElement) => {
    if (result) {
      activeEl.current = result.el;
      setActive((prev) =>
        prev && prev.el === result.el && prev.text === result.text && prev.label === result.label ? prev : result,
      );
    } else if (activeEl.current === el) {
      activeEl.current = null;
      setActive(null);
    }
  }, []);

  const registry = useMemo(() => ({ report }), [report]);

  useEffect(() => {
    const el = active?.el;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      setAbove(entry.boundingClientRect.top < 0);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [active?.el]);

  const markInteracted = () => {
    if (!interacted) setInteracted(true);
  };

  const visible = shouldShowStickyResult({
    interacted,
    hasResult: Boolean(active?.text),
    resultInView: inView,
    editing,
  });

  return (
    <ResultRegistryContext.Provider value={registry}>
      <div
        data-calculator-area=""
        onInputCapture={markInteracted}
        onChangeCapture={markInteracted}
        onClickCapture={(e) => {
          if ((e.target as HTMLElement).closest("button, [role=tab], label")) markInteracted();
        }}
        onFocusCapture={(e) => {
          if ((e.target as HTMLElement).matches(EDITABLE)) setEditing(true);
        }}
        onBlurCapture={(e) => {
          if ((e.target as HTMLElement).matches(EDITABLE)) setEditing(false);
        }}
      >
        {children}
      </div>
      {visible && active && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-overlay lg:hidden print:hidden">
          <button
            type="button"
            data-testid="sticky-result"
            onClick={() => active.el.scrollIntoView({ behavior: "smooth", block: "center" })}
            className="flex min-h-12 w-full items-center gap-3 rounded-md text-left"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-ink-3">{active.label}</span>
              <span className="block truncate text-lg font-semibold tabular-nums text-ink">{active.text}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-[0.9375rem] font-medium text-on-accent">
              {stickyLabel}
              {above ? <ArrowUp aria-hidden="true" className="size-4" /> : <ArrowDown aria-hidden="true" className="size-4" />}
            </span>
          </button>
        </div>
      )}
    </ResultRegistryContext.Provider>
  );
}
