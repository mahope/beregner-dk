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

function depthOf(el: Node): number {
  let d = 0;
  for (let n: Node | null = el; n; n = n.parentNode) d++;
  return d;
}

/**
 * The result that belongs to the control the user last touched: the one that
 * shares the deepest ancestor with it (same calculator), and among equals the
 * first one after it in the page. Without a touched control, the first result.
 *
 * Pages with several calculators wrap each one in `data-calculator`. Then
 * only results inside the touched calculator count: if that calculator has
 * no result right now (a field was cleared), there is no active result, so
 * the bar never shows a neighbour's number.
 */
export function pickActiveResult(results: ActiveResult[], target: HTMLElement | null): ActiveResult | null {
  if (results.length === 0) return null;
  const live = results.filter((r) => r.el.isConnected);
  const list = live.length > 0 ? live : results;
  const ordered = [...list].sort((a, b) =>
    a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );
  if (!target || !target.isConnected) return ordered[0];
  const owner = target.closest("[data-calculator]");
  if (!owner) return pickByAncestor(ordered, target);
  const own = ordered.filter((r) => owner.contains(r.el));
  return own.length > 0 ? pickByAncestor(own, target) : null;
}

function pickByAncestor(ordered: ActiveResult[], target: HTMLElement): ActiveResult | null {
  const ancestors = new Set<Node>();
  for (let n: Node | null = target; n; n = n.parentNode) ancestors.add(n);
  let best: ActiveResult | null = null;
  let bestDepth = -1;
  let bestFollows = false;
  for (const r of ordered) {
    let n: Node | null = r.el;
    while (n && !ancestors.has(n)) n = n.parentNode;
    const depth = n ? depthOf(n) : 0;
    const follows = Boolean(target.compareDocumentPosition(r.el) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (depth > bestDepth || (depth === bestDepth && follows && !bestFollows)) {
      best = r;
      bestDepth = depth;
      bestFollows = follows;
    }
  }
  return best;
}

export function CalculatorArea({ children, stickyLabel = "Se resultat" }: { children: ReactNode; stickyLabel?: string }) {
  // Every result card that currently has a value, keyed by its element.
  const results = useRef(new Map<HTMLElement, ActiveResult>());
  const [resultsVersion, setResultsVersion] = useState(0);
  // The element the user last typed in or clicked. Pages like /tidsberegner
  // hold several calculators; the bar follows the one being used, not the one
  // that happened to mount last.
  const lastTarget = useRef<HTMLElement | null>(null);
  const [targetVersion, setTargetVersion] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [inView, setInView] = useState(true);
  const [above, setAbove] = useState(false);

  const report = useCallback((result: ActiveResult | null, el: HTMLElement) => {
    const map = results.current;
    const prev = map.get(el);
    if (result) {
      if (prev && prev.el === result.el && prev.text === result.text && prev.label === result.label) return;
      map.set(el, result);
    } else {
      if (!prev) return;
      map.delete(el);
    }
    setResultsVersion((v) => v + 1);
  }, []);

  // The versions stand in for the mutable refs.
  const active = useMemo(
    () => pickActiveResult([...results.current.values()], lastTarget.current),
    [resultsVersion, targetVersion],
  );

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

  const markInteracted = (target: EventTarget | null) => {
    if (target instanceof HTMLElement && target !== lastTarget.current) {
      lastTarget.current = target;
      setTargetVersion((v) => v + 1);
    }
    if (!interacted) setInteracted(true);
  };

  const visible = shouldShowStickyResult({
    interacted,
    hasResult: Boolean(active?.text),
    resultInView: inView,
    editing,
  });
  const showBar = Boolean(visible && active);

  // The bar is fixed to the bottom; pad the page while it shows so the last
  // footer links and focused controls are never hidden behind it.
  useEffect(() => {
    if (!showBar) return;
    document.body.classList.add("has-sticky-result");
    return () => document.body.classList.remove("has-sticky-result");
  }, [showBar]);

  return (
    <ResultRegistryContext.Provider value={registry}>
      <div
        data-calculator-area=""
        onInputCapture={(e) => markInteracted(e.target)}
        onChangeCapture={(e) => markInteracted(e.target)}
        onClickCapture={(e) => {
          if ((e.target as HTMLElement).closest("button, [role=tab], label")) markInteracted(e.target);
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
      {showBar && active && (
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
