/**
 * A shared wheel carries its entries in the fragment (`/lykkehjul#n=…`).
 * Browsers never send a fragment to the server, but an analytics script can
 * read `location.href` (fragment included) into its payload. This inline script
 * runs in <head>, before the deferred analytics scripts, moves the fragment
 * into a window variable and removes it from the address, so the entries
 * never reach an analytics request. The wheel component then takes it from
 * the variable with takeLykkehjulFragment().
 */
export const LYKKEHJUL_FRAGMENT_KEY = "__minberegnerLykkehjulFragment";

export const lykkehjulFragmentPrivacyScript = `
  (() => {
    try {
      const path = window.location.pathname.replace(/\\/+$/, "");
      if (path !== "/lykkehjul") return;
      const hash = window.location.hash;
      if (!/^#(?:.*&)?n=/.test(hash)) return;
      window["${LYKKEHJUL_FRAGMENT_KEY}"] = hash;
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    } catch {}
  })();
`;

/** The fragment the head script set aside (once), or the current one. */
export function takeLykkehjulFragment(): string {
  const store = window as unknown as Record<string, string | undefined>;
  const saved = store[LYKKEHJUL_FRAGMENT_KEY];
  if (saved !== undefined) {
    delete store[LYKKEHJUL_FRAGMENT_KEY];
    return saved;
  }
  return window.location.hash;
}
