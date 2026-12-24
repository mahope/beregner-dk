/*
 * "Skjul annoncer": the visitor's own choice to hide every ad for 30 days on
 * this device (docs/annoncer.md, "Skjul annoncer").
 *
 * Stored in localStorage (never a cookie) as `{"until": <epoch ms>}`. It is a
 * function the visitor asks for, so it needs no consent; the cookie policy
 * lists it as necessary storage. The expiry is checked on every read. A
 * missing, expired or invalid value, or blocked storage, means ads show as
 * normal. Nothing here may throw.
 */

export const AD_PREFERENCE_STORAGE_KEY = "mb_skjul_annoncer";
export const HIDE_ADS_DAYS = 30;
export const HIDE_ADS_MS = HIDE_ADS_DAYS * 24 * 60 * 60 * 1000;
/** Set on <html> while ads are hidden, so CSS hides the slots before first paint. */
export const ADS_HIDDEN_ATTRIBUTE = "data-ads-hidden";
/** Fired on window when the choice changes in this tab. */
const CHANGE_EVENT = "mb-ad-preference";

function storage(): Storage | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

/** The expiry of a stored value, or undefined when it is missing, invalid or expired. */
export function parseHiddenUntil(raw: string | null, now: number): number | undefined {
  if (!raw) return undefined;
  try {
    const until = (JSON.parse(raw) as { until?: unknown } | null)?.until;
    // A date further away than 30 days was not written by us.
    if (typeof until !== "number" || !Number.isFinite(until)) return undefined;
    return until > now && until <= now + HIDE_ADS_MS ? until : undefined;
  } catch {
    return undefined;
  }
}

/** When the hidden choice expires, or undefined when ads show. */
export function getAdsHiddenUntil(now = Date.now()): number | undefined {
  const store = storage();
  if (!store) return undefined;
  try {
    const raw = store.getItem(AD_PREFERENCE_STORAGE_KEY);
    const until = parseHiddenUntil(raw, now);
    // Clean up expired or broken values, so they cannot linger.
    if (raw !== null && until === undefined) store.removeItem(AD_PREFERENCE_STORAGE_KEY);
    return until;
  } catch {
    return undefined;
  }
}

export function areAdsHidden(now = Date.now()) {
  return getAdsHiddenUntil(now) !== undefined;
}

function syncRootAttribute(hidden: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.toggleAttribute(ADS_HIDDEN_ATTRIBUTE, hidden);
}

function notify() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Hides ads for 30 days. Returns false when storage is blocked (then only this page view hides them). */
export function hideAds(now = Date.now()): boolean {
  let stored = false;
  try {
    storage()?.setItem(AD_PREFERENCE_STORAGE_KEY, JSON.stringify({ until: now + HIDE_ADS_MS }));
    stored = storage() !== undefined;
  } catch {
    stored = false;
  }
  sessionHidden = !stored;
  syncRootAttribute(true);
  notify();
  return stored;
}

export function showAdsAgain() {
  try {
    storage()?.removeItem(AD_PREFERENCE_STORAGE_KEY);
  } catch {
    // Blocked storage: nothing was stored either.
  }
  sessionHidden = false;
  syncRootAttribute(false);
  notify();
}

/*
 * With blocked storage the click must still work for the page in front of
 * the visitor. This flag lives until the next full page load.
 */
let sessionHidden = false;

/** Snapshot for useSyncExternalStore. */
export function getAdsHiddenSnapshot() {
  return sessionHidden || areAdsHidden();
}

/** The server never knows the choice: it renders the slots, and the head script hides them. */
export function getAdsHiddenServerSnapshot() {
  return false;
}

export function subscribeAdPreference(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === AD_PREFERENCE_STORAGE_KEY) {
      // Another tab changed the choice: the CSS that hides the slots must follow.
      syncRootAttribute(getAdsHiddenSnapshot());
      onChange();
    }
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Test hook. */
export function resetAdPreferenceForTests() {
  sessionHidden = false;
  syncRootAttribute(false);
}

/**
 * Inline script for <head> on the Danish site: marks <html> before first
 * paint, so the slots in the server HTML never reserve space (CSS in
 * globals.css). Same rules as parseHiddenUntil.
 */
export const adPreferenceInitScript = `(function(){try{var v=JSON.parse(localStorage.getItem("${AD_PREFERENCE_STORAGE_KEY}")||"null"),u=v&&v.until,n=Date.now();if(typeof u==="number"&&u>n&&u<=n+${HIDE_ADS_MS})document.documentElement.setAttribute("${ADS_HIDDEN_ATTRIBUTE}","");}catch(_){}})();`;
