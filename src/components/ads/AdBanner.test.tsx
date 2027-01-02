import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Home from "@/app/[domain]/page";
import BMIPage from "@/app/[domain]/bmi/page";
import TidsberegnerPage from "@/app/[domain]/tidsberegner/page";
import CookieConsent from "@/components/CookieConsent";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { LocaleProvider } from "@/components/LocaleProvider";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import type { Locale } from "@/lib/i18n";
import { AD_PREFERENCE_STORAGE_KEY, resetAdPreferenceForTests } from "@/lib/ad-preference";
import { AdSettingsButton, AdSlot, IDLE_TIMEOUT_MS, resetAdSenseScriptForTests } from "./AdBanner";
import { AdPreferenceToggle } from "./AdPreferenceToggle";

vi.mock("@/lib/get-locale", () => ({
  getLocale: vi.fn(),
  getCurrentDomainConfig: vi.fn(),
}));

const navigation = vi.hoisted(() => ({ pathname: "/bmi" as string | null }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => navigation.pathname,
}));

vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));

const analytics = vi.hoisted(() => ({ trackDa: vi.fn() }));
vi.mock("@/lib/analytics-da", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/analytics-da")>()),
  trackDa: analytics.trackDa,
}));

const consentKey = "mb_cookie_consent_v2";
const getScripts = () => document.querySelectorAll<HTMLScriptElement>('script[src*="pagead2.googlesyndication.com"]');
const reservedSlots = () => document.querySelectorAll("[data-ad-slot-reserved]");

type IdleCallback = () => void;
let idleCallbacks: Array<{ callback: IdleCallback; timeout?: number }> = [];

async function renderPage(Page: typeof TidsberegnerPage, locale: Locale = "da", pathname = "/tidsberegner") {
  navigation.pathname = pathname;
  const domainConfig = getDomainConfigByLocale(locale);
  vi.mocked(getLocale).mockResolvedValue(locale);
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(domainConfig);
  const page = await Page();
  const footer = await Footer();

  await act(async () => {
    render(
      <LocaleProvider locale={locale} domainConfig={domainConfig}>
        {page}
        {footer}
        <CookieConsent />
      </LocaleProvider>,
    );
  });
}

function runIdleCallbacks() {
  act(() => {
    for (const { callback } of idleCallbacks.splice(0)) callback();
  });
}

function expectNoAds() {
  expect(screen.queryByText("Annonce", { exact: true, selector: "p" })).not.toBeInTheDocument();
  expect(reservedSlots()).toHaveLength(0);
  expect(document.querySelector("[data-ad-slot]")).toBeNull();
  runIdleCallbacks();
  expect(getScripts()).toHaveLength(0);
}

