import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import { kommunerSnitFor } from "@/lib/kommuner";
import { satserFor } from "@/lib/satser";
import SkatteprocentPage from "./page";

// The page must follow the shown year, not the 2026 file: from 1/12-2026 the
// rest of the site shows 2027.
vi.mock("@/lib/aktivt-aar", () => ({ AKTIVT_AAR: 2027 }));

const beregnerAar = vi.fn();
vi.mock("@/components/SkatteprocentBeregner", () => ({
  default: ({ standardAar: aar }: { standardAar?: number }) => {
    beregnerAar(aar);
    return <div>Værktøj</div>;
  },
}));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/components/FAQ", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/Sidebar", () => ({ default: () => null }));
vi.mock("@/components/StructuredData", () => ({
  CalculatorSchema: () => null,
  FAQSchema: () => null,
}));
vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(),
  getCurrentDomainConfig: vi.fn(),
}));

const kr = (n: number) => n.toLocaleString("da-DK", { maximumFractionDigits: 0 });
const pct = (n: number) =>
  n.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

describe("/skatteprocent follows AKTIVT_AAR", () => {
  beforeEach(() => {
    beregnerAar.mockClear();
    vi.mocked(getLocale).mockResolvedValue("da");
    vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale("da"));
  });

  const html = async () => renderToStaticMarkup(await SkatteprocentPage());

  test("prints the 2027 thresholds, mean and year, not 2026", async () => {
    const s26 = satserFor(2026).skat;
    const s27 = satserFor(2027).skat;
    // Fixture check: the years differ, so the assertions below can fail.
    expect(s27.mellemskatGraense).not.toBe(s26.mellemskatGraense);
    expect(pct(kommunerSnitFor(2027))).not.toBe(pct(kommunerSnitFor(2026)));

    const side = await html();
    expect(side).toContain(`${kr(s27.mellemskatGraense)} kr.`);
    expect(side).toContain(`${kr(s27.topskatGraense)} kr.`);
    expect(side).not.toContain(kr(s26.mellemskatGraense));
    expect(side).toContain(`${pct(kommunerSnitFor(2027))} %`);
    expect(side).toContain("2027-satserne");
    expect(side).not.toMatch(/2026-sats/);
    // 2027's threshold awaits the tax reform, so the page carries the notice.
    expect(side).toContain('data-foreloebig="skat.mellemskatGraense skat.bundskat"');
  });

  test("passes the shown year to the calculator", async () => {
    await html();
    expect(beregnerAar).toHaveBeenCalledWith(2027);
  });
});
