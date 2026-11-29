/**
 * Expression evaluator for /lommeregner.
 *
 * A hand-written recursive-descent parser: no `eval`, no `Function`, so a
 * pasted string can never run code. Every failure (bad syntax, division by
 * zero, a result outside the real numbers) comes back as `{ ok: false }` with
 * a Danish message; `evaluateExpression` never throws.
 *
 * Grammar, lowest precedence first:
 *
 *   expression := term (("+" | "-") term)*
 *   term       := unary (("*" | "/") unary | implicit unary)*
 *   unary      := ("-" | "+") unary | power
 *   power      := postfix ("^" unary)?          right associative: 2^3^2 = 2^9
 *   postfix    := primary "%"*
 *   primary    := number | constant | function argument | "√" argument
 *               | "(" expression ")"
 *   argument   := "(" expression ")" | postfix
 *
 * So -2^2 is -4 and 2^-1 is 0,5 (as on a scientific calculator), and implicit
 * multiplication (2π, 3(4), (1+1)(2)) binds like "*".
 *
 * Percent follows the pocket-calculator convention: "50%" is 0,5, but after
 * a plus or minus the percentage is of the left side, so "200+10%" is 220 and
 * "200-10%" is 180. "200*10%" is 20.
 *
 * Unclosed parentheses at the end are closed for the user ("sin(30" works);
 * an extra ")" is an error.
 */

export type AngleMode = "deg" | "rad";

export type EvaluationResult =
  | { ok: true; value: number }
  | { ok: false; error: string };

/** Facts the page text quotes, so the copy and the code cannot drift apart. */
export const LOMMEREGNER_FAKTA = {
  /** Results are rounded to this many significant digits before display. */
  signifikanteCifre: 12,
  /** A double carries 53 bits, about 15-17 significant decimal digits. */
  doubleBits: 53,
  /** Longest expression accepted, to keep parsing cheap. */
  maksLaengde: 500,
  /** Deepest nesting of parentheses and signs. */
  maksDybde: 100,
  verifiedAt: "2026-11-29",
  kilder: [
    {
      label: "MDN: Number.EPSILON og præcision i JavaScript-tal (IEEE 754)",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/EPSILON",
    },
    {
      label: "MDN: Operatorprioritet",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence",
    },
  ],
} as const;

export const FUNCTIONS = ["sin", "cos", "tan", "asin", "acos", "atan", "log", "ln", "sqrt"] as const;
export type FunctionName = (typeof FUNCTIONS)[number];

type Token =
  | { type: "num"; value: number }
  | { type: "const"; value: number }
  | { type: "func"; name: FunctionName }
  | { type: "op"; op: "+" | "-" | "*" | "/" | "^" | "%" | "√" }
  | { type: "lparen" }
  | { type: "rparen" };

class CalcError extends Error {}

const OPERATOR_ALIASES: Record<string, "+" | "-" | "*" | "/" | "^" | "%" | "√"> = {
  "+": "+",
  "-": "-",
  "−": "-",
  "–": "-",
  "*": "*",
  "×": "*",
  "·": "*",
  "/": "/",
  "÷": "/",
  ":": "/",
  "^": "^",
  "%": "%",
  "√": "√",
};

const WORD_ALIASES: Record<string, Token> = {
  pi: { type: "const", value: Math.PI },
  e: { type: "const", value: Math.E },
  sin: { type: "func", name: "sin" },
  cos: { type: "func", name: "cos" },
  tan: { type: "func", name: "tan" },
  asin: { type: "func", name: "asin" },
  acos: { type: "func", name: "acos" },
  atan: { type: "func", name: "atan" },
  log: { type: "func", name: "log" },
  lg: { type: "func", name: "log" },
  ln: { type: "func", name: "ln" },
  sqrt: { type: "func", name: "sqrt" },
  rod: { type: "func", name: "sqrt" },
};

const WORD_NAMES = Object.keys(WORD_ALIASES).sort((a, b) => b.length - a.length);

/**
 * Split an expression into tokens. "," and "." are both decimal points
 * (Danish keyboards give ",", the numpad gives "."). Scientific notation uses
 * a capital "E" only, so a lowercase "e" is always Euler's number.
 */
