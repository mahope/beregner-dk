import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import type { Locale } from "@/lib/i18n";
import OmPage, { generateMetadata } from "./page";

vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(),
  getCurrentDomainConfig: vi.fn(),
}));

function useLocale(locale: Locale) {
  vi.mocked(getLocale).mockResolvedValue(locale);
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale(locale));
}

async function renderOm(locale: Locale): Promise<string> {
  useLocale(locale);
  // prerender waits for the async Breadcrumbs inside the page.
  const { prelude } = await prerender(await OmPage());
  return new Response(prelude).text();
}

beforeEach(() => {
  vi.mocked(getLocale).mockReset();
  vi.mocked(getCurrentDomainConfig).mockReset();
});

describe("/om on the frozen Swedish site", () => {
  // The snapshot was written from the page before the Danish redesign, so it
  // proves the Swedish markup and metadata did not change with it.
  test("renders exactly the pre-redesign markup", async () => {
    expect(await renderOm("se")).toMatchSnapshot();
  });

  test("keeps the pre-redesign metadata", async () => {
    useLocale("se");
    expect(await generateMetadata()).toMatchSnapshot();
  });
});
