import { readFile } from "node:fs/promises";
import path from "node:path";
import { bare, createFilter } from "../../../vendor/fejlspor-filter/filter.mjs";
import type { FejlsporEvent } from "./index";

const APP = "minberegner";
const FILE = path.join(/* turbopackIgnore: true */ process.cwd(), "vendor/fejlspor-filter/filter.wasm");
const MINUTE = 60_000;

// Cleaning takes about 13 ms and holds the thread. Beyond this, errors are sent without details.
export const MOST_PER_MINUTE = 30;

type Clean = (event: FejlsporEvent) => { event_id: string };

let loading: Promise<Clean> | undefined;
let retryAt = Number.POSITIVE_INFINITY;
let minute = 0;
let cleaned = 0;
let turn: Promise<unknown> = Promise.resolve();

async function load(): Promise<Clean> {
  try {
    const filter = await createFilter(await WebAssembly.compile(await readFile(FILE)), {
      app: APP,
      // Our own fixed texts and tags. Never add anything that can hold what a visitor typed.
      config: { allow_words: ["unhandled", "exception", "rejection"], allow_tags: ["page", "locale"] },
    });
    return (event) => filter.beforeSend(event) ?? bare(event, APP);
  } catch {
    console.error("[fejlspor] the filter could not be loaded, so errors are sent without details");
    retryAt = Date.now() + MINUTE;
    return (event) => bare(event, APP);
  }
}

/** Runs the shared Fejlspor filter: only fields on its list leave the server, and of free text only known words. */
export async function cleanOnServer(event: FejlsporEvent): Promise<{ event_id: string }> {
  const now = Date.now();
  if (now >= minute + MINUTE) {
    minute = now;
    cleaned = 0;
  }
  if (++cleaned > MOST_PER_MINUTE) return bare(event, APP);
  if (!loading || now >= retryAt) {
    retryAt = Number.POSITIVE_INFINITY;
    loading = load();
  }
  const clean = await loading;
  // One at a time, each after what else is waiting, such as the answer to the request that failed.
  const mine = turn.then(() => new Promise((resolve) => setImmediate(resolve))).then(() => clean(event));
  turn = mine.catch(() => undefined);
  return mine;
}
