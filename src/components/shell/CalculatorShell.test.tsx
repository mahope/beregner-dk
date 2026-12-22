import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { type ReactNode, useState } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { LocaleProvider } from "@/components/LocaleProvider";
import { ResultCard } from "@/components/ui/ResultCard";
import { NumberInput } from "@/components/ui/NumberInput";
import { MAX_ADS_PER_CALCULATOR_PAGE } from "@/lib/ads";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { CalculatorArea, shouldShowStickyResult } from "./CalculatorArea";
import { CalculatorShell, ContentSection, NextCalculations, SourcesNote, formatVerifiedAt } from "./CalculatorShell";

vi.mock("next/navigation", () => ({ usePathname: () => "/bmi" }));

type IOCallback = (entries: Array<{ isIntersecting: boolean; boundingClientRect: { top: number } }>) => void;
let observers: IOCallback[] = [];

beforeEach(() => {
  observers = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: IOCallback) {
        observers.push(cb);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function scrollResult(inView: boolean, top = 900) {
  act(() => {
    for (const cb of observers) cb([{ isIntersecting: inView, boundingClientRect: { top } }]);
  });
}

function Doubler() {
  const [n, setN] = useState<number | null>(null);
  return (
    <>
      <NumberInput label="Tal" value={n} onValueChange={setN} />
      <ResultCard label="Det dobbelte" value={n === null ? null : String(n * 2)} unit="stk." />
    </>
  );
}

/** Like the top calculator on /tidsberegner: no start time, no result card. */
function TopTimeCalculator() {
  const [start, setStart] = useState("08:00");
  return (
    <div data-calculator="">
      <input aria-label="Starttid" value={start} onChange={(e) => setStart(e.target.value)} />
      {start && <ResultCard label="Tid i alt" value="8t 0m" />}
    </div>
  );
}

describe("shouldShowStickyResult", () => {
  const base = { interacted: true, hasResult: true, resultInView: false, editing: false };
  test("shows only after interaction, with a result that is off screen, while not typing", () => {
    expect(shouldShowStickyResult(base)).toBe(true);
    expect(shouldShowStickyResult({ ...base, interacted: false })).toBe(false);
    expect(shouldShowStickyResult({ ...base, hasResult: false })).toBe(false);
    expect(shouldShowStickyResult({ ...base, resultInView: true })).toBe(false);
    expect(shouldShowStickyResult({ ...base, editing: true })).toBe(false);
  });
});

describe("CalculatorArea sticky result bar", () => {
  test("stays hidden on first load even when the result is off screen", () => {
    render(
      <CalculatorArea>
        <ResultCard label="Resultat" value="42" />
      </CalculatorArea>,
    );
    scrollResult(false);
    expect(screen.queryByTestId("sticky-result")).toBeNull();
  });

  test("appears after a calculation once the result scrolls out of view, and hides while typing", () => {
    render(
      <CalculatorArea>
        <Doubler />
      </CalculatorArea>,
    );
    const input = screen.getByLabelText("Tal");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "4,5" } });
    scrollResult(false);
    // Keyboard open: no bar on top of it.
    expect(screen.queryByTestId("sticky-result")).toBeNull();

    fireEvent.blur(input);
    const bar = screen.getByTestId("sticky-result");
    expect(bar.textContent).toContain("Det dobbelte");
    expect(bar.textContent).toContain("9 stk.");

    scrollResult(true);
    expect(screen.queryByTestId("sticky-result")).toBeNull();
  });

  test("follows the calculator the user touched, not the one that mounted last", () => {
    // /tidsberegner: two calculators, both with a default result. Touching an
    // input in the top one must not surface the bottom one's result.
    render(
      <CalculatorArea>
        <section>
          <input aria-label="Startdato" />
          <ResultCard label="Varighed" value="8 timer" />
        </section>
        <section>
          <input aria-label="Klokken" />
          <ResultCard label="Klokken bliver" value="17:00" />
        </section>
      </CalculatorArea>,
    );
    fireEvent.change(screen.getByLabelText("Startdato"), { target: { value: "2026-11-28" } });
    scrollResult(false);
    expect(screen.getByTestId("sticky-result").textContent).toContain("8 timer");

    fireEvent.change(screen.getByLabelText("Klokken"), { target: { value: "9:00" } });
    scrollResult(false);
    expect(screen.getByTestId("sticky-result").textContent).toContain("17:00");
  });

  test("hides instead of showing a neighbour's result when the touched calculator loses its result", () => {
    // /tidsberegner: clearing the top start time removes the top result card.
    // The bar must not fall back to the bottom calculator's "17:00".
    render(
      <CalculatorArea>
        <TopTimeCalculator />
        <div data-calculator="">
          <input aria-label="Klokken" />
          <ResultCard label="Klokkeslættet bliver" value="17:00" />
        </div>
      </CalculatorArea>,
    );
    const start = screen.getByLabelText("Starttid");
    fireEvent.change(start, { target: { value: "09:00" } });
    scrollResult(false);
    expect(screen.getByTestId("sticky-result").textContent).toContain("8t 0m");

    fireEvent.change(start, { target: { value: "" } });
    scrollResult(false);
    expect(screen.queryByTestId("sticky-result")).toBeNull();

    // Using the bottom calculator still brings its own result.
    fireEvent.change(screen.getByLabelText("Klokken"), { target: { value: "9:00" } });
    scrollResult(false);
    expect(screen.getByTestId("sticky-result").textContent).toContain("17:00");
  });

  test("scrolls back to the result when tapped", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(
      <CalculatorArea>
        <Doubler />
      </CalculatorArea>,
    );
    const input = screen.getByLabelText("Tal");
    fireEvent.change(input, { target: { value: "2" } });
    scrollResult(false);
    fireEvent.click(screen.getByTestId("sticky-result"));
    expect(scrollIntoView).toHaveBeenCalled();
  });

  test("ResultCard announces changes and shows an empty state without a value", () => {
    render(<ResultCard label="Resultat" value={null} emptyText="Skriv et tal først." />);
    expect(screen.getByText("Skriv et tal først.").closest("[aria-live]")).toHaveAttribute("aria-live", "polite");
  });
});

