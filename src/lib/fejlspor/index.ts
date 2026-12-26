interface Frame {
  filename: string;
  function: string;
  lineno: number;
  colno: number;
}

interface ClientOptions {
  // Sent alone with the kind of error and the time when nothing else can be.
  app: string;
  dsn: string;
  environment: string;
  release?: string;
  browser?: boolean;
  // Beacon always includes credentials. Enable only for a cookie-free origin.
  beacon?: boolean;
  frameFilename?: (filename: string) => string;
  ignoreError?: (message: string) => boolean;
  // Last step before sending, and the one that sets the mark. Anything it does not return is not sent.
  clean?: (event: FejlsporEvent) => Promise<{ event_id: string }>;
}

export type FejlsporEvent = ReturnType<typeof buildEvent>;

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

/**
 * Says that everything in an event is from a fixed list. Fejlspor refuses events without it.
 * It is always this text, and is never read from the error or the page.
 */
const FILTER_MARK = { fejlspor_filter: "1" } as const;

/** Sent when the event cannot be built or cleaned: the kind of error, the app and the time, with the filter's mark. */
function buildBareEvent(app: string, type: string) {
  return {
    event_id: crypto.randomUUID().replaceAll("-", ""),
    timestamp: Date.now() / 1000,
    platform: "javascript",
    level: "error",
    tags: { app },
    exception: { values: [{ type }] },
    ...FILTER_MARK,
  };
}

const ERROR_TYPES = new Set([
  "Error", "TypeError", "ReferenceError", "SyntaxError", "RangeError",
  "URIError", "EvalError", "AggregateError", "DOMException", "AbortError",
]);

const stackIncludesErrorHeading = new Error("fejlspor").stack?.startsWith("Error: fejlspor");

/**
 * A frame's function name is only sent when it looks like code, never like input.
 * Message lines that mimic a stack frame (e.g. "at 500001 (https://…:1:2)") can
 * survive in a cached V8 stack, so a name must be one identifier path, with only
 * the words and suffixes that engines add around it. It may not contain a run of
 * three or more digits, which calculator input always has.
 */
export function isSafeFunctionName(name: string): boolean {
  return name.length <= 120 && !/\d{3}/.test(name) &&
    (/^(?:(?:global|eval|module) code|module evaluation)$/.test(name) ||
      /^(?:(?:new|async|get|set) )*[A-Za-z_$<][\w.$<>-]*(?:\[Symbol\.\w+\])?(?: \[as [\w$.<>]+\])?(?: \(index \d+\))?$/.test(name));
}

/** Builds the event from a fixed list of technical fields. Nothing else about the error is read into it. */
function buildEvent(options: ClientOptions, type: string, error: Error | undefined, context: ErrorContext) {
  const url = context.url && stripUrlState(context.url);
  const stack = error?.stack ?? "";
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
  return {
    event_id: crypto.randomUUID().replaceAll("-", ""),
    timestamp: Date.now() / 1000,
    platform: "javascript",
    level: "error",
    environment: options.environment,
    release: options.release || undefined,
    request: url ? { url } : undefined,
    tags: { page: context.page ?? url?.replace(/^https?:\/\/[^/]+/i, ""), locale: context.locale },
    exception: {
      values: [{
        type,
        value: error ? "Unhandled exception" : "Non-Error rejection",
        stacktrace: { frames },
      }],
    },
    sdk: { name: "fejlspor.js", version: "0.1.0" },
  };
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

      const type = error && ERROR_TYPES.has(error.name) ? error.name : "Error";
      if (options.browser) {
        const key = JSON.stringify([type, message.slice(0, 512), stack.slice(0, 4096)]);
        if (seen.has(key) || seen.size >= 10) return;
        seen.add(key);
      }

      let event: { event_id: string };
      try {
        const built = buildEvent(options, type, error, context);
        // A server client without `clean` has been set up wrong and gets no mark, so Fejlspor can refuse it.
        event = options.clean ? await options.clean(built)
          : options.browser ? { ...built, ...FILTER_MARK } : built;
      } catch {
        event = buildBareEvent(options.app, type);
      }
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