beforeEach(() => {
  idleCallbacks = [];
  vi.stubGlobal("requestIdleCallback", (callback: IdleCallback, options?: { timeout?: number }) => {
    idleCallbacks.push({ callback, timeout: options?.timeout });
    return idleCallbacks.length;
  });
  vi.stubGlobal("cancelIdleCallback", () => {});
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "1");
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", "1234567890");
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  resetAdSenseScriptForTests();
  resetAdPreferenceForTests();
  for (const script of getScripts()) script.remove();
  delete window.adsbygoogle;
  delete window.googlefc;
  localStorage.removeItem(consentKey);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test.each([
  ["/bmi", BMIPage, "/bmi"],
  ["/tidsberegner", TidsberegnerPage, "/tidsberegner"],
] as const)("%s viser én reserveret plads uden vores eget samtykkebanner", async (_route, Page, path) => {
  await renderPage(Page, "da", path);

  expect(reservedSlots()).toHaveLength(1);
  expect(screen.getAllByText("Annonce", { exact: true, selector: "p" })).toHaveLength(1);
  expect(document.querySelectorAll('ins.adsbygoogle[data-ad-slot="1234567890"]')).toHaveLength(1);
  // Google's CMP asks for consent. Our own banner stays away on the Danish site.
  expect(screen.queryByRole("button", { name: "Accepter" })).not.toBeInTheDocument();
  expect(within(screen.getByRole("contentinfo")).queryByRole("button", { name: "Cookieindstillinger" })).toBeNull();
});

test("forsiden har ingen annoncepladser", async () => {
  await renderPage(Home, "da", "/");
  expectNoAds();
});

test("pladsen har fast reserveret højde pr. breakpoint i serverens HTML", () => {
  navigation.pathname = "/bmi";
  const html = renderToStaticMarkup(
    <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
      <AdSlot />
    </LocaleProvider>,
  );
  const slot = new DOMParser().parseFromString(html, "text/html").querySelector("[data-ad-slot-reserved]");
  expect(slot?.className).toMatch(/(^| )h-\[18rem\]( |$)/);
  expect(slot?.className).toMatch(/(^| )md:h-\[19rem\]( |$)/);
  expect(slot?.className).toContain("overflow-hidden");
  // The ad unit is fixed at 250 x 250, which fits inside both heights.
  const unit = slot?.querySelector<HTMLElement>("ins.adsbygoogle");
  expect(unit?.style.width).toBe("250px");
  expect(unit?.style.height).toBe("250px");
});

test("scriptet indsættes først, når browseren er ledig", async () => {
  await renderPage(BMIPage, "da", "/bmi");

  expect(getScripts()).toHaveLength(0);
  // The unit is queued, so the tag fills it as soon as it loads.
  expect(window.adsbygoogle).toHaveLength(1);
  expect(idleCallbacks).toHaveLength(1);
  expect(idleCallbacks[0].timeout).toBe(IDLE_TIMEOUT_MS);

  runIdleCallbacks();

  const scripts = getScripts();
  expect(scripts).toHaveLength(1);
  expect(scripts[0].async).toBe(true);
  expect(scripts[0].src).toContain("client=ca-pub-1902871361369866");
  expect(scripts[0].parentElement).toBe(document.head);
});

test.each(["scroll", "pointerdown", "keydown", "touchstart"] as const)(
  "scriptet indsættes ved første %s før browseren er ledig",
  async (type) => {
    await renderPage(BMIPage, "da", "/bmi");
    expect(getScripts()).toHaveLength(0);

    fireEvent(window, new Event(type));
    expect(getScripts()).toHaveLength(1);

    fireEvent(window, new Event(type));
    runIdleCallbacks();
    expect(getScripts()).toHaveLength(1);
  },
);

test("før load-hændelsen venter scriptet på load og derefter på ledig tid", async () => {
  const readyState = vi.spyOn(document, "readyState", "get").mockReturnValue("interactive");
  await renderPage(BMIPage, "da", "/bmi");
  expect(idleCallbacks).toHaveLength(0);

  readyState.mockReturnValue("complete");
  fireEvent(window, new Event("load"));
  expect(idleCallbacks).toHaveLength(1);
  expect(getScripts()).toHaveLength(0);

  runIdleCallbacks();
  expect(getScripts()).toHaveLength(1);
});

test("uden requestIdleCallback indlæses scriptet efter en timeout", async () => {
  vi.stubGlobal("requestIdleCallback", undefined);
  vi.useFakeTimers();
  try {
    await renderPage(BMIPage, "da", "/bmi");
    act(() => vi.advanceTimersByTime(IDLE_TIMEOUT_MS - 1));
    expect(getScripts()).toHaveLength(0);
    act(() => vi.advanceTimersByTime(1));
    expect(getScripts()).toHaveLength(1);
  } finally {
    vi.useRealTimers();
  }
});

test.each(["/embed/bmi", "/embed", "/privatlivspolitik", "/om/"])("%s viser aldrig annoncer", async (path) => {
  await renderPage(BMIPage, "da", path);
  expectNoAds();
});

test.each(["/embed/bmi", "/minberegner.dk/embed/bmi"])(
  "embed-ruter viser heller ikke linket til annonceindstillinger (%s)",
  (path) => {
    // The second form is what a prerendered page sees on the server.
    navigation.pathname = path;
    render(<AdSettingsButton label="Annonceindstillinger" />);
    expect(screen.queryByRole("button", { name: "Annonceindstillinger" })).toBeNull();
  },
);

test("det svenske domæne viser aldrig annoncer eller annonceindstillinger", async () => {
  await renderPage(TidsberegnerPage, "se", "/tidsberegner");
  expectNoAds();
  expect(within(screen.getByRole("contentinfo")).queryByRole("button", { name: "Annonceindstillinger" })).toBeNull();
});

test.each(["se", "no"] as const)("AdSlot er tom uden for det danske locale (%s)", (locale) => {
  navigation.pathname = "/kvadratmeter";
  const html = renderToStaticMarkup(
    <LocaleProvider locale={locale} domainConfig={getDomainConfigByLocale(locale)}>
      <AdSlot />
    </LocaleProvider>,
  );
  expect(html).toBe("");
  expect(renderToStaticMarkup(<AdSlot />)).toBe("");
});

test.each([
  ["0", "1234567890"],
  [undefined, "1234567890"],
  ["true", undefined],
  ["true", "footer"],
])("flag %s og slot %s fjerner alt", async (flag, slot) => {
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", flag);
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_RESULT", slot);
  await renderPage(BMIPage, "da", "/bmi");
  expectNoAds();
  expect(window.adsbygoogle).toBeUndefined();
  expect(idleCallbacks).toHaveLength(0);
  expect(within(screen.getByRole("contentinfo")).queryByRole("button", { name: "Annonceindstillinger" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Accepter" })).not.toBeInTheDocument();
});

test("en plads nederst bruger sin egen annonceenhed, når den er sat", () => {
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM", "9876543210");
  navigation.pathname = "/bmi";
  render(
    <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
      <AdSlot />
      <AdSlot position="bottom" />
    </LocaleProvider>,
  );
  expect(document.querySelector('[data-ad-slot-reserved="result"] ins')).toHaveAttribute("data-ad-slot", "1234567890");
  expect(document.querySelector('[data-ad-slot-reserved="bottom"] ins')).toHaveAttribute("data-ad-slot", "9876543210");
});

test("Annonceindstillinger i sidefoden åbner Googles samtykkemeddelelse igen", async () => {
  await renderPage(Home, "da", "/");
  expect(getScripts()).toHaveLength(0);

  fireEvent.click(within(screen.getByRole("contentinfo")).getByRole("button", { name: "Annonceindstillinger" }));

  // Pages without a slot load the tag on this click, so the CMP can open.
  expect(getScripts()).toHaveLength(1);
  const queue = window.googlefc?.callbackQueue;
  expect(queue).toHaveLength(1);
  const showRevocationMessage = vi.fn();
  window.googlefc = { ...window.googlefc, showRevocationMessage };
  queue?.[0].CONSENT_API_READY();
  expect(showRevocationMessage).toHaveBeenCalledOnce();
});

test("svensk samtykke kan stadig ændres fra sidefoden med flaget fra", async () => {
  const locale = "se";
  const settings = "Cookieinställningar";
  const accept = "Acceptera";
  const decline = "Avvisa";
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "0");
  await renderPage(TidsberegnerPage, locale);
  expectNoAds();

  fireEvent.click(screen.getByRole("button", { name: accept }));
  expect(JSON.parse(localStorage.getItem(consentKey) ?? "null")).toMatchObject({ accepted: true, version: 2 });
  expectNoAds();

  const trigger = within(screen.getByRole("contentinfo")).getByRole("button", { name: settings });
  fireEvent.click(trigger);
  expect(screen.getByRole("button", { name: decline })).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: decline }));
  expect(JSON.parse(localStorage.getItem(consentKey) ?? "null")).toMatchObject({ accepted: false, version: 2 });
  expect(trigger).toHaveFocus();
  expectNoAds();

  cleanup();
  await renderPage(TidsberegnerPage, locale);
  expect(screen.queryByRole("button", { name: accept })).not.toBeInTheDocument();
  fireEvent.click(within(screen.getByRole("contentinfo")).getByRole("button", { name: settings }));
  fireEvent.click(screen.getByRole("button", { name: accept }));
  expect(JSON.parse(localStorage.getItem(consentKey) ?? "null")).toMatchObject({ accepted: true, version: 2 });
  expectNoAds();
});

