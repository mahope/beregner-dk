import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { AffiliateBox } from "./AffiliateBox";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfigByLocale } from "@/lib/domain-config";

const navigation = vi.hoisted(() => ({ pathname: "/leasing" as string | null }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => navigation.pathname,
}));

const link = {
  name: "Partner",
  description: "Beskrivelse",
  url: "https://www.partner-ads.com/dk/klikbanner.php?partnerid=42553&bannerid=60068",
  cta: "Se tilbud",
};

// A prerendered page sees `/minberegner.dk/leasing` on the server and
// `/leasing` in the browser; both must give the same sub-id.
test.each(["/leasing", "/minberegner.dk/leasing"])("sub-id uden domænesegment (%s)", (sti) => {
  navigation.pathname = sti;
  const html = renderToString(
    <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
      <AffiliateBox title="Forsikring" links={[link]} placement="bilforsikring" />
    </LocaleProvider>,
  );
  expect(html).toContain("uid=mb.leasing.bilforsikring");
});
