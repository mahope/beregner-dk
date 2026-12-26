import { readFile } from "node:fs/promises";
import path from "node:path";
import { bare, createFilter } from "../../../vendor/fejlspor-filter/filter.mjs";
import type { FejlsporEvent } from "./index";

const APP = "minberegner";
const FILE = path.join(/* turbopackIgnore: true */ process.cwd(), "vendor/fejlspor-filter/filter.wasm");

type Clean = (event: FejlsporEvent) => { event_id: string };

let loading: Promise<Clean> | undefined;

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
    return (event) => bare(event, APP);
  }
}

/** Runs the shared Fejlspor filter: only fields on its list leave the server, and of free text only known words. */
export async function cleanOnServer(event: FejlsporEvent): Promise<{ event_id: string }> {
  loading ??= load();
  return (await loading)(event);
}
