interface Frame {
  filename: string;
  function: string;
  lineno: number;
  colno: number;
}

interface ClientOptions {
  dsn: string;
  environment: string;
  release?: string;
  browser?: boolean;
  // Beacon always includes credentials. Enable only for a cookie-free origin.
  beacon?: boolean;
  frameFilename?: (filename: string) => string;
  ignoreError?: (message: string) => boolean;
}

interface ErrorContext {
  url?: string;
  page?: string;
  locale?: string;
}

export function parseDsn(dsn: string): string | null {
  try {
    const url = new URL(dsn);
    const path = /^(.*)\/(\d+)\/?$/.exec(url.pathname);
    if (!path || !url.username || url.password || url.search || url.hash ||
        !["http:", "https:"].includes(url.protocol)) return null;
    const endpoint = new URL(`${url.origin}${path[1]}/api/${path[2]}/envelope/`);
    endpoint.searchParams.set("sentry_key", decodeURIComponent(url.username));
    return endpoint.href;
  } catch {
    return null;
  }
}

function stripUrlState(url: string): string {
  return url.split(/[?#]/, 1)[0];
}

export function parseStack(stack: string, heading?: string): Frame[] {
  // V8 prefixes the stack with the exception text, which can span multiple lines.
  if (stack === heading) return [];
  const hasHeading = heading !== undefined && stack.startsWith(`${heading}\n`);
  const trace = hasHeading ? stack.slice(heading.length + 1) : stack;
  const frames: Frame[] = [];
  for (const line of trace.split("\n")) {
    const text = line.trim();
    const v8 = text.startsWith("at ") ? text.slice(3) : undefined;
    const named = v8 === undefined
      ? (hasHeading ? null : /^([^@]*)@(.+)$/.exec(text))
      : /^(.*?) \((.+)\)$/.exec(v8);
    const location = named?.[2] ?? v8;
    const match = location && (
      /^(\S.*):(\d+):(\d+)$/.exec(location) ?? /^(\S.*):(\d+)$/.exec(location)
    );
    if (match) {
      frames.push({
        filename: stripUrlState(match[1]),
        function: named?.[1] || "?",
        lineno: Number(match[2]),
        colno: Number(match[3] ?? 0),
      });
    }
    if (frames.length === 30) break;
  }
  return frames.reverse();
}

export function buildEnvelope<T extends { event_id: string }>(event: T): string {
  const payload = JSON.stringify(event);
  return [
    JSON.stringify({ event_id: event.event_id }),
    JSON.stringify({ type: "event", length: new TextEncoder().encode(payload).length }),
    payload,
  ].join("\n");
}

const ERROR_TYPES = new Set([
  "Error", "TypeError", "ReferenceError", "SyntaxError", "RangeError",
  "URIError", "EvalError", "AggregateError", "DOMException", "AbortError",
]);

const stackIncludesErrorHeading = new Error("fejlspor").stack?.startsWith("Error: fejlspor");

/**
 * A frame's function name is only sent when it looks like code, never like input.
 * Message lines that mimic a stack frame (e.g. "at 500001 (https://…:1:2)") can
 * survive in a cached V8 stack, so names must start like an identifier and may
 * not contain a run of three or more digits, which calculator input always has.
 */
export function isSafeFunctionName(name: string): boolean {
  return /^(?:(?:new|async) )?[A-Za-z_$<][\w.$<> [\]-]{0,119}$/.test(name) && !/\d{3}/.test(name);
}

export function createClient(options: ClientOptions) {
  const endpoint = options.environment === "production" ? parseDsn(options.dsn) : null;
  const seen = new Set<string>();
  const pending = new Set<string>();
  const canUseBeacon = endpoint && options.browser && options.beacon &&
    typeof location !== "undefined" && new URL(endpoint).origin !== location.origin;

  async function send(envelope: string, unloading = false): Promise<void> {
    if (!endpoint) return;
    try {
      if (unloading && canUseBeacon && navigator.sendBeacon?.(endpoint, envelope)) return;
      await fetch(endpoint, {
        method: "POST",
        body: envelope,
        keepalive: options.browser,
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        // Optional call: Safari before 16 lacks AbortSignal.timeout and would otherwise drop every report.
        signal: AbortSignal.timeout?.(5000),
      });
    } catch {
      // Reporting failures must never cause errors in the monitored app.
    }
  }

  function flush() {
    for (const envelope of pending) {
      pending.delete(envelope);
      void send(envelope, true);
    }
  }

  async function captureException(thrown: unknown, context: ErrorContext = {}) {
    if (!endpoint) return;
    try {
      const error = thrown instanceof Error || thrown instanceof DOMException ? thrown : undefined;
      const message = error?.message ?? (typeof thrown === "string" ? thrown : "");
      const stack = error?.stack ?? "";
      if (/ResizeObserver loop/i.test(message) || options.ignoreError?.(message) ||
          /(?:chrome|moz)-extension:\/\//i.test(stack) ||
          (!stack && /^script error\.?$/i.test(message))) return;

      const url = context.url && stripUrlState(context.url);
      const currentPage = context.page ?? url?.replace(/^https?:\/\/[^/]+/i, "");
      const type = error && ERROR_TYPES.has(error.name) ? error.name : "Error";
      if (options.browser) {
        const key = JSON.stringify([type, message.slice(0, 512), stack.slice(0, 4096)]);
        if (seen.has(key) || seen.size >= 10) return;
        seen.add(key);
      }

      const heading = error && Error.prototype.toString.call(error);
      // V8 can cache a stack before the exception's name or message changes.
      const frames = (stackIncludesErrorHeading && heading !== undefined &&
        !stack.startsWith(`${heading}\n`) ? [] : parseStack(stack, heading)).map((frame) => {
        const filename = options.frameFilename?.(frame.filename) ?? frame.filename;
        return {
          ...frame,
          filename,
          function: filename !== "[redacted]" && isSafeFunctionName(frame.function)
            ? frame.function : "?",
        };
      });
      const event = {
        event_id: crypto.randomUUID().replaceAll("-", ""),
        timestamp: Date.now() / 1000,
        platform: "javascript",
        level: "error",
        environment: options.environment,
        release: options.release || undefined,
        request: url ? { url } : undefined,
        tags: { page: currentPage, locale: context.locale },
        exception: {
          values: [{
            type,
            value: error ? "Unhandled exception" : "Non-Error rejection",
            stacktrace: { frames },
          }],
        },
        sdk: { name: "fejlspor.js", version: "0.1.0" },
      };
      const envelope = buildEnvelope(event);
      if (!options.browser) return await send(envelope);
      pending.add(envelope);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      if (pending.delete(envelope)) await send(envelope);
    } catch {
      // A malformed thrown value must not interrupt the application.
    }
  }

  return { enabled: Boolean(endpoint), captureException, flush, send, resetPage: () => seen.clear() };
}
