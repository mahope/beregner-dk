// Cleans errors in the app, before the Sentry SDK sends them. Works in browsers and in Node, and needs nothing else.
//
//   import { createFilter } from './filter.mjs';
//   const filter = await createFilter(await WebAssembly.compileStreaming(fetch('/filter.wasm')), { app: 'shop' });
//   Sentry.init({ dsn, beforeSend: filter.beforeSend, beforeSendTransaction: filter.beforeSendTransaction });
//
// Only fields on a list are sent, and of free text only words on another list. `config.allow_words` and `config.allow_tags`
// add the app's own: `{ allow_words: ['shift'], allow_tags: ['plan'] }`. Never add what can be about a person.
//
// In Node the module is `new WebAssembly.Module(readFileSync('filter.wasm'))`. `config` is the same as `scrub_config` of
// the project. `salt` is a secret that lets people be counted; leave it out in a browser, where nothing can be secret.
//
// When an event cannot be cleaned, only the kind of the error, the app and the time are sent. An app that cannot even load
// the module uses `beforeSend: bareBeforeSend('shop')`. The name of the app is small letters and lines, without digits.

const encoder = new TextEncoder();
const decoder = new TextDecoder();

// The kinds that the language and the browser have. Any other name is the app's own, or was made while it ran.
const KINDS = new Set(['Error', 'TypeError', 'ReferenceError', 'SyntaxError', 'RangeError', 'URIError', 'EvalError', 'AggregateError', 'DOMException', 'AbortError']);

const isApp = (app) => typeof app === 'string' && /^[a-z][a-z-]{0,39}$/.test(app);

// Nothing here is a secret, and a runtime can be without `crypto`.
const newId = () => {
  let bytes;
  try { bytes = crypto.getRandomValues(new Uint8Array(16)); } catch { bytes = Uint8Array.from({ length: 16 }, () => Math.random() * 256); }
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
};

/** What is sent about an event that cannot be cleaned: new, and with nothing of the event but the kind of the error. For an
 *  app that sends by itself. With the SDK it is `bareBeforeSend`, which also takes the files away. */
export function bare(event, app = '') {
  let type = 'Error';
  try {
    // The last one is the error itself, and those before it are its causes.
    const said = event.exception.values.at(-1).type;
    if (KINDS.has(said)) type = said;
  } catch { /* it has no kind that can be read */ }
  return {
    event_id: newId(), timestamp: Date.now() / 1000, platform: 'javascript', level: 'error',
    ...(isApp(app) ? { tags: { app } } : {}),
    exception: { values: [{ type }] }, fejlspor_filter: '1',
  };
}

/** For `Sentry.init`. `clean` gives the event as it may be sent, or null when it cannot. It never throws: the SDK would send
 *  an event about that by itself, and not through here. */
const sender = (clean, app) => (event, hint) => {
  try {
    // Files are sent next to the event and are never cleaned.
    if (hint) hint.attachments = [];
    // Only errors have no `type`. Nothing is sent about the rest.
    if (event.type) return null;
  } catch { return null; }
  try {
    const sent = clean(event);
    if (sent) return sent;
  } catch { /* it cannot be read or written as JSON */ }
  return bare(event, app);
};

/** For an app that could not load the module. */
export const bareBeforeSend = (app) => sender(() => null, app);

export async function createFilter(module, { config = {}, salt = '', app = '' } = {}) {
  if (app !== '' && !isApp(app)) throw new Error('`app` must be small letters and lines');
  const fresh = async () => { const i = await WebAssembly.instantiate(module, {}); i.exports.__wasm_call_ctors?.(); return i.exports; };
  let wasm = await fresh();
  const fixed = [encoder.encode(JSON.stringify(config)), encoder.encode(salt)];

  /** One event as JSON, cleaned, or null when it must not be sent. */
  function clean(json) {
    if (!wasm) return null;
    const parts = [...fixed, encoder.encode(json)];
    let room = parts[2].length + 1024;
    const held = [];
    const take = (size) => { const at = wasm.blood_alloc(Math.max(size, 1), 8); held.push([at, Math.max(size, 1)]); return at; };
    try {
      const args = parts.flatMap((p) => { const at = take(p.length); new Uint8Array(wasm.memory.buffer).set(p, at); return [at, p.length]; });
      for (;;) {
        const out = take(room);
        const size = wasm.fejlspor_filter_event(...args, out, room) >>> 0;
        if (size === 0) return null;
        if (size <= room) return decoder.decode(new Uint8Array(wasm.memory.buffer, out, size));
        room = size;
      }
    } catch {
      // After a trap the memory cannot be trusted. Until there is a new instance, nothing is sent.
      held.length = 0;
      wasm = null;
      fresh().then((next) => { wasm = next; }, () => {});
      return null;
    } finally {
      for (const [at, size] of held) wasm.blood_free(at, size);
    }
  }

  return {
    clean,
    /** Traces are never cleaned, and the receiver does not read them. */
    beforeSendTransaction: () => null,
    /** For `Sentry.init`. Of an event that cannot be cleaned only the kind, the app and the time are sent. */
    beforeSend: sender((event) => {
      // The SDK's own notes point back at the app, and are not sent.
      const { sdkProcessingMetadata: _, ...own } = event;
      const json = clean(JSON.stringify(own));
      return json === null ? null : JSON.parse(json);
    }, app),
  };
}
