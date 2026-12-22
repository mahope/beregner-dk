import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import KoerselsgodtgoerelseBeregner from "./KoerselsgodtgoerelseBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";

// The amounts below are 2026 rates; the page opens on AKTIVT_AAR, which
// follows SATS_DATO (2027 from 1/12-2026), so the year is pinned here.
vi.mock("@/lib/aktivt-aar", () => ({ AKTIVT_AAR: 2026 }));

vi.mock("@/lib/analytics", () => ({
  trackCalculation: vi.fn(),
  initScrollDepthTracking: vi.fn(() => () => {}),
  trackShare: vi.fn(),
  trackResultCopied: vi.fn(),
  trackAffiliateClick: vi.fn(),
}));

const domainConfig = getDomainConfig("localhost");
const ui = (
  <LocaleProvider locale="da" domainConfig={domainConfig}>
    <KoerselsgodtgoerelseBeregner />
  </LocaleProvider>
);
const resultat = (c: HTMLElement) => c.querySelector("[data-result-value]")?.textContent?.replace(/\s+/g, " ").trim();

describe("KoerselsgodtgoerelseBeregner", () => {
  beforeEach(() => window.history.replaceState({}, "", "/koerselsgodtgoerelse"));
  afterEach(() => cleanup());

  test("standardberegning er i serverens HTML (50 km × 8 ture × 12 mdr. i 2026)", () => {
    const html = renderToString(ui);
    // 4.800 km × 3,94 kr. = 18.912 kr.
    expect(html).toContain("18.912");
  });

  test("skift til 2027 bruger den nye sats", () => {
    const { container } = render(ui);
    fireEvent.click(screen.getByRole("radio", { name: "2027" }));
    // 4.800 km × 4,13 kr. = 19.824 kr.
    expect(resultat(container)).toBe("19.824 kr.");
  });

  test("over 20.000 km bruges den lave sats og grænsemåneden nævnes", () => {
    const { container } = render(ui);
    fireEvent.change(screen.getByLabelText("Km pr. tur"), { target: { value: "250" } });
    fireEvent.change(screen.getByLabelText("Ture pr. måned"), { target: { value: "10" } });
    // 2026: 20.000 × 3,94 + 10.000 × 2,28 = 78.800 + 22.800
    expect(resultat(container)).toBe("101.600 kr.");
    expect(screen.getByText(/i måned 9/)).toBeInTheDocument();
  });

  test("cykel har sin egen sats og intet felt for km-grænsen", () => {
    const { container } = render(ui);
    fireEvent.click(screen.getByRole("radio", { name: "Cykel, knallert" }));
    // 4.800 km × 0,64 kr. = 3.072 kr.
    expect(resultat(container)).toBe("3.072 kr.");
    expect(screen.queryByLabelText(/Allerede godtgjort/)).not.toBeInTheDocument();
  });

  test("tomt km-felt giver ingen tal", () => {
    const { container } = render(ui);
    fireEvent.change(screen.getByLabelText("Km pr. tur"), { target: { value: "" } });
    expect(container.querySelector("[data-result-value]")).toBeNull();
  });
});
