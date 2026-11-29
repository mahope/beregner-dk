import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import BarselBeregner from "./BarselBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";

// 2027 has the same barsel weeks as 2026, so a year switch could not show a
// stale split. The mock gives 2027 two more weeks after birth (26 instead of
// 24) and a higher weekly maximum, so the split must follow the chosen year.
vi.mock("@/lib/satser", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/satser")>();
  return {
    ...original,
    satserFor: (aar: number) => {
      const satser = original.satserFor(aar);
      if (aar !== 2027) return satser;
      return {
        ...satser,
        barsel: { ...satser.barsel, afterBirthWeeks: 26, maxWeeklyRate: satser.barsel.maxWeeklyRate + 500 },
      };
    },
  };
});

vi.mock("@/lib/analytics", () => ({
  trackCalculation: vi.fn(),
  initScrollDepthTracking: vi.fn(() => () => {}),
  trackShare: vi.fn(),
  trackResultCopied: vi.fn(),
  trackAffiliateClick: vi.fn(),
}));

afterEach(cleanup);

describe("BarselBeregner Nulstil", () => {
  test("stays when a cleared income removes the result, and restores the other choices", () => {
    window.history.replaceState({}, "", "/barselsdagpenge");
    render(
      <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
        <BarselBeregner />
      </LocaleProvider>,
    );
    const far = screen.getByRole("button", { name: /Far\/medmor/ });
    fireEvent.click(far);
    expect(far).toHaveAttribute("aria-pressed", "true");

    const income = screen.getByLabelText(/Månedlig bruttoløn/);
    fireEvent.change(income, { target: { value: "35000" } });
    expect(screen.getAllByRole("button", { name: /Nulstil/ })).toHaveLength(1);

    fireEvent.change(income, { target: { value: "" } });
    const reset = screen.getAllByRole("button", { name: /Nulstil/ });
    expect(reset).toHaveLength(1);

    fireEvent.click(reset[0]);
    expect(screen.getByRole("button", { name: /^Mor$/ })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("BarselBeregner year switch", () => {
  test("the week split and planned weeks follow the chosen year", () => {
    window.history.replaceState({}, "", "/barselsdagpenge");
    render(
      <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
        <BarselBeregner standardAar={2026} valgbareAar={[2026, 2027]} />
      </LocaleProvider>,
    );
    fireEvent.change(screen.getByLabelText(/Månedlig bruttoløn/), { target: { value: "35000" } });

    // Mother in 2026: 4 weeks before birth + 24 after = 28.
    const fordeling = () =>
      screen.getByText(/Dine uger med barselsdagpenge/).closest("li")?.textContent ?? "";
    expect(fordeling()).toContain("28 uger");
    expect(fordeling()).toContain("4 uger før fødslen + 24 uger efter fødslen");
    expect(screen.getByText(/Planlagte ugers orlov:/).textContent).toContain("28 uger");
    expect(screen.getByText(/Vejledende beregning efter/).textContent).toContain("efter 2026-satser");

    fireEvent.click(screen.getByLabelText("2027"));

    // Mother in the mocked 2027: 4 + 26 = 30.
    expect(fordeling()).toContain("30 uger");
    expect(fordeling()).toContain("4 uger før fødslen + 26 uger efter fødslen");
    expect(screen.getByText(/Planlagte ugers orlov:/).textContent).toContain("30 uger");
    // The disclaimer names the chosen year, not a fixed 2026.
    expect(screen.getByText(/Vejledende beregning efter/).textContent).toContain("efter 2027-satser");
  });
});
