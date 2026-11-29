import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import CookiePolicy, { generateMetadata } from "@/app/[domain]/cookiepolitik/page";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import PrivacyPolicy from "./page";

vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(),
  getCurrentDomainConfig: vi.fn(),
}));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

test.each([
  ["da", "Cookieindstillinger"],
  ["se", "Cookieinställningar"],
] as const)("privatlivspolitikken på %s viser kun AdSense-afsnittet med flaget til", async (locale, settings) => {
  vi.mocked(getLocale).mockResolvedValue(locale);
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "0");
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", "1234567890");
  render(await PrivacyPolicy());
  expect(screen.queryByRole("heading", { name: "Google AdSense" })).not.toBeInTheDocument();

  if (locale === "da") expect(screen.queryByText(settings)).not.toBeInTheDocument();

  cleanup();
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "1");
  if (locale === "se") vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", undefined);
  render(await PrivacyPolicy());
  expect(screen.getByRole("heading", { name: "Google AdSense" })).toBeInTheDocument();
  expect(screen.getAllByText(settings, { selector: "strong" })[0]).toBeInTheDocument();
});

test.each([undefined, "", "footer"])("danske politikker skjuler AdSense med flaget til og slot %s", async (slot) => {
  vi.mocked(getLocale).mockResolvedValue("da");
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale("da"));
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "1");
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", slot);
  render(await PrivacyPolicy());
  render(await CookiePolicy());
  expect(screen.queryByText(/Google AdSense/)).not.toBeInTheDocument();
  expect(screen.queryByText("Cookieindstillinger")).not.toBeInTheDocument();
  expect((await generateMetadata()).description).not.toContain("Google AdSense");
});

test("den danske cookiepolitik omtaler kun AdSense med flaget til", async () => {
  vi.mocked(getLocale).mockResolvedValue("da");
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale("da"));
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "0");
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", "1234567890");
  render(await CookiePolicy());
  expect(screen.queryByText(/Google AdSense/)).not.toBeInTheDocument();
  expect(screen.queryByText("Cookieindstillinger")).not.toBeInTheDocument();
  expect((await generateMetadata()).description).not.toContain("Google AdSense");

  cleanup();
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "1");
  render(await CookiePolicy());
  expect(screen.getByRole("heading", { name: /Google AdSense/ })).toBeInTheDocument();
  expect(screen.getByText("Cookieindstillinger")).toBeInTheDocument();
  expect((await generateMetadata()).description).toContain("Google AdSense");
});

test("CVR-afsnittet (#cvr) vises kun på dansk med flaget til og linker til tilbagetrækning", async () => {
  vi.mocked(getLocale).mockResolvedValue("da");
  vi.stubEnv("NEXT_PUBLIC_MOMS_CVR", "0");
  render(await PrivacyPolicy());
  expect(screen.queryByRole("heading", { name: "CVR-nummer på momsberegneren" })).not.toBeInTheDocument();

  cleanup();
  vi.stubEnv("NEXT_PUBLIC_MOMS_CVR", "1");
  render(await PrivacyPolicy());
  expect(screen.getByRole("heading", { name: "CVR-nummer på momsberegneren" })).toHaveAttribute("id", "cvr");
  expect(screen.getByRole("link", { name: "Slet vores virksomheds netværk" })).toHaveAttribute(
    "href",
    "https://cvrradar.dk/slet-netvaerk",
  );
  // The analytics promise still stands next to the consent-based CVR field.
  expect(screen.getByText(/ingen IP-adresser, fingerprints eller device IDs/)).toBeInTheDocument();

  cleanup();
  vi.mocked(getLocale).mockResolvedValue("se");
  render(await PrivacyPolicy());
  expect(screen.queryByRole("heading", { name: "CVR-nummer på momsberegneren" })).not.toBeInTheDocument();
});