describe("NextCalculations", () => {
  const items = [
    { href: "/bmi", title: "BMI", description: "Se dit BMI" },
    { href: "/kalorier", title: "Kalorier", description: "Dagligt behov" },
    { href: "/vaegttab", title: "Vægttab", description: "Underskud pr. dag" },
    { href: "/idealvaegt", title: "Idealvægt", description: "Ekstra" },
  ];

  test("renders exactly three contextual links under a 'Næste beregning' heading", () => {
    const html = renderToStaticMarkup(<NextCalculations items={items} />);
    expect(html).toContain("Næste beregning");
    expect(html.match(/data-next-calculation/g)).toHaveLength(3);
    expect(html).toContain('href="/kalorier"');
    expect(html).not.toContain('href="/idealvaegt"');
  });
});

describe("ad slots in the shell", () => {
  const shell = (content?: ReactNode) =>
    renderToStaticMarkup(
      <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
        <CalculatorShell
          title="BMI"
          next={[{ href: "/kalorier", title: "Kalorier", description: "Forbrænding" }]}
          content={content}
          sources={{ items: [{ label: "WHO", url: "https://www.who.int" }] }}
        >
          <p>Beregner og resultat</p>
        </CalculatorShell>
      </LocaleProvider>,
    );

  test("renders no slot while AdSense is off", () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "0");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", "1234567890");
    expect(shell(<p>Fagtekst</p>)).not.toContain("data-ad-slot");
  });

  test("puts one slot after the result and next calculations and one after the long content", () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "1");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", "1234567890");
    const html = shell(<p>Fagtekst</p>);
    expect(html.match(/data-ad-slot-reserved=/g)).toHaveLength(MAX_ADS_PER_CALCULATOR_PAGE);
    const result = html.indexOf('data-ad-slot-reserved="result"');
    const bottom = html.indexOf('data-ad-slot-reserved="bottom"');
    expect(html.indexOf("Beregner og resultat")).toBeLessThan(result);
    expect(html.indexOf("Næste beregning")).toBeLessThan(result);
    expect(result).toBeLessThan(html.indexOf("Fagtekst"));
    expect(html.indexOf("Fagtekst")).toBeLessThan(bottom);
    expect(bottom).toBeLessThan(html.indexOf("Kilder og senest kontrolleret"));
  });

  test("a page without long content gets only the slot after the result", () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "1");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", "1234567890");
    const html = shell();
    expect(html.match(/data-ad-slot-reserved=/g)).toHaveLength(1);
    expect(html).toContain('data-ad-slot-reserved="result"');
  });
});

describe("content and sources", () => {
  test("ContentSection keeps its content in the HTML while folded", () => {
    const html = renderToStaticMarkup(
      <ContentSection title="Sådan regner vi">
        <p>Fagtekst der skal kunne indekseres.</p>
      </ContentSection>,
    );
    expect(html).toMatch(/<details[^>]*>/);
    expect(html).not.toMatch(/<details[^>]*open/);
    expect(html).toContain("<h2");
    expect(html).toContain("Fagtekst der skal kunne indekseres.");
  });

  test("SourcesNote shows the verification date in Danish", () => {
    expect(formatVerifiedAt("2026-09-26")).toBe("26. september 2026");
    const html = renderToStaticMarkup(<SourcesNote verifiedAt="2026-09-26" items={[{ label: "borger.dk", url: "https://www.borger.dk" }]} />);
    expect(html).toContain("Kilder og senest kontrolleret");
    expect(html).toContain('dateTime="2026-09-26"');
  });
});
