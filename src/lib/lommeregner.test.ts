import { describe, expect, test } from "vitest";
import {
  evaluateExpression,
  formatExpression,
  formatResult,
  LOMMEREGNER_FAKTA,
  openParentheses,
  resultToExpression,
  roundSignificant,
} from "./lommeregner";

function value(input: string, mode: "deg" | "rad" = "deg"): number {
  const result = evaluateExpression(input, mode);
  if (!result.ok) throw new Error(`${input}: ${result.error}`);
  return result.value;
}

function shown(input: string, mode: "deg" | "rad" = "deg"): string {
  return formatResult(value(input, mode));
}

describe("præcedens", () => {
  test.each([
    ["2+3*4", 14],
    ["(2+3)*4", 20],
    ["10-4-3", 3], // left associative, not 10-(4-3) = 9
    ["100/10/5", 2], // left associative, not 100/(10/5) = 50
    ["2^3^2", 512], // right associative, not (2^3)^2 = 64
    ["2*3^2", 18],
    ["-2^2", -4], // unary minus binds looser than the power
    ["(-2)^2", 4],
    ["2^-1", 0.5],
    ["2--3", 5],
    ["-(3+4)", -7],
    ["+5", 5],
    ["8/2*4", 16], // not 8/(2*4) = 1
  ])("%s = %d", (input, expected) => {
    expect(value(input)).toBe(expected);
  });
});

describe("parenteser og implicit gange", () => {
  test.each([
    ["((1+2)*(3+4))", 21],
    ["2(3+4)", 14],
    ["(1+1)(2+3)", 10],
    ["3π", 3 * Math.PI],
    ["2pi", 2 * Math.PI],
    ["2e", 2 * Math.E],
  ])("%s", (input, expected) => {
    expect(value(input)).toBeCloseTo(expected, 12);
  });

  test("lukker manglende slutparenteser til sidst", () => {
    expect(value("(2+3")).toBe(5);
    expect(value("sin(30")).toBe(0.5);
    expect(value("((1+1")).toBe(2);
  });

  test("tæller åbne parenteser til visningen", () => {
    expect(openParentheses("((1+2)")).toBe(1);
    expect(openParentheses("sin(30)")).toBe(0);
  });
});

describe("unære fortegn", () => {
  test.each([
    ["-5+3", -2],
    ["3*-2", -6],
    ["-(-4)", 4],
    ["---1", -1],
    ["5-+2", 3],
  ])("%s = %d", (input, expected) => {
    expect(value(input)).toBe(expected);
  });
});

describe("procent", () => {
  test.each([
    ["50%", 0.5],
    ["200+10%", 220], // the pocket-calculator rule: 10 % of 200 is added
    ["200-10%", 180],
    ["200*10%", 20],
    ["200/50%", 400],
    ["10%*200", 20],
    ["200+-10%", 180],
    ["(100+100)+10%", 220],
  ])("%s = %d", (input, expected) => {
    expect(value(input)).toBeCloseTo(expected, 12);
  });

  test("procent efter et produkt er ikke af venstre side", () => {
    // 2*10% is 0,2, so 100 + 0,2. A buggy "always of the left" rule gives 120.
    expect(value("100+2*10%")).toBeCloseTo(100.2, 12);
  });
});

describe("funktioner og vinkler", () => {
  test("grader", () => {
    expect(value("sin(30)")).toBe(0.5);
    expect(value("cos(60)")).toBeCloseTo(0.5, 15);
    expect(value("tan(45)")).toBeCloseTo(1, 15);
    expect(value("sin(180)")).toBe(0);
    expect(value("cos(90)")).toBe(0);
    expect(value("asin(1)")).toBe(90);
    expect(value("atan(1)")).toBeCloseTo(45, 12);
  });

  test("radianer giver andre tal end grader", () => {
    expect(value("sin(30)", "rad")).toBeCloseTo(Math.sin(30), 15);
    expect(value("sin(π/2)", "rad")).toBe(1);
    expect(value("sin(π)", "rad")).toBe(0);
    expect(value("asin(1)", "rad")).toBeCloseTo(Math.PI / 2, 15);
  });

  test("log, ln, rod og potens", () => {
    expect(value("log(1000)")).toBe(3);
    expect(value("ln(e)")).toBe(1);
    expect(value("√9")).toBe(3);
    expect(value("√(16)+1")).toBe(5);
    expect(value("sqrt(2)^2")).toBeCloseTo(2, 14);
    expect(value("2√9")).toBe(6);
    expect(value("27^(1/3)")).toBeCloseTo(3, 14);
  });

  test("funktion uden parentes tager næste tal", () => {
    expect(value("sin 30")).toBe(0.5);
    expect(value("√4^2")).toBe(4); // (√4)^2
  });

  test("danske og typografiske tegn", () => {
    expect(value("6×7")).toBe(42);
    expect(value("84÷2")).toBe(42);
    expect(value("50−8")).toBe(42);
    expect(value("4,2*10")).toBe(42);
  });

  test("videnskabelig notation med stort E", () => {
    expect(value("1E3")).toBe(1000);
    expect(value("2,5E-2")).toBe(0.025);
  });
});

