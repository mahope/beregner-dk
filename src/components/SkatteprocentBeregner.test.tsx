import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import SkatteprocentBeregner from "./SkatteprocentBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";
import { kommunerFor, kommunerSnitFor } from "@/lib/kommuner";
import { satserFor } from "@/lib/satser";
import { beregnSkat } from "@/lib/skattefordeling";

vi.mock("@/lib/analytics", () => ({
  trackCalculation: vi.fn(),
  initScrollDepthTracking: vi.fn(() => () => {}),
  trackShare: vi.fn(),
  trackResultCopied: vi.fn(),
  trackAffiliateClick: vi.fn(),
}));

afterEach(cleanup);

const fmt = (n: number) => Math.round(n).toLocaleString("da-DK");
const fmtPct = (n: number) =>
  n.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Tax on the default input (500.000 kr. in København) with `aar`'s rates and table. */
function forventetSkat(aar: number) {
  const kbh = kommunerFor(aar).find((k) => k.navn === "København")!;
  return beregnSkat(
    { bruttoloen: 500_000, kommuneskat: kbh.kommuneskat / 100, kirkeskat: kbh.kirkeskat / 100 },
    satserFor(aar).skat,
  )!.samletSkat;
}

function vis(aar?: number) {
  window.history.replaceState({}, "", "/skatteprocent");
  render(
    <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
      <SkatteprocentBeregner standardAar={aar} />
    </LocaleProvider>,
  );
}

describe("SkatteprocentBeregner follows the rate year", () => {
  // The fixture only proves something if the two years give different numbers.
  test("2026 and 2027 give different tax and municipal means", () => {
    expect(fmt(forventetSkat(2027))).not.toBe(fmt(forventetSkat(2026)));
    expect(fmtPct(kommunerSnitFor(2027))).not.toBe(fmtPct(kommunerSnitFor(2026)));
  });

  test.each([2026, 2027])("shows the tax and municipal mean for %i", (aar) => {
    vis(aar);
    const andetAar = aar === 2026 ? 2027 : 2026;
    expect(screen.getAllByText(`${fmt(forventetSkat(aar))} kr.`, { exact: false }).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(`${fmt(forventetSkat(andetAar))} kr.`, { exact: false })).toHaveLength(0);
    expect(
      screen.getByText(`Danmarks gennemsnit er ${fmtPct(kommunerSnitFor(aar))} % i kommuneskat.`, { exact: false }),
    ).toBeInTheDocument();
  });

  test("defaults to 2026 for the frozen locale", () => {
    vis();
    expect(screen.getAllByText(`${fmt(forventetSkat(2026))} kr.`, { exact: false }).length).toBeGreaterThan(0);
  });
});
