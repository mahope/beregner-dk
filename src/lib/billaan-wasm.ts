/**
 * Experiment: `beregnBillaan` compiled from Blood (`wasm/billaan`) to WebAssembly.
 * Only used when `NEXT_PUBLIC_BILLAAN_WASM=1` at build time. The module sits in the
 * bundle as base64 and starts synchronously on the first call, so the server, the
 * example table and the calculator get their numbers from the same code.
 */
import type { BillaanInput, BillaanResultat } from "./billaan";
import modul from "./billaan-wasm-modul";

interface Exports {
  memory: WebAssembly.Memory;
  __wasm_call_ctors?: () => void;
  blood_alloc: (size: number, align: number) => number;
  beregn_billaan: (pris: number, udbetaling: number, loebetid: number, rente: number, out: number, len: number) => void;
}

let klar: { exports: Exports; ud: number } | undefined;

function start() {
  const bytes = Uint8Array.from(atob(modul), (c) => c.charCodeAt(0));
  const exports = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports as unknown as Exports;
  exports.__wasm_call_ctors?.();
  return { exports, ud: exports.blood_alloc(40, 16) >>> 0 };
}

export function beregnBillaanWasm({ bilpris, udbetaling, loebetid, rentesats }: BillaanInput): BillaanResultat {
  klar ??= start();
  const { exports, ud } = klar;
  exports.beregn_billaan(bilpris, udbetaling, loebetid, rentesats, ud, 5);
  const [laanebelob, maanedligYdelse, samletBelob, samletRente, apr] = new Float64Array(exports.memory.buffer, ud, 5);
  return { laanebelob, maanedligYdelse, samletBelob, samletRente, apr };
}
