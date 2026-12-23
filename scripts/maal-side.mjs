// Compares the weight and speed of one page between production builds. See docs/wasm-billaan-forsoeg.md.
//
//   PLAYWRIGHT_DIR=<dir with node_modules/playwright-core> \
//     node scripts/maal-side.mjs <runs> /billaan before=<dir> after=<dir> control=<same dir as before>
//
// Each <dir> is a copy of .next/standalone with .next/static and public copied in. The builds take
// turns, so background load hits them equally; the control build shows how large the noise is.
// Requests to other hosts are blocked, so a run never reaches analytics or ads.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { brotliCompressSync } from "node:zlib";

const { chromium } = createRequire(`${process.env.PLAYWRIGHT_DIR ?? process.cwd()}/x.js`)("playwright-core");
const [runs, path, ...builds] = process.argv.slice(2);
const UPDATES = 12;

const freePort = () =>
  new Promise((resolve) => {
    const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });

const servers = [];
for (const build of builds) {
  const [name, dir] = build.split("=");
  const port = await freePort();
  // HOSTNAME must match the host in the URL: with 127.0.0.1 here, requests to localhost never got an answer.
  const env = { ...process.env, PORT: port, HOSTNAME: "localhost", NODE_ENV: "production" };
  servers.push({ name, dir, url: `http://localhost:${port}${path}`, results: [], process: spawn(process.execPath, ["server.js"], { cwd: dir, env, stdio: "ignore" }) });
}
const browser = await chromium.launch();

async function measure({ url, dir }) {
  const context = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true, locale: "da-DK" });
  const page = await context.newPage();
  await page.route((u) => u.hostname !== "localhost", (route) => route.abort());
  const cdp = await context.newCDPSession(page);
  // threadTicks = CPU time of the main thread, which background load disturbs less than wall time.
  await cdp.send("Performance.enable", { timeDomain: "threadTicks" });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const script = async () => (await cdp.send("Performance.getMetrics")).metrics.find((m) => m.name === "ScriptDuration").value * 1000;
  let requests = 0;
  page.on("response", (r) => { if (r.url().startsWith("http://localhost")) requests++; });
  await page.addInitScript(() => {
    window.__m = { lcp: 0, tbt: 0, events: [] };
    const observe = (type, options, each) => new PerformanceObserver((list) => list.getEntries().forEach(each)).observe({ type, buffered: true, ...options });
    observe("largest-contentful-paint", {}, (e) => { window.__m.lcp = e.startTime; });
    observe("longtask", {}, (e) => { window.__m.tbt += Math.max(0, e.duration - 50); });
    observe("event", { durationThreshold: 16 }, (e) => { if (e.interactionId) window.__m.events.push(e.duration); });
  });
  // Weight counts the chunks named in the served HTML, not the ones the page fetches later on its own.
  const html = await (await page.goto(url, { waitUntil: "load" })).text();
  await page.waitForTimeout(1200);
  const scriptLoadMs = await script();
  const { lcp, tbt } = await page.evaluate(() => window.__m);
  await page.locator("main input").first().click();
  await page.waitForTimeout(150);
  await page.evaluate(() => { window.__m.events = []; });
  const before = await script();
  for (let i = 0; i < UPDATES; i++) { await page.keyboard.press(i % 2 ? "Backspace" : "5"); await page.waitForTimeout(40); }
  const scriptPerUpdateMs = ((await script()) - before) / UPDATES;
  await page.waitForTimeout(100);
  const events = (await page.evaluate(() => window.__m.events)).sort((a, b) => a - b);
  await context.close();
  const chunks = [...new Set(html.match(/\/_next\/static\/chunks\/[^"\\ ?]+\.js/g))].map((f) => readFileSync(`${dir}/.next${f.slice("/_next".length)}`));
  const sum = (f) => chunks.reduce((total, chunk) => total + f(chunk), 0);
  return { jsRaw: sum((c) => c.length), jsBrotli: sum((c) => brotliCompressSync(c).length), requests, lcp, tbt, scriptLoadMs, scriptPerUpdateMs, eventMedian: events[events.length >> 1] ?? 0, eventMax: events.at(-1) ?? 0 };
}

try {
  for (const { url } of servers) {
    let ready = false;
    for (let i = 0; i < 40 && !ready; i++) {
      ready = await fetch(url, { signal: AbortSignal.timeout(5000) }).then((r) => r.ok, () => false);
      if (!ready) await new Promise((resolve) => setTimeout(resolve, 200));
    }
    if (!ready) throw new Error(`no answer from ${url}`);
  }
  for (let i = 0; i < Number(runs); i++) for (const s of i % 2 ? [...servers].reverse() : servers) s.results.push(await measure(s));
  for (const { name, results } of servers) {
    console.log(`\n${name} (n=${results.length}), median [min-max]`);
    for (const key of Object.keys(results[0])) {
      const v = results.map((r) => r[key]).sort((a, b) => a - b);
      console.log(`  ${key.padEnd(18)} ${v[v.length >> 1].toFixed(1)} [${v[0].toFixed(1)}-${v.at(-1).toFixed(1)}]`);
    }
  }
} finally {
  await browser.close();
  for (const s of servers) s.process.kill();
}