export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.,]/.test(ch)) {
      const match = /^(\d*[.,]?\d*)(E[+-]?\d+)?/.exec(input.slice(i));
      const raw = match?.[0] ?? "";
      const mantissa = match?.[1] ?? "";
      if (!/\d/.test(mantissa)) throw new CalcError("Et tal mangler cifre");
      const value = Number(raw.replace(",", "."));
      if (!Number.isFinite(value)) throw new CalcError("Tallet er for stort");
      tokens.push({ type: "num", value });
      i += raw.length;
      // "1,2,3" or "1.2.3": a second decimal point right after a number.
      if (/[.,]/.test(input[i] ?? "")) throw new CalcError("Et tal har to decimaltegn");
      // "2E" without digits is a broken E notation, not 2 × e.
      if (input[i] === "E") throw new CalcError("Et tal mangler cifre");
      continue;
    }
    if (ch === "π") {
      tokens.push({ type: "const", value: Math.PI });
      i++;
      continue;
    }
    if (ch === "(" || ch === "[") {
      tokens.push({ type: "lparen" });
      i++;
      continue;
    }
    if (ch === ")" || ch === "]") {
      tokens.push({ type: "rparen" });
      i++;
      continue;
    }
    if (OPERATOR_ALIASES[ch]) {
      tokens.push({ type: "op", op: OPERATOR_ALIASES[ch] });
      i++;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      // Longest known name first, so "pie" is π·e and "asin" is not a·sin.
      const letters = /^[a-zA-Z]+/.exec(input.slice(i))![0].toLowerCase();
      const word = WORD_NAMES.find((name) => letters.startsWith(name));
      if (!word) throw new CalcError(`Ukendt funktion: ${letters}`);
      tokens.push(WORD_ALIASES[word]);
      i += word.length;
      continue;
    }
    throw new CalcError(`Ugyldigt tegn: ${ch}`);
  }
  return tokens;
}

/** Anything that ends a value, so a following value means "multiply". */
function startsValue(token: Token | undefined): boolean {
  if (!token) return false;
  return (
    token.type === "num" ||
    token.type === "const" ||
    token.type === "func" ||
    token.type === "lparen" ||
    (token.type === "op" && token.op === "√")
  );
}

const DEG = Math.PI / 180;

/**
 * Trig noise: sin(π) is 1,2e-16 and sin(30°) is 0,49999999999999994 in
 * binary. Near-zero becomes 0, and 15 significant digits (below what a
 * double carries) make the textbook values exact, so sin(30°) = 0,5 can be
 * used in the next step without dragging the error along.
 */
function snap(value: number): number {
  return Math.abs(value) < 1e-15 ? 0 : Number(value.toPrecision(15));
}

function applyFunction(name: FunctionName, x: number, mode: AngleMode): number {
  switch (name) {
    case "sin":
      return snap(Math.sin(mode === "deg" ? x * DEG : x));
    case "cos":
      return snap(Math.cos(mode === "deg" ? x * DEG : x));
    case "tan": {
      if (mode === "deg" && Math.abs(((x % 180) + 180) % 180 - 90) < 1e-12) {
        throw new CalcError("tan er ikke defineret for 90° + n·180°");
      }
      return snap(Math.tan(mode === "deg" ? x * DEG : x));
    }
    case "asin":
    case "acos": {
      if (x < -1 || x > 1) throw new CalcError(`${name} er kun defineret fra -1 til 1`);
      const r = name === "asin" ? Math.asin(x) : Math.acos(x);
      return mode === "deg" ? r / DEG : r;
    }
    case "atan": {
      const r = Math.atan(x);
      return mode === "deg" ? r / DEG : r;
    }
    case "log":
    case "ln":
      if (x <= 0) throw new CalcError(`${name} er kun defineret for tal over 0`);
      return name === "log" ? Math.log10(x) : Math.log(x);
    case "sqrt":
      if (x < 0) throw new CalcError("Kvadratroden af et negativt tal er ikke et reelt tal");
      return Math.sqrt(x);
  }
}

interface Value {
  value: number;
  /** The value came from "n%" with nothing multiplied onto it. */
  percent: boolean;
}

