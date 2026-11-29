import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { getDomainConfig } from "@/lib/domain-config";
import { LocaleProvider } from "./LocaleProvider";
import LommeregnerBeregner from "./LommeregnerBeregner";

vi.mock("@/lib/analytics", () => ({ trackCalculation: vi.fn() }));

const domainConfig = getDomainConfig("localhost");

function renderCalc() {
  return render(
    <LocaleProvider locale="da" domainConfig={domainConfig}>
      <LommeregnerBeregner />
    </LocaleProvider>
  );
}

const display = () => document.querySelector("[data-result-value]")!.textContent;
const secondary = () => document.querySelector("[data-calc-secondary]")!.textContent;
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const type = (key: string) => fireEvent.keyDown(window, { key });

afterEach(cleanup);

describe("LommeregnerBeregner", () => {
  test("tasterne regner og viser dansk decimalkomma", () => {
    renderCalc();
    press("0");
    press("komma");
    press("1");
    press("plus");
    press("0");
    press("komma");
    press("2");
    expect(display()).toBe("0,1+0,2");
    expect(secondary()).toBe("= 0,3");
    press("er lig med");
    expect(display()).toBe("0,3");
    expect(secondary()).toBe("0,1+0,2 =");
  });

  test("tastaturet: tal, operatorer, Enter, Backspace og Esc", () => {
    renderCalc();
    for (const key of ["1", "2", "*", "3", "Backspace", "4"]) type(key);
    expect(display()).toBe("12×4");
    type("Enter");
    expect(display()).toBe("48");
    type("Escape");
    expect(display()).toBe("0");
  });

  test("tastaturet rører ikke andre felter på siden", () => {
    renderCalc();
    const input = document.createElement("input");
    document.body.appendChild(input);
    fireEvent.keyDown(input, { key: "5" });
    expect(display()).toBe("0");
    input.remove();
  });

  test("Enter på et link eller en summary uden for lommeregneren følger linket", () => {
    renderCalc();
    for (const key of ["2", "+", "3"]) type(key);
    const link = document.createElement("a");
    link.href = "/moms";
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    details.appendChild(summary);
    document.body.append(link, details);
    for (const element of [link, summary]) {
      const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
      element.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      fireEvent.keyDown(element, { key: "7" });
    }
    expect(display()).toBe("2+3");
    link.remove();
    details.remove();
    type("Enter");
    expect(display()).toBe("5");
  });

  test("tastaturet virker, når fokus står på en tast i lommeregneren", () => {
    renderCalc();
    const one = screen.getByRole("button", { name: "1" });
    fireEvent.keyDown(one, { key: "4" });
    expect(display()).toBe("4");
  });

  test("Ctrl+C bliver ikke til cos", () => {
    renderCalc();
    fireEvent.keyDown(window, { key: "c", ctrlKey: true });
    expect(display()).toBe("0");
  });

  test("en operator efter = regner videre med resultatet, et tal starter forfra", () => {
    renderCalc();
    for (const key of ["6", "*", "7", "Enter", "+", "8", "Enter"]) type(key);
    expect(display()).toBe("50");
    for (const key of ["9", "Enter"]) type(key);
    expect(display()).toBe("9");
  });

  test("fejl vises og læses op uden at siden går ned", () => {
    renderCalc();
    for (const key of ["5", "/", "0", "Enter"]) type(key);
    expect(secondary()).toBe("Division med 0 er ikke defineret");
    expect(screen.getByText("Division med 0 er ikke defineret", { selector: "p.sr-only" })).toBeInTheDocument();
    expect(display()).toBe("5÷0");
  });

  test("videnskabelig tilstand: sin i grader og radianer", () => {
    renderCalc();
    fireEvent.click(screen.getByLabelText("Videnskabelig"));
    press("sinus");
    press("3");
    press("0");
    press("er lig med");
    expect(display()).toBe("0,5");
    fireEvent.click(screen.getByLabelText("Radianer"));
    press("sinus");
    press("pi");
    press("højreparentes");
    press("er lig med");
    expect(display()).toBe("0");
  });

  test("historikken husker udregninger og kan genbruges", () => {
    renderCalc();
    for (const key of ["2", "+", "2", "Enter"]) type(key);
    for (const key of ["1", "0", "%", "Enter"]) type(key);
    const list = screen.getByRole("region", { name: "Historik" }).querySelector("ul")!;
    expect(within(list).getAllByRole("button")).toHaveLength(2);
    fireEvent.click(within(list).getByRole("button", { name: /^Brug 4 / }));
    expect(display()).toBe("4");
    fireEvent.click(screen.getByRole("button", { name: "Ryd historik" }));
    expect(screen.queryByRole("button", { name: /^Brug / })).toBeNull();
  });

  test("viser manglende slutparenteser som et hint", () => {
    renderCalc();
    for (const key of ["(", "2", "+", "3"]) type(key);
    expect(display()).toBe("(2+3)");
    type("Enter");
    expect(display()).toBe("5");
  });

  test("serverens HTML har ingen tilfældige eller tidsafhængige værdier", () => {
    const html = () =>
      renderToString(
        <LocaleProvider locale="da" domainConfig={domainConfig}>
          <LommeregnerBeregner />
        </LocaleProvider>
      );
    expect(html()).toBe(html());
  });
});
