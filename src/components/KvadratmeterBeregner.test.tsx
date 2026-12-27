import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import KvadratmeterBeregner from "./KvadratmeterBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";

vi.mock("@/lib/analytics", () => ({
  trackCalculation: vi.fn(),
  initScrollDepthTracking: vi.fn(() => () => {}),
  trackShare: vi.fn(),
  trackResultCopied: vi.fn(),
  trackAffiliateClick: vi.fn(),
}));

function renderIn(locale: "da" | "se") {
  return render(
    <LocaleProvider locale={locale} domainConfig={getDomainConfig(locale === "se" ? "beraknare.se" : "localhost")}>
      <KvadratmeterBeregner />
    </LocaleProvider>,
  );
}

const areal = () => screen.getByRole("region", { name: "Areal" });
const set = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("KvadratmeterBeregner", () => {
  beforeEach(() => window.history.replaceState({}, "", "/kvadratmeter"));
  afterEach(() => cleanup());

  test("accepts Danish decimal commas and shows the calculation", () => {
    renderIn("da");
    set(/^Længde/, "4,5");
    set(/^Bredde/, "3,2");
    expect(areal().querySelector("[data-result-value]")).toHaveTextContent("14,4 m²");
    expect(areal()).toHaveTextContent("4,5 × 3,2 = 14,4 m²");
    expect(areal()).toHaveTextContent("15,4 meter");
  });

  test("keeps the decimals of the measurements in the calculation", () => {
    renderIn("da");
    set(/^Længde/, "1,234");
    set(/^Bredde/, "2");
    expect(areal()).toHaveTextContent("1,234 × 2 = 2,47 m²");
  });

  test("shows the total price in the result", () => {
    renderIn("da");
    set(/^Pris pr. m² \(valgfrit\)/, "250");
    expect(areal()).toHaveTextContent(/Samlet pris\s*20\.000/);
  });

  test("asks for the measurements when one is empty", () => {
    renderIn("da");
    set(/^Længde/, "");
    expect(areal().querySelector("[data-result-value]")).toBeNull();
    expect(areal()).toHaveTextContent("Skriv alle mål");
    expect(screen.getByLabelText(/^Længde/)).toHaveValue("");
  });

  test("marks the chosen shape for screen readers", () => {
    renderIn("da");
    fireEvent.click(screen.getByRole("button", { name: /Cirkel/ }));
    expect(screen.getByRole("button", { name: /Cirkel/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /Rektangel/ })).toHaveAttribute("aria-pressed", "false");
  });

  test("keeps the coverage field while it is empty or starts with 0", () => {
    renderIn("da");
    fireEvent.click(screen.getByRole("button", { name: /Maling/ }));
    set(/^Pris pr\. enhed/, "100");
    for (const vaerdi of ["", "0"]) {
      set(/^Dækning pr\. enhed/, vaerdi);
      expect(screen.getByLabelText(/^Dækning pr\. enhed/)).toBeInTheDocument();
      // A price per unit must not be multiplied by the area meanwhile.
      expect(screen.getByLabelText(/^Pris pr\. enhed/)).toBeInTheDocument();
      expect(screen.queryByText("Samlet pris")).toBeNull();
    }
    set(/^Dækning pr\. enhed/, "0,5");
    expect(screen.getByLabelText(/^Dækning pr\. enhed/)).toHaveValue("0,5");
    expect(document.body).toHaveTextContent(/176 liter/);
  });

  test("leaves the Swedish calculator as it was", () => {
    const { container } = renderIn("se");
    expect(container.querySelector("[data-result-value]")).toBeNull();
    expect(container.querySelector("#kvadratmeter-laengde")).toHaveAttribute("type", "number");
  });
});