test("et svensk afslag erstatter tidligere samtykke selv med fuld lagerkvote", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    localStorage.setItem(consentKey, JSON.stringify({ date: Date.now(), accepted: true, version: 2 }));
    await renderPage(TidsberegnerPage, "se");
    const available = localStorage.getItem(consentKey)?.length ?? 0;
    const setItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key, value) {
      if (key === consentKey && value.length > available) {
        throw new DOMException("Storage quota exceeded", "QuotaExceededError");
      }
      setItem.call(this, key, value);
    });

    fireEvent.click(screen.getByRole("button", { name: "Cookieinställningar" }));
    fireEvent.click(screen.getByRole("button", { name: "Avvisa" }));

    expect(JSON.parse(localStorage.getItem(consentKey) ?? "null")).toMatchObject({ accepted: false });
    expectNoAds();
  } finally {
    vi.useRealTimers();
  }
});

describe("Skjul annoncer", () => {
  const footer = () => within(screen.getByRole("contentinfo"));
  const hideFor30Days = () =>
    localStorage.setItem(AD_PREFERENCE_STORAGE_KEY, JSON.stringify({ until: Date.now() + 24 * 60 * 60 * 1000 }));

  beforeEach(() => analytics.trackDa.mockClear());

  test("ved hydrering af serverens HTML vinder det gemte valg, før en annonce bestilles", async () => {
    navigation.pathname = "/bmi";
    const tree = (
      <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
        <AdSlot />
      </LocaleProvider>
    );
    // The server never knows the choice, so its HTML has the slot.
    const container = document.createElement("div");
    container.innerHTML = renderToString(tree);
    document.body.append(container);
    expect(container.querySelector("ins.adsbygoogle")).not.toBeNull();

    hideFor30Days();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, tree);
    });
    expect(container.querySelector("[data-ad-slot-reserved]")).toBeNull();
    expect(window.adsbygoogle).toBeUndefined();
    runIdleCallbacks();
    expect(getScripts()).toHaveLength(0);
    act(() => root?.unmount());
    container.remove();
  });

  test("skjulte annoncer giver intet script, ingen ins.adsbygoogle og intet samtykkelink", async () => {
    hideFor30Days();
    await renderPage(BMIPage, "da", "/bmi");

    expectNoAds();
    expect(document.querySelector("ins.adsbygoogle")).toBeNull();
    expect(window.adsbygoogle).toBeUndefined();
    // Interaction would normally load the tag at once.
    fireEvent(window, new Event("scroll"));
    expect(getScripts()).toHaveLength(0);
    expect(footer().queryByRole("button", { name: "Annonceindstillinger" })).toBeNull();
    expect(footer().getByRole("button", { name: "Vis annoncer igen" })).toBeInTheDocument();
  });

  test("et udløbet valg viser annoncer igen", async () => {
    localStorage.setItem(AD_PREFERENCE_STORAGE_KEY, JSON.stringify({ until: Date.now() - 1 }));
    await renderPage(BMIPage, "da", "/bmi");
    expect(reservedSlots()).toHaveLength(1);
    expect(footer().getByRole("button", { name: "Skjul annoncer" })).toBeInTheDocument();
  });

  test("en ugyldig værdi viser annoncer som normalt", async () => {
    localStorage.setItem(AD_PREFERENCE_STORAGE_KEY, "{ikke json");
    await renderPage(BMIPage, "da", "/bmi");
    expect(reservedSlots()).toHaveLength(1);
    runIdleCallbacks();
    expect(getScripts()).toHaveLength(1);
  });

  test("knappen i sidefoden skifter tekst, gemmer valget og fjerner pladsen", async () => {
    await renderPage(BMIPage, "da", "/bmi");
    expect(reservedSlots()).toHaveLength(1);
    const button = footer().getByRole("button", { name: "Skjul annoncer" });
    expect(button).toHaveAccessibleDescription(
      "Annoncerne betaler for de gratis beregnere, og valget huskes i 30 dage på denne enhed.",
    );

    fireEvent.click(button);
    expect(button).toHaveTextContent("Vis annoncer igen");
    expect(reservedSlots()).toHaveLength(0);
    expect(localStorage.getItem(AD_PREFERENCE_STORAGE_KEY)).not.toBeNull();
    // The idle load that was already scheduled must not insert the tag now.
    runIdleCallbacks();
    expect(getScripts()).toHaveLength(0);
    expect(analytics.trackDa).toHaveBeenLastCalledWith("annoncer_skjult", { kilde: "sidefod" });

    fireEvent.click(button);
    expect(button).toHaveTextContent("Skjul annoncer");
    expect(localStorage.getItem(AD_PREFERENCE_STORAGE_KEY)).toBeNull();
    expect(reservedSlots()).toHaveLength(1);
    expect(analytics.trackDa).toHaveBeenLastCalledWith("annoncer_vist", { kilde: "sidefod" });
  });

  test("linket ved annoncepladsen skjuler pladsen", async () => {
    await renderPage(BMIPage, "da", "/bmi");
    const slot = document.querySelector<HTMLElement>('[data-ad-slot-reserved="result"]');
    fireEvent.click(within(slot as HTMLElement).getByRole("button", { name: "Skjul annoncer" }));
    expect(reservedSlots()).toHaveLength(0);
    expect(analytics.trackDa).toHaveBeenCalledWith("annoncer_skjult", { kilde: "annonceplads" });
    expect(footer().getByRole("button", { name: "Vis annoncer igen" })).toBeInTheDocument();
  });

  test("mobilmenuen har knappen på det danske site", () => {
    // A phone-width window: at desktop width the menu closes itself.
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
    navigation.pathname = "/bmi";
    render(
      <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
        <Header />
      </LocaleProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    const menu = within(screen.getByRole("dialog"));
    fireEvent.click(menu.getByRole("button", { name: "Skjul annoncer" }));
    expect(menu.getByRole("button", { name: "Vis annoncer igen" })).toBeInTheDocument();
    expect(analytics.trackDa).toHaveBeenLastCalledWith("annoncer_skjult", { kilde: "menu" });
    vi.unstubAllGlobals();
  });

  test("uden AdSense-flaget findes knappen ikke", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "0");
    await renderPage(BMIPage, "da", "/bmi");
    expect(footer().queryByRole("button", { name: "Skjul annoncer" })).toBeNull();
  });

  test.each(["/embed/bmi", "/minberegner.dk/embed/bmi"])("embed-ruter har hverken annoncer eller knap (%s)", async (path) => {
    await renderPage(BMIPage, "da", path);
    expectNoAds();
    expect(screen.queryByRole("button", { name: "Skjul annoncer" })).toBeNull();
    render(<AdPreferenceToggle source="menu" />);
    expect(screen.queryByRole("button", { name: /annoncer/ })).toBeNull();
  });

  test("det svenske domæne har ingen knap", async () => {
    await renderPage(TidsberegnerPage, "se", "/tidsberegner");
    expect(footer().queryByRole("button", { name: "Skjul annoncer" })).toBeNull();
  });
});
