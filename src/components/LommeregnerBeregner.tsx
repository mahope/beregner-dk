"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Segmented } from "@/components/ui/controls";
import { CopyResultButton } from "@/components/ui/CopyResultButton";
import {
  type AngleMode,
  evaluateExpression,
  formatExpression,
  formatResult,
  openParentheses,
  resultToExpression,
  roundSignificant,
} from "@/lib/lommeregner";
import { trackCalculation } from "@/lib/analytics";

type Mode = "standard" | "videnskabelig";

interface Key {
  /** What the button shows. */
  label: string;
  /** Text inserted into the machine expression, or an action. */
  insert?: string;
  action?: "clear" | "back" | "equals";
  aria?: string;
  kind?: "digit" | "op" | "fn" | "equals" | "clear";
  wide?: boolean;
}

const STANDARD_KEYS: Key[] = [
  { label: "C", action: "clear", aria: "Ryd", kind: "clear" },
  { label: "⌫", action: "back", aria: "Slet sidste", kind: "fn" },
  { label: "%", insert: "%", aria: "procent", kind: "op" },
  { label: "÷", insert: "/", aria: "divideret med", kind: "op" },
  { label: "7", insert: "7", kind: "digit" },
  { label: "8", insert: "8", kind: "digit" },
  { label: "9", insert: "9", kind: "digit" },
  { label: "×", insert: "*", aria: "gange", kind: "op" },
  { label: "4", insert: "4", kind: "digit" },
  { label: "5", insert: "5", kind: "digit" },
  { label: "6", insert: "6", kind: "digit" },
  { label: "−", insert: "-", aria: "minus", kind: "op" },
  { label: "1", insert: "1", kind: "digit" },
  { label: "2", insert: "2", kind: "digit" },
  { label: "3", insert: "3", kind: "digit" },
  { label: "+", insert: "+", aria: "plus", kind: "op" },
  { label: "0", insert: "0", kind: "digit", wide: true },
  { label: ",", insert: ".", aria: "komma", kind: "digit" },
  { label: "=", action: "equals", aria: "er lig med", kind: "equals" },
];

const SCIENTIFIC_KEYS: Key[] = [
  { label: "sin", insert: "sin(", aria: "sinus", kind: "fn" },
  { label: "cos", insert: "cos(", aria: "cosinus", kind: "fn" },
  { label: "tan", insert: "tan(", aria: "tangens", kind: "fn" },
  { label: "π", insert: "π", aria: "pi", kind: "fn" },
  { label: "ln", insert: "ln(", aria: "naturlig logaritme", kind: "fn" },
  { label: "log", insert: "log(", aria: "titalslogaritme", kind: "fn" },
  { label: "√", insert: "sqrt(", aria: "kvadratrod", kind: "fn" },
  { label: "e", insert: "e", aria: "Eulers tal e", kind: "fn" },
  { label: "x²", insert: "^2", aria: "i anden", kind: "fn" },
  { label: "xʸ", insert: "^", aria: "opløftet i", kind: "fn" },
  { label: "(", insert: "(", aria: "venstreparentes", kind: "fn" },
  { label: ")", insert: ")", aria: "højreparentes", kind: "fn" },
];

/** Keyboard keys and the text they insert. Letters open the functions. */
const KEYBOARD: Record<string, string> = {
  "0": "0", "1": "1", "2": "2", "3": "3", "4": "4", "5": "5", "6": "6", "7": "7", "8": "8", "9": "9",
  ".": ".", ",": ".", "+": "+", "-": "-", "*": "*", x: "*", "/": "/", ":": "/", "^": "^", "%": "%",
  "(": "(", ")": ")", s: "sin(", c: "cos(", t: "tan(", l: "ln(", g: "log(", r: "sqrt(", p: "π", e: "e",
};

