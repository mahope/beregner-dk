import { act, render, screen } from "@testing-library/react";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { AarIndhold } from "./AarIndhold";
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
});
