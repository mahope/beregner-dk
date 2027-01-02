import { act, render, screen } from "@testing-library/react";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { AarIndhold } from "./AarIndhold";
import { FAQ } from "./FAQ";
import { LocaleProvider } from "./LocaleProvider";
import { ContentSection, FaqSection } from "./shell/CalculatorShell";
import { AarVaelger } from "./ui/AarVaelger";

const VALG = [2026, 2027] as const;

function Side() {
  const [aar, setAar] = useState(2027);
  return (
    <>
      <AarVaelger aar={aar} valg={VALG} onChange={setAar} />
      <AarIndhold standardAar={2027} valg={VALG}>
        {(a) => <p data-testid="tekst">Satser for {a}</p>}
      </AarIndhold>
    </>
  );
}

function SideMedFaq() {
  const [aar, setAar] = useState(2027);
  return (
    <>
      <AarVaelger aar={aar} valg={VALG} onChange={setAar} />
      <AarIndhold standardAar={2027} valg={VALG}>
        {(a) => (
          <>
            <ContentSection title={`Satser ${a}`}>Indhold {a}</ContentSection>
            <FaqSection
              items={[
                { question: `Hvad er satsen i ${a}?`, answer: `Svar ${a}` },
                { question: "Hvad er en sats?", answer: "Et beløb" },
              ]}
            />
          </>
        )}
      </AarIndhold>
    </>
  );
}

function SideMedForskudtFaq() {
  const [aar, setAar] = useState(2027);
  const items = [
    ...(aar === 2027 ? [{ question: "Hvad er nyt i 2027?", answer: "Nyt" }] : []),
    { question: "Hvilke renter?", answer: "Svar om renter" },
    { question: "Hvornår?", answer: "Svar om tid" },
  ];
  return (
    <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
      <AarVaelger aar={aar} valg={VALG} onChange={setAar} />
      <FAQ items={items} />
    </LocaleProvider>
  );
}

const soegning = () => window.location.search;

describe("AarIndhold follows AarVaelger", () => {
  afterEach(() => {
    window.history.replaceState({}, "", "/");
  });

  test("the HTML only holds the default year", () => {
    const html = renderToString(<Side />).replaceAll("<!-- -->", "");
    expect(html).toContain("Satser for 2027");
    expect(html).not.toContain("Satser for 2026");
  });

  test("choosing 2026 changes the copy and the address, and back again", () => {
    window.history.replaceState({}, "", "/rentefradrag?utm_source=x#faq");
    render(<Side />);
    expect(screen.getByTestId("tekst").textContent).toBe("Satser for 2027");
    expect(soegning()).toBe("?utm_source=x");

    act(() => screen.getByRole("radio", { name: "2026" }).click());
    expect(screen.getByTestId("tekst").textContent).toBe("Satser for 2026");
    expect(soegning()).toBe("?utm_source=x&aar=2026");
    expect(window.location.hash).toBe("#faq");

    act(() => screen.getByRole("radio", { name: "2027" }).click());
    expect(screen.getByTestId("tekst").textContent).toBe("Satser for 2027");
    expect(soegning()).toBe("?utm_source=x");
  });

  test("a shared link opens both calculator and copy on that year", () => {
    window.history.replaceState({}, "", "/rentefradrag?aar=2026");
    render(<Side />);
    expect(screen.getByRole("radio", { name: "2026" })).toBeChecked();
    expect(screen.getByTestId("tekst").textContent).toBe("Satser for 2026");
    expect(soegning()).toBe("?aar=2026");
  });

  test("leaving the page resets the choice", () => {
    window.history.replaceState({}, "", "/rentefradrag?aar=2026");
    render(<Side />).unmount();
    window.history.replaceState({}, "", "/topskat");
    render(<Side />);
    expect(screen.getByTestId("tekst").textContent).toBe("Satser for 2027");
  });

  test("open sections and answers stay open when the year changes, and the change is announced", () => {
    const { container } = render(<SideMedFaq />);
    const details = () => [...container.querySelectorAll("details")];
    expect(screen.getByRole("status").textContent).toBe("");
    for (const i of [0, 2]) details()[i].open = true;

    act(() => screen.getByRole("radio", { name: "2026" }).click());
    expect(details().map((d) => d.open)).toEqual([true, false, true, false]);
    expect(details()[2].textContent).toContain("Svar 2026");
    expect(screen.getByRole("status").textContent).toContain("2026");
  });

  test("the same answer stays open when one year has an extra question before it", () => {
    render(<SideMedForskudtFaq />);
    act(() => screen.getByRole("button", { name: /Hvilke renter/ }).click());
    act(() => screen.getByRole("radio", { name: "2026" }).click());
    expect(screen.getByText("Svar om renter")).toBeInTheDocument();
    expect(screen.queryByText("Svar om tid")).toBeNull();
  });
});
