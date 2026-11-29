import { cleanEventData } from "./analytics-taxonomy";

/**
 * Umami's `data-before-send` hook (Umami 2.18+). Runs on every payload the
 * tracker script sends from the Danish site, whatever its source: our own
 * `umami.track` calls, the automatic page views and the Web Vitals.
 *
 * - Query string and hash never leave the browser (on top of
 *   `data-exclude-search`/`data-exclude-hash`), also not from the referrer.
 * - Events outside the taxonomy are dropped; event data is cleaned.
 * - `identify` (user ids) and error payloads are never sent.
 */
export { UMAMI_BEFORE_SEND } from "./umami-before-send-name";

type Payload = Record<string, unknown> & { url?: unknown; referrer?: unknown; name?: unknown; data?: unknown };

function stripUrl(value: unknown): unknown {
  return typeof value === "string" ? value.split(/[?#]/)[0] : value;
}

export function umamiBeforeSend(type: string, payload: Payload): Payload | false {
  if (!payload || typeof payload !== "object") return false;
  if (type !== "event" && type !== "performance") return false;
  const out: Payload = { ...payload, url: stripUrl(payload.url), referrer: stripUrl(payload.referrer) };
  if (type === "event" && typeof payload.name === "string") {
    const data = cleanEventData(payload.name, payload.data as Record<string, unknown> | undefined);
    if (!data) return false;
    out.data = data;
  }
  return out;
}
