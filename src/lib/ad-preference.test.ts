import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  AD_PREFERENCE_STORAGE_KEY,
  ADS_HIDDEN_ATTRIBUTE,
  adPreferenceInitScript,
  areAdsHidden,
  getAdsHiddenSnapshot,
  hideAds,
  HIDE_ADS_MS,
  parseHiddenUntil,
  resetAdPreferenceForTests,
  showAdsAgain,
  subscribeAdPreference,
} from "./ad-preference";

const DAY = 24 * 60 * 60 * 1000;
const START = new Date("2026-11-29T10:00:00+01:00").getTime();

function runInitScript() {
  document.documentElement.removeAttribute(ADS_HIDDEN_ATTRIBUTE);
  // The inline head script is a string by design; run it as the browser would.
  new Function(adPreferenceInitScript)();
  return document.documentElement.hasAttribute(ADS_HIDDEN_ATTRIBUTE);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
  localStorage.clear();
});

afterEach(() => {
  resetAdPreferenceForTests();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test("skjul gemmer et udløb 30 dage frem og ingen cookie", () => {
  expect(hideAds()).toBe(true);
  expect(JSON.parse(localStorage.getItem(AD_PREFERENCE_STORAGE_KEY) ?? "null")).toEqual({ until: START + 30 * DAY });
  expect(document.cookie).toBe("");
  expect(areAdsHidden()).toBe(true);
  expect(document.documentElement.hasAttribute(ADS_HIDDEN_ATTRIBUTE)).toBe(true);
});

test("valget udløber efter 30 dage og ryddes op", () => {
  hideAds();
  resetAdPreferenceForTests();

  vi.setSystemTime(START + 30 * DAY - 1);
  expect(areAdsHidden()).toBe(true);
  expect(runInitScript()).toBe(true);

  vi.setSystemTime(START + 30 * DAY);
  expect(areAdsHidden()).toBe(false);
  expect(localStorage.getItem(AD_PREFERENCE_STORAGE_KEY)).toBeNull();
  expect(runInitScript()).toBe(false);
});

test("vis annoncer igen sletter valget", () => {
  hideAds();
  showAdsAgain();
  expect(localStorage.getItem(AD_PREFERENCE_STORAGE_KEY)).toBeNull();
  expect(getAdsHiddenSnapshot()).toBe(false);
  expect(document.documentElement.hasAttribute(ADS_HIDDEN_ATTRIBUTE)).toBe(false);
});

describe("ugyldige værdier viser annoncer som normalt", () => {
  test.each([
    ["ikke json", "ja"],
    ["tal i stedet for objekt", String(START + DAY)],
    ["null", "null"],
    ["tekst som udløb", JSON.stringify({ until: "2026-12-29" })],
    ["uendeligt udløb", '{"until":1e999}'],
    ["udløb længere væk end 30 dage", JSON.stringify({ until: START + HIDE_ADS_MS + DAY })],
    ["udløb i fortiden", JSON.stringify({ until: START - 1 })],
  ])("%s", (_name, raw) => {
    localStorage.setItem(AD_PREFERENCE_STORAGE_KEY, raw);
    expect(runInitScript()).toBe(false);
    expect(areAdsHidden()).toBe(false);
    // Broken values are removed, so they cannot linger.
    expect(localStorage.getItem(AD_PREFERENCE_STORAGE_KEY)).toBeNull();
  });

  test("parseHiddenUntil afviser det samme som head-scriptet", () => {
    expect(parseHiddenUntil(null, START)).toBeUndefined();
    expect(parseHiddenUntil(JSON.stringify({ until: START + DAY }), START)).toBe(START + DAY);
  });
});

test("blokeret lager giver annoncer uden fejl, og et klik skjuler dem resten af sidevisningen", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new DOMException("blocked", "SecurityError");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("blocked", "SecurityError");
  });
  expect(runInitScript()).toBe(false);
  expect(areAdsHidden()).toBe(false);

  expect(hideAds()).toBe(false);
  expect(getAdsHiddenSnapshot()).toBe(true);
  showAdsAgain();
  expect(getAdsHiddenSnapshot()).toBe(false);
});

test("abonnenter får besked ved skift i fanen og fra andre faner", () => {
  const onChange = vi.fn();
  const unsubscribe = subscribeAdPreference(onChange);
  hideAds();
  showAdsAgain();
  window.dispatchEvent(new StorageEvent("storage", { key: AD_PREFERENCE_STORAGE_KEY }));
  window.dispatchEvent(new StorageEvent("storage", { key: "theme" }));
  expect(onChange).toHaveBeenCalledTimes(3);
  unsubscribe();
  hideAds();
  expect(onChange).toHaveBeenCalledTimes(3);
});

test("et skift i en anden fane flytter også attributten, som CSS skjuler annoncerne med", () => {
  const unsubscribe = subscribeAdPreference(() => {});
  hideAds();
  expect(document.documentElement.hasAttribute(ADS_HIDDEN_ATTRIBUTE)).toBe(true);
  localStorage.removeItem(AD_PREFERENCE_STORAGE_KEY);
  window.dispatchEvent(new StorageEvent("storage", { key: AD_PREFERENCE_STORAGE_KEY }));
  expect(document.documentElement.hasAttribute(ADS_HIDDEN_ATTRIBUTE)).toBe(false);
  unsubscribe();
});