const OPERATOR_START = /^[+\-*/^%]/;
const FUNCTION_TAIL = /(sin|cos|tan|asin|acos|atan|log|ln|sqrt)\($/;

interface HistoryItem {
  expression: string;
  value: number;
}

const keyClass: Record<NonNullable<Key["kind"]>, string> = {
  digit: "bg-surface text-ink border border-line hover:bg-surface-2",
  op: "bg-surface-2 text-accent-ink border border-line hover:border-line-strong",
  fn: "bg-surface-2 text-ink-2 border border-line hover:border-line-strong",
  equals: "bg-accent text-on-accent hover:bg-accent-hover",
  clear: "bg-surface-2 text-bad border border-line hover:border-line-strong",
};

export default function LommeregnerBeregner() {
  const [mode, setMode] = useState<Mode>("standard");
  const [angle, setAngle] = useState<AngleMode>("deg");
  const [expression, setExpression] = useState("");
  /** Set after "=": the shown result and the expression it came from. */
  const [done, setDone] = useState<HistoryItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const tracked = useRef(false);
  const root = useRef<HTMLDivElement>(null);

  const insert = useCallback(
    (text: string) => {
      setError(null);
      if (done) {
        // After "=", an operator continues from the result; anything else starts over.
        setExpression(OPERATOR_START.test(text) ? resultToExpression(done.value) + text : text);
        setDone(null);
        return;
      }
      setExpression((current) => {
        // Two operators in a row: the new one replaces the old ("5+×" → "5×"),
        // except a minus, which may be a sign ("5*-2").
        if (/^[+*/^]$/.test(text) && /[+\-*/^]$/.test(current)) return current.slice(0, -1) + text;
        return current + text;
      });
    },
    [done]
  );

  const back = useCallback(() => {
    setError(null);
    if (done) {
      setExpression(done.expression);
      setDone(null);
      return;
    }
    setExpression((current) => {
      const fn = FUNCTION_TAIL.exec(current);
      return fn ? current.slice(0, -fn[0].length) : current.slice(0, -1);
    });
  }, [done]);

  const clear = useCallback(() => {
    setExpression("");
    setDone(null);
    setError(null);
    setAnnouncement("Ryddet");
  }, []);

  const equals = useCallback(() => {
    if (done || expression.trim() === "") return;
    const result = evaluateExpression(expression, angle);
    if (!result.ok) {
      setError(result.error);
      setAnnouncement(result.error);
      return;
    }
    const item = { expression, value: roundSignificant(result.value) };
    setDone(item);
    setHistory((list) => [item, ...list].slice(0, 50));
    setAnnouncement(`Resultat: ${formatResult(item.value)}`);
    if (!tracked.current) {
      tracked.current = true;
      trackCalculation("lommeregner");
    }
  }, [angle, done, expression]);

  const press = useCallback(
    (key: Key) => {
      if (key.action === "clear") clear();
      else if (key.action === "back") back();
      else if (key.action === "equals") equals();
      else if (key.insert) insert(key.insert);
    },
    [back, clear, equals, insert]
  );

  // Full keyboard control on desktop. Keys only count as sums when nothing
  // else on the page has focus, or the focus is inside the calculator. A
  // focused link, <summary>, search field or menu elsewhere keeps its own
  // keys (Enter must still follow a link). Shortcuts like Ctrl+C are left alone.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const element = event.target instanceof HTMLElement ? event.target : null;
      const unfocused = !element || element === document.body || element === document.documentElement;
      if (!unfocused && !root.current?.contains(element)) return;
      if (element && (element.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(element.tagName))) return;
      const onButton = element?.tagName === "BUTTON";
      const key = event.key;
      if (key === "Enter" || key === "=") {
        // Enter on a focused button presses that button; do not also evaluate.
        if (key === "Enter" && onButton) return;
        event.preventDefault();
        equals();
      } else if (key === "Backspace") {
        event.preventDefault();
        back();
      } else if (key === "Escape" || key === "Delete") {
        clear();
      } else if (KEYBOARD[key] !== undefined) {
        event.preventDefault();
        insert(KEYBOARD[key]);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [back, clear, equals, insert]);

  const preview = !done && expression !== "" ? evaluateExpression(expression, angle) : null;
  const showPreview = preview?.ok && !/^[\d.]+$/.test(expression);
  const missing = done ? 0 : openParentheses(expression);
  const keys = mode === "videnskabelig" ? [...SCIENTIFIC_KEYS, ...STANDARD_KEYS] : STANDARD_KEYS;

  return (
    <div ref={root} className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap gap-3">
          <Segmented<Mode>
            label="Tilstand"
            hideLabel
            value={mode}
            onChange={setMode}
            options={[
              { value: "standard", label: "Standard" },
              { value: "videnskabelig", label: "Videnskabelig" },
            ]}
            className="min-w-0 flex-1"
          />
          {mode === "videnskabelig" && (
            <Segmented<AngleMode>
              label="Vinkelenhed"
              hideLabel
              value={angle}
              onChange={(value) => {
                setAngle(value);
                setDone(null);
              }}
              options={[
                { value: "deg", label: "Grader" },
                { value: "rad", label: "Radianer" },
              ]}
              className="min-w-0 flex-1"
            />
          )}
        </div>

        <output
          aria-label="Lommeregnerens display"
          className="block rounded-lg border border-line bg-surface px-4 py-3 text-right shadow-raised"
        >
          <span className="block min-h-6 truncate text-[0.9375rem] text-ink-3" data-calc-secondary="">
            {error ? (
              <span className="text-bad">{error}</span>
            ) : done ? (
              `${formatExpression(done.expression)} =`
            ) : showPreview && preview?.ok ? (
              `= ${formatResult(preview.value)}`
            ) : (
              " "
            )}
          </span>
          <span
            data-result-value=""
            className="mt-1 block overflow-x-auto whitespace-nowrap text-[2.25rem] font-semibold leading-tight tracking-tight text-ink tabular-nums sm:text-[2.5rem]"
          >
            {done ? formatResult(done.value) : expression === "" ? "0" : formatExpression(expression)}
            {missing > 0 && <span className="text-ink-3">{")".repeat(missing)}</span>}
          </span>
        </output>
        <p aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </p>

        <div
          className={`mt-3 grid grid-cols-4 gap-2 ${mode === "videnskabelig" ? "[&>button:nth-child(-n+12)]:min-h-12 [&>button:nth-child(-n+12)]:text-base" : ""}`}
          role="group"
          aria-label="Taster"
        >
          {keys.map((key) => (
            <button
              key={key.label}
              type="button"
              aria-label={key.aria}
              onClick={() => press(key)}
              className={`min-h-14 rounded-md text-xl font-medium tabular-nums transition-colors ${keyClass[key.kind ?? "digit"]} ${key.wide ? "col-span-2" : ""}`}
            >
              {key.label}
            </button>
          ))}
        </div>

        {done && (
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyResultButton text={formatResult(done.value)} />
          </div>
        )}
        <p className="mt-3 hidden text-sm text-ink-3 lg:block">
          Tastatur: tal, + − * / ^ % ( ), Enter giver resultatet, Backspace sletter, Esc rydder. S, C og T giver sin, cos
          og tan, L er ln, G er log, R er kvadratrod og P er π.
        </p>
      </div>

      <section aria-labelledby="lommeregner-historik" className="min-w-0">
        <div className="flex items-center justify-between gap-3">
          <h2 id="lommeregner-historik" className="text-lg font-semibold text-ink">
            Historik
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="min-h-11 rounded-md px-3 text-[0.9375rem] font-medium text-accent hover:bg-surface-2"
            >
              Ryd historik
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="mt-2 text-[0.9375rem] text-ink-3">
            Dine udregninger står her, til du lukker siden. Intet bliver gemt.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-surface">
            {history.map((item, index) => (
              <li key={`${index}-${item.expression}`}>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setDone(null);
                    setExpression(resultToExpression(item.value));
                  }}
                  className="flex min-h-12 w-full flex-col items-end px-4 py-2 text-right hover:bg-surface-2"
                  aria-label={`Brug ${formatResult(item.value)} fra ${formatExpression(item.expression)}`}
                >
                  <span className="max-w-full truncate text-sm text-ink-3">{formatExpression(item.expression)} =</span>
                  <span className="text-lg font-medium text-ink tabular-nums">{formatResult(item.value)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
