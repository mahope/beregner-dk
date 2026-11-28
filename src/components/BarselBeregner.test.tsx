import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import BarselBeregner from "./BarselBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";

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