class Parser {
  private pos = 0;
  private depth = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly mode: AngleMode
  ) {}

  parse(): number {
    if (this.tokens.length === 0) throw new CalcError("Skriv et regnestykke");
    const result = this.expression();
    if (this.pos < this.tokens.length) {
      const token = this.tokens[this.pos];
      throw new CalcError(token.type === "rparen" ? "For mange slutparenteser" : "Regnestykket er ufuldstændigt");
    }
    return result.value;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private isOp(op: string): boolean {
    const t = this.peek();
    return t?.type === "op" && t.op === op;
  }

  private enter() {
    if (++this.depth > LOMMEREGNER_FAKTA.maksDybde) throw new CalcError("Regnestykket er for dybt indlejret");
  }

  private leave() {
    this.depth--;
  }

  private expression(): Value {
    let left = this.term();
    while (this.isOp("+") || this.isOp("-")) {
      const op = (this.tokens[this.pos++] as { op: string }).op;
      const right = this.term();
      // "200+10%": the percentage is of the left side.
      const amount = right.percent ? left.value * right.value : right.value;
      left = { value: op === "+" ? left.value + amount : left.value - amount, percent: false };
    }
    return left;
  }

  private term(): Value {
    let left = this.unary();
    for (;;) {
      if (this.isOp("*") || this.isOp("/")) {
        const op = (this.tokens[this.pos++] as { op: string }).op;
        const right = this.unary();
        if (op === "/" && right.value === 0) throw new CalcError("Division med 0 er ikke defineret");
        left = { value: op === "*" ? left.value * right.value : left.value / right.value, percent: false };
      } else if (startsValue(this.peek()) && !(this.peek()?.type === "num" && this.tokens[this.pos - 1]?.type === "num")) {
        // Implicit multiplication (2π, 3(4)), but "2 3" stays an error.
        const right = this.unary();
        left = { value: left.value * right.value, percent: false };
      } else {
        return left;
      }
    }
  }

  private unary(): Value {
    if (this.isOp("-") || this.isOp("+")) {
      const negative = this.isOp("-");
      this.pos++;
      this.enter();
      const inner = this.unary();
      this.leave();
      return { value: negative ? -inner.value : inner.value, percent: inner.percent };
    }
    return this.power();
  }

  private power(): Value {
    const base = this.postfix();
    if (!this.isOp("^")) return base;
    this.pos++;
    this.enter();
    const exponent = this.unary();
    this.leave();
    const value = base.value ** exponent.value;
    if (Number.isNaN(value)) throw new CalcError("Resultatet er ikke et reelt tal");
    return { value, percent: false };
  }

  private postfix(): Value {
    let result = this.primary();
    while (this.isOp("%")) {
      this.pos++;
      result = { value: result.value / 100, percent: true };
    }
    return result;
  }

  private argument(): number {
    if (this.peek()?.type === "lparen") return this.primary().value;
    if (!this.peek()) throw new CalcError("En funktion mangler et tal");
    // A sign right after a function ("√-4", "sin-30") belongs to its number.
    if (this.isOp("-") || this.isOp("+")) {
      const negative = this.isOp("-");
      this.pos++;
      this.enter();
      const x = this.argument();
      this.leave();
      return negative ? -x : x;
    }
    return this.postfix().value;
  }

  private primary(): Value {
    const token = this.peek();
    if (!token) throw new CalcError("Regnestykket er ufuldstændigt");
    switch (token.type) {
      case "num":
      case "const":
        this.pos++;
        return { value: token.value, percent: false };
      case "func": {
        this.pos++;
        this.enter();
        const x = this.argument();
        this.leave();
        return { value: applyFunction(token.name, x, this.mode), percent: false };
      }
      case "lparen": {
        this.pos++;
        this.enter();
        if (this.peek()?.type === "rparen") throw new CalcError("Tomme parenteser");
        const inner = this.expression();
        this.leave();
        // A missing ")" at the very end is closed for the user.
        if (this.peek()?.type === "rparen") this.pos++;
        else if (this.peek()) throw new CalcError("En parentes mangler");
        return { value: inner.value, percent: false };
      }
      case "op":
        if (token.op === "√") {
          this.pos++;
          this.enter();
          const x = this.argument();
          this.leave();
          return { value: applyFunction("sqrt", x, this.mode), percent: false };
        }
        throw new CalcError("Regnestykket er ufuldstændigt");
      case "rparen":
        throw new CalcError("For mange slutparenteser");
    }
  }
}