describe("fejlinput giver fejl, ikke crash", () => {
  test.each([
    "",
    "   ",
    "2+",
    "*3",
    "(",
    "()",
    "2)",
    "1,2,3",
    "1..2",
    "2 3",
    "abc",
    "sin",
    "5/0",
    "5/(3-3)",
    "√(-4)",
    "log(0)",
    "ln(-1)",
    "asin(2)",
    "tan(90)",
    "tan(270)",
    "(-8)^(1/3)",
    "10^400",
    "2^^3",
    "#",
    "alert(1)",
    "constructor",
  ])("%j", (input) => {
    const result = evaluateExpression(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(3);
  });

  test("√-4 giver samme fejl som √(-4), og fortegn efter en funktion virker", () => {
    const withParens = evaluateExpression("√(-4)");
    expect(evaluateExpression("√-4")).toEqual(withParens);
    expect(evaluateExpression("sqrt-4")).toEqual(withParens);
    expect(value("sin-30")).toBeCloseTo(-0.5, 12);
    expect(value("√+9")).toBe(3);
  });

  test("2E uden cifre i eksponenten er en fejl, ikke 2·e", () => {
    expect(evaluateExpression("2E")).toEqual({ ok: false, error: "Et tal mangler cifre" });
    expect(evaluateExpression("2E+")).toEqual({ ok: false, error: "Et tal mangler cifre" });
    expect(value("2E3")).toBe(2000);
    expect(value("2e")).toBeCloseTo(2 * Math.E, 12);
  });

  test("for dyb indlejring og for lang tekst", () => {
    const deep = "(".repeat(LOMMEREGNER_FAKTA.maksDybde + 5) + "1";
    expect(evaluateExpression(deep).ok).toBe(false);
    const signs = "-".repeat(LOMMEREGNER_FAKTA.maksDybde + 5) + "1";
    expect(evaluateExpression(signs).ok).toBe(false);
    expect(evaluateExpression("1+".repeat(300) + "1").ok).toBe(false);
  });

  test("tåler ikke-strenge", () => {
    expect(evaluateExpression(undefined as unknown as string).ok).toBe(false);
  });
});

describe("visning", () => {
  test("0,1 + 0,2 vises som 0,3", () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    expect(shown("0,1+0,2")).toBe("0,3");
    expect(shown("1-0,9")).toBe("0,1");
    expect(shown("0,1*3")).toBe("0,3");
  });

  test("rundet til 12 betydende cifre", () => {
    expect(roundSignificant(2 / 3)).toBe(0.666666666667);
    expect(shown("2/3")).toBe("0,666666666667");
    expect(shown("1/3*3")).toBe("1");
  });

  test("dansk format med tusindtalspunktum og minus", () => {
    expect(shown("1234567,5")).toBe("1.234.567,5");
    expect(shown("-1500")).toBe("−1.500");
    expect(shown("0-0")).toBe("0");
  });

  test("store heltal vises med alle cifre, ikke med opdigtede nuller", () => {
    expect(shown("1234567*1234567")).toBe("1.524.155.677.489");
    expect(shown("123456789012345")).toBe("123.456.789.012.345");
    expect(roundSignificant(1524155677489)).toBe(1524155677489);
    // Videre regning arver ikke en afskåret værdi.
    expect(value(`${resultToExpression(value("1234567*1234567"))}+1`)).toBe(1524155677490);
  });

  test("store tal med decimaler får E-notation i stedet for falske nuller", () => {
    expect(shown("1234567890123,5")).toBe("1,23456789012E12");
    expect(shown("123456789012,5")).toBe("123.456.789.013");
  });

  test("E-notation for meget store og små tal", () => {
    expect(shown("10^20")).toBe("1E20");
    expect(shown("1,5*10^20")).toBe("1,5E20");
    expect(shown("10^-12")).toBe("1E-12");
    expect(shown("-2*10^15")).toBe("−2E15");
  });

  test("resultatet kan genbruges som starten på et nyt regnestykke", () => {
    for (const input of ["0,1+0,2", "-7", "10^20", "1/3", "-2*10^-12"]) {
      const v = value(input);
      expect(value(resultToExpression(v))).toBe(roundSignificant(v));
    }
    expect(value(`${resultToExpression(value("-7"))}^2`)).toBe(49);
  });

  test("udtrykket vises med danske tegn", () => {
    expect(formatExpression("1.5*2/3-sqrt(4)+pi")).toBe("1,5×2÷3−√(4)+π");
  });
});
