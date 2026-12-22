// Compares build/billaan.wasm with src/lib/billaan.ts, bit for bit and as shown on the page.
//   node wasm/sammenlign.mjs        (Node 22.18+ reads the .ts file directly)
import { readFileSync } from "node:fs";
import { beregnBillaan } from "./build/billaan-ts.ts";

const wasm = readFileSync(new URL("./build/billaan.wasm", import.meta.url));
const { exports: e } = new WebAssembly.Instance(new WebAssembly.Module(wasm));
e.__wasm_call_ctors?.();
const out = e.blood_alloc(40, 16) >>> 0;
let view = new Float64Array(e.memory.buffer, out, 5);
const blood = (i) => {
  e.beregn_billaan(i.bilpris, i.udbetaling, i.loebetid, i.rentesats, out, 5);
  const [laanebelob, maanedligYdelse, samletBelob, samletRente, apr] = view;
  return { laanebelob, maanedligYdelse, samletBelob, samletRente, apr };
};

const FELTER = ["laanebelob", "maanedligYdelse", "samletBelob", "samletRente", "apr"];
const bits = new BigInt64Array(1);
const flt = new Float64Array(bits.buffer);
const ulp = (a, b) => {
  flt[0] = a; const x = bits[0]; flt[0] = b; const y = bits[0];
  return Number(x > y ? x - y : y - x);
};

// Exactly what BillaanBeregner rounds and formats.
const kr = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 0, minimumFractionDigits: 0 });
const to = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
const vist = (r, i) => [
  ...["laanebelob", "maanedligYdelse", "samletBelob", "samletRente"].map((f) => kr.format(Math.round(r[f]))),
  to.format(r.apr),
  to.format(r.samletBelob / ((i.loebetid / 12) * 15000)),
];

function koer(navn, inputs) {
  const s = { navn, antal: 0, bitEns: 0, visningEns: 0, klasseAfvigelser: 0, maxUlp: {}, maxRel: 0, eksempler: [] };
  for (const i of inputs) {
    const a = beregnBillaan(i), b = blood(i);
    s.antal++;
    let ens = true;
    for (const f of FELTER) {
      if (Object.is(a[f], b[f])) continue;
      ens = false;
      if (!Number.isFinite(a[f]) || !Number.isFinite(b[f])) { s.klasseAfvigelser++; s.eksempler.push([i, f, a[f], b[f]]); continue; }
      s.maxUlp[f] = Math.max(s.maxUlp[f] ?? 0, ulp(a[f], b[f]));
      s.maxRel = Math.max(s.maxRel, Math.abs(a[f] - b[f]) / Math.abs(a[f] || b[f]));
    }
    if (ens) s.bitEns++;
    const va = vist(a, i), vb = vist(b, i);
    if (va.every((x, k) => x === vb[k])) s.visningEns++;
    else s.eksempler.push([i, va.filter((x, k) => x !== vb[k]), vb.filter((x, k) => x !== va[k]), a, b]);
  }
  s.eksempelAntal = s.eksempler.length;
  s.eksempler = s.eksempler.slice(0, 6);
  console.dir(s, { depth: 5, breakLength: 160 });
}

function* gitter() {
  for (let bilpris = 50000; bilpris <= 2000000; bilpris += 65000)
    for (const andel of [0, 0.1, 0.2, 0.35, 0.5])
      for (let loebetid = 12; loebetid <= 120; loebetid += 12)
        for (let r = 0; r <= 200; r += 4) yield { bilpris, udbetaling: Math.round(bilpris * andel), loebetid, rentesats: r / 10 };
}
// mulberry32, fixed seed
let frø = 20261222;
const rnd = () => {
  frø = (frø + 0x6d2b79f5) | 0;
  let t = Math.imul(frø ^ (frø >>> 15), 1 | frø);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function* tilfaeldig(n) {
  for (let i = 0; i < n; i++) {
    const bilpris = 50000 + Math.floor(rnd() * 1950001);
    yield { bilpris, udbetaling: Math.floor(rnd() * bilpris * 0.5), loebetid: 1 + Math.floor(rnd() * 120), rentesats: Math.round(rnd() * 2000) / 100 };
  }
}
function* vildt(n) {
  const v = (m) => (rnd() < 0.2 ? -1 : 1) * rnd() * 10 ** (rnd() * m);
  for (let i = 0; i < n; i++) yield { bilpris: v(9), udbetaling: v(9), loebetid: v(3), rentesats: v(3) };
}
function* kanter() {
  const P = [0, -0, 1, 250000, -250000, 1e15, 1e300, Number.MAX_VALUE, 5e-324, NaN, Infinity, -Infinity];
  const N = [0, -0, 1, 12, 60, 60.5, 120, -12, 1e6, 1e300, NaN, Infinity, -Infinity];
  const R = [0, -0, 1e-13, 1e-9, 0.1, 6.5, 20, -5, -1200, -2400, 1e6, 1e300, NaN, Infinity, -Infinity];
  for (const bilpris of P) for (const udbetaling of P) for (const loebetid of N) for (const rentesats of R) yield { bilpris, udbetaling, loebetid, rentesats };
}

koer("gitter", gitter());
koer("tilfældige i feltets område", tilfaeldig(100000));
koer("tilfældige uden for området", vildt(50000));
koer("kanttilfælde", kanter());

// Time per call, alternating, on this machine.
const prøver = [...tilfaeldig(1000)];
const tid = (f) => { let x = 0; const t = process.cpuUsage(); for (let k = 0; k < 1000; k++) for (const i of prøver) x += f(i).apr; const u = process.cpuUsage(t); return [u.user * 1e3 / 1e6, x]; };
const js = [], wa = [];
for (let k = 0; k < 11; k++) { js.push(tid(beregnBillaan)[0]); wa.push(tid(blood)[0]); }
const median = (a) => a.sort((x, y) => x - y)[a.length >> 1].toFixed(1);
console.log({ nsPrKaldJs: median(js), nsPrKaldWasm: median(wa) });