/** Evaluate an expression. Never throws. */
export function evaluateExpression(input: string, mode: AngleMode = "deg"): EvaluationResult {
  if (typeof input !== "string") return { ok: false, error: "Skriv et regnestykke" };
  if (input.length > LOMMEREGNER_FAKTA.maksLaengde) return { ok: false, error: "Regnestykket er for langt" };
  try {
    const value = new Parser(tokenize(input), mode).parse();
    if (Number.isNaN(value)) return { ok: false, error: "Resultatet er ikke et reelt tal" };
    if (!Number.isFinite(value)) return { ok: false, error: "Resultatet er for stort" };
    return { ok: true, value: Object.is(value, -0) ? 0 : value };
  } catch (error) {
    if (error instanceof CalcError) return { ok: false, error: error.message };
    // A RangeError from a pathological input must not crash the page.
    return { ok: false, error: "Regnestykket kan ikke beregnes" };
  }
}

/**
 * Round to the display precision, so 0,1 + 0,2 shows 0,3 and not
 * 0,30000000000000004. Doubles carry 15-17 digits; 12 hides the noise of
 * binary fractions and still shows far more than any everyday sum needs.
 */
export function roundSignificant(value: number, digits: number = LOMMEREGNER_FAKTA.signifikanteCifre): number {
  if (value === 0 || !Number.isFinite(value)) return value;
  // Whole numbers a double holds exactly have no binary noise to hide, so
  // 1234567 × 1234567 keeps its last digits and later sums do not inherit a cut.
  if (Number.isSafeInteger(value)) return value;
  const rounded = Number(value.toPrecision(digits));
  return Object.is(rounded, -0) ? 0 : rounded;
}

const plainFormatter = new Intl.NumberFormat("da-DK", {
  maximumSignificantDigits: LOMMEREGNER_FAKTA.signifikanteCifre,
  useGrouping: true,
});

const integerFormatter = new Intl.NumberFormat("da-DK", {
  maximumFractionDigits: 0,
  useGrouping: true,
});

/**
 * The display text: Danish decimal comma and thousands points, and E
 * notation (with a comma) for very large or very small numbers. Plain
 * notation never shows a digit that is not real: exact whole numbers are
 * shown in full, and a rounded number from 10^12 up would end in made-up
 * zeros, so it gets E notation instead.
 */
export function formatResult(value: number): string {
  const rounded = roundSignificant(value);
  if (rounded === 0) return "0";
  const abs = Math.abs(rounded);
  const exact = Number.isSafeInteger(value);
  if (exact && abs < 1e15) return integerFormatter.format(rounded).replace("-", "−");
  if (abs >= 1e12 || abs < 1e-9) {
    const [mantissa, exponent] = rounded.toExponential(LOMMEREGNER_FAKTA.signifikanteCifre - 1).split("e");
    const trimmed = mantissa.replace(/\.?0+$/, "").replace(".", ",").replace("-", "−");
    return `${trimmed}E${Number(exponent)}`;
  }
  return plainFormatter.format(rounded).replace("-", "−");
}

/**
 * The machine text for a result, so it can start the next expression
 * ("Ans"). Uses the rounded value and a capital E, which the tokenizer reads.
 */
export function resultToExpression(value: number): string {
  const rounded = roundSignificant(value);
  const text = String(rounded).replace("e", "E");
  return rounded < 0 ? `(${text})` : text;
}

/**
 * How an expression is shown: decimal comma and the math signs. The machine
 * text keeps "." and "*", so the parser and the history agree.
 */
export function formatExpression(expression: string): string {
  return expression
    .replace(/\./g, ",")
    .replace(/\*/g, "×")
    .replace(/\//g, "÷")
    .replace(/-/g, "−")
    .replace(/sqrt/g, "√")
    .replace(/pi/g, "π");
}

/** Open parentheses not yet closed, for the hint in the display. */
export function openParentheses(expression: string): number {
  let open = 0;
  for (const ch of expression) {
    if (ch === "(") open++;
    else if (ch === ")") open = Math.max(0, open - 1);
  }
  return open;
}
