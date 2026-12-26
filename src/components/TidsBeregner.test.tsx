import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import TidsBeregner from "./TidsBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { decodeCalculationState, encodeCalculationState } from "@/lib/calculation-state";
import { getDomainConfig } from "@/lib/domain-config";

vi.mock("@/lib/analytics", () => ({
  trackCalculation: vi.fn(),
  initScrollDepthTracking: vi.fn(() => () => {}),
  trackShare: vi.fn(),
  trackResultCopied: vi.fn(),
  trackAffiliateClick: vi.fn(),
}));

const domainConfig = getDomainConfig("localhost");

function renderTids(locale: "da" | "se") {
  const config = locale === "se" ? getDomainConfig("beraknare.se") : domainConfig;

  return render(
    <LocaleProvider locale={locale} domainConfig={config}>
      <TidsBeregner />
    </LocaleProvider>,
  );
}

describe("TidsBeregner", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/tidsberegner");
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  test.each([
    ["da", "Del beregning", "Link til beregning", "7t 30m"],
    ["se", "Dela beräkning", "Länk till beräkning", "7h 30m"],
  ] as const)(
    "indlæser og deler danske og svenske URL-state uden dobbelt midnat",
    async (locale, shareButton, linkLabel, result) => {
      const inputs = {
        startTid: "22:00",
        slutTid: "06:00",
        startDato: "2026-09-25",
        slutDato: "2026-09-26",
        fratraekPause: 30,
      };
      const encoded = encodeCalculationState({
        type: "tidsberegner",
        inputs,
        timestamp: 1700000000000,
      });
      window.history.replaceState({}, "", `/tidsberegner?s=${encoded}`);

      const firstRender = renderTids(locale);

      await waitFor(() => {
        const timeInputs = firstRender.container.querySelectorAll<HTMLInputElement>('input[type="time"]');
        const dateInputs = firstRender.container.querySelectorAll<HTMLInputElement>('input[type="date"]');
        expect(timeInputs[0]).toHaveValue("22:00");
        expect(timeInputs[1]).toHaveValue("06:00");
        expect(dateInputs[0]).toHaveValue("2026-09-25");
        expect(dateInputs[1]).toHaveValue("2026-09-26");
      });
      expect(firstRender.container.querySelector("[data-result-value]")?.textContent).toBe(result);

      fireEvent.click(screen.getByRole("button", { name: shareButton }));
      const shareUrl = screen.getByLabelText(linkLabel).getAttribute("value") ?? "";
      const sharedEncoded = new URL(shareUrl).searchParams.get("s") ?? "";
      const sharedState = decodeCalculationState(sharedEncoded);

      expect(sharedState?.inputs).toEqual(inputs);
      firstRender.unmount();

      window.history.replaceState({}, "", `/tidsberegner?s=${sharedEncoded}`);
      const secondRender = renderTids(locale);

      await waitFor(() => {
        const timeInputs = secondRender.container.querySelectorAll<HTMLInputElement>('input[type="time"]');
        const dateInputs = secondRender.container.querySelectorAll<HTMLInputElement>('input[type="date"]');
        const pauseInput = secondRender.container.querySelector<HTMLInputElement>('#tid-fratraek-pause');
        expect(timeInputs[0]).toHaveValue("22:00");
        expect(timeInputs[1]).toHaveValue("06:00");
        expect(dateInputs[0]).toHaveValue("2026-09-25");
        expect(dateInputs[1]).toHaveValue("2026-09-26");
        expect(pauseInput).toHaveValue("30");
      });
      expect(secondRender.container.querySelector("[data-result-value]")?.textContent).toBe(result);
    },
  );
});

describe("TidsBeregner explains the result", () => {
  beforeEach(() => window.history.replaceState({}, "", "/tidsberegner"));
  afterEach(() => cleanup());

  const set = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const card = () => screen.getByRole("region", { name: "Tid i alt" });

  test("shows the time before and after the break", () => {
    renderTids("da");
    set(/Starttidspunkt/, "08:00");
    set(/Sluttidspunkt/, "16:30");
    set(/Fratræk pause/, "45");
    expect(card()).toHaveTextContent("Fra 08:00 til 16:30 er der 8 timer og 30 minutter.");
    expect(card()).toHaveTextContent("Minus 45 minutters pause bliver det 7 timer og 45 minutter.");
  });

  test("says that a shift past midnight ends the next day", () => {
    renderTids("da");
    set(/Starttidspunkt/, "22:00");
    set(/Sluttidspunkt/, "06:00");
    expect(card()).toHaveTextContent("Sluttidspunktet er regnet som næste dag.");
  });

  test("does not call the end the next day when the dates span several days", () => {
    renderTids("da");
    set(/Startdato/, "2026-12-01");
    set(/Slutdato/, "2026-12-04");
    set(/Starttidspunkt/, "22:00");
    set(/Sluttidspunkt/, "06:00");
    expect(card()).not.toHaveTextContent("næste dag");
  });

  test("says that the end is the next day when both dates are the same", () => {
    renderTids("da");
    set(/Startdato/, "2026-12-01");
    set(/Slutdato/, "2026-12-01");
    set(/Starttidspunkt/, "22:00");
    set(/Sluttidspunkt/, "06:00");
    expect(card()).toHaveTextContent("Fra 22:00 til 06:00 er der 8 timer. Sluttidspunktet er regnet som næste dag.");
  });

  test("names the dates when the interval spans several days", () => {
    renderTids("da");
    set(/Startdato/, "2026-12-01");
    set(/Slutdato/, "2026-12-04");
    set(/Starttidspunkt/, "08:00");
    set(/Sluttidspunkt/, "16:00");
    expect(card()).toHaveTextContent("Fra 1/12 2026 kl. 08:00 til 4/12 2026 kl. 16:00 er der 80 timer.");
  });

  test("explains a break that is longer than the interval", () => {
    renderTids("da");
    set(/Starttidspunkt/, "09:00");
    set(/Sluttidspunkt/, "09:30");
    set(/Fratræk pause/, "60");
    expect(card()).toHaveTextContent("Pausen er længere end tidsrummet");
  });

  test("explains a missing result instead of hiding the card", () => {
    renderTids("da");
    set(/Startdato/, "2026-12-05");
    set(/Slutdato/, "2026-12-01");
    expect(card()).toHaveTextContent("Slutdatoen ligger før startdatoen");
    expect(card().querySelector("[data-result-value]")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Nulstil/ }));
    expect(card().querySelector("[data-result-value]")).toHaveTextContent("8t 0m");
  });

  test("tells the user when only one date is filled in", () => {
    renderTids("da");
    set(/Startdato/, "2026-12-05");
    expect(screen.getByText(/Du har kun valgt én dato/)).toBeInTheDocument();
  });

  test("an example clears dates left from an earlier calculation", () => {
    renderTids("da");
    set(/Startdato/, "2026-12-01");
    set(/Slutdato/, "2026-12-04");
    fireEvent.click(screen.getByRole("button", { name: /Nattevagt/ }));
    expect(card().querySelector("[data-result-value]")).toHaveTextContent("7t 30m");
  });
});
