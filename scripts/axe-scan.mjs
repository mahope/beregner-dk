// Runs axe-core (WCAG 2.2 A + AA) against a production build in a real browser. See docs/tilgaengelighed.md.
//
//   AXE_DIR=<dir with node_modules/axe-core and node_modules/playwright-core> \
//     node scripts/axe-scan.mjs <build dir> [/path …] [--all] [--runs 3] [--json out.json]
//
// <build dir> is a copy of .next/standalone with .next/static and public copied in. The default is the
// key pages in light/dark and mobile/desktop, plus the open menu, search, field-error and bad-share-link states.
// --all takes every page in the sitemap once on mobile: all rules in light, contrast again in dark, and
// reflow at 320 px (WCAG 1.4.10). Paths limit the same checks to those pages. Exits 1 on violations.
// Requests to other hosts are blocked, so a scan never reaches analytics or ads.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { availableParallelism } from "node:os";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

const { values: flags, positionals } = parseArgs({
  allowPositionals: true,
  options: { all: { type: "boolean" }, runs: { type: "string", default: "1" }, json: { type: "string" } },
});
const dir = resolve(positionals[0] ?? "");
const require = createRequire(`${process.env.AXE_DIR ?? process.cwd()}/x.js`);
const { chromium } = require("playwright-core");
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const WORKERS = Math.max(2, availableParallelism() - 2);
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const KEY_PAGES = [
  "/", "/brutto-netto", "/boliglaan", "/billaan", "/moms", "/procent", "/bmi", "/kalorier", "/valuta", "/alder",
  "/dage-mellem-datoer", "/ugenummer", "/barselsdagpenge", "/su", "/kalender", "/elberegner", "/blog", "/om", "/findes-ikke",
];
const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 900 };

/** States that only exist after an interaction. */
const STATES = [
  { name: "menu", path: "/", viewport: MOBILE, async open(page) {
    await page.locator("header button[aria-expanded]").last().click();
    await page.locator("[role=dialog] button[aria-expanded]").first().click();
  } },
  { name: "dropdown", path: "/", viewport: DESKTOP, async open(page) {
    await page.locator("header nav button[aria-expanded]").first().click();
  } },
  { name: "search", path: "/", viewport: DESKTOP, async open(page) {
    await page.locator("main [role=combobox]").first().fill("løn");
    await page.locator("[role=listbox]").waitFor();
    await page.keyboard.press("ArrowDown");
  } },
  { name: "field error", path: "/boliglaan", viewport: MOBILE, async open(page) {
    await page.locator("main input[type=text][inputmode]:visible").first().fill("abc");
    await page.keyboard.press("Tab");
    await page.locator("[aria-invalid=true]").first().waitFor();
  } },
  { name: "shared link error", path: `/boligstoette?s=${btoa(JSON.stringify({ v: "1", t: "boligstoette", i: {} }))}`, viewport: MOBILE, async open(page) {
    await page.locator("main [role=alert]:visible").first().waitFor();
  } },
];

const port = await new Promise((done) => {
  const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => done(port)); });
});
const base = `http://localhost:${port}`;
const server = spawn(process.execPath, ["server.js"], {
  cwd: dir, stdio: "ignore", env: { ...process.env, PORT: port, HOSTNAME: "localhost", NODE_ENV: "production" },
});
let browser;
try {
  for (let i = 0; ; i++) {
    if (await fetch(`${base}/api/health`).then((r) => r.ok, () => false)) break;
    if (i > 100) throw new Error("the server did not start");
    await new Promise((r) => setTimeout(r, 200));
  }
  let jobs;
  const paths = positionals.slice(1);
  if (flags.all || paths.length > 0) {
    if (flags.all) {
      const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
      paths.push(...[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
      if (paths.length === 0) throw new Error("the sitemap is empty");
    }
    jobs = [...new Set(paths)].flatMap((path) => [
      { path, name: "mobile light", viewport: MOBILE, scheme: "light", reflow: true },
      { path, name: "mobile dark", viewport: MOBILE, scheme: "dark", only: { type: "rule", values: ["color-contrast"] } },
    ]);
  } else {
    jobs = ["light", "dark"].flatMap((scheme) => [
      ...KEY_PAGES.flatMap((path) => [
        { path, name: `mobile ${scheme}`, viewport: MOBILE, scheme },
        { path, name: `desktop ${scheme}`, viewport: DESKTOP, scheme },
      ]),
      ...STATES.map((s) => ({ ...s, name: `${s.name} ${scheme}`, scheme })),
    ]);
  }
  browser = await chromium.launch();

  // One context per theme and viewport, so the pages share the browser cache.
  const contexts = new Map();
  const contextFor = (viewport, scheme) => {
    const key = `${viewport.width} ${scheme}`;
    if (!contexts.has(key)) {
      contexts.set(key, (async () => {
        // Reduced motion: a fade in progress would be measured as low contrast.
        const context = await browser.newContext({ viewport, colorScheme: scheme, reducedMotion: "reduce", locale: "da-DK", serviceWorkers: "block" });
        await context.route((u) => u.hostname !== "localhost", (route) => route.abort());
        return context;
      })());
    }
    return contexts.get(key);
  };

  const scan = async ({ path, viewport, scheme, open, only = TAGS, reflow }) => {
    const page = await (await contextFor(viewport, scheme)).newPage();
    page.setDefaultTimeout(10_000);
    try {
      await page.goto(base + path, { waitUntil: "load" });
      await page.waitForTimeout(300);
      await open?.(page);
      await page.evaluate(axeSource);
      const { violations } = await page.evaluate((runOnly) => window.axe.run(document, { runOnly, resultTypes: ["violations"] }), only);
      if (reflow) {
        await page.setViewportSize({ width: 320, height: 640 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (overflow > 0) violations.push({ id: "reflow-320", impact: "serious", nodes: [{ target: ["html"], html: "", failureSummary: `${overflow} px too wide` }] });
      }
      return violations.map((v) => ({
        rule: v.id, impact: v.impact,
        nodes: v.nodes.map((n) => ({ target: n.target.join(" "), html: n.html.slice(0, 200), why: n.failureSummary })),
      }));
    } finally {
      await page.close();
    }
  };

  const runs = [];
  for (let run = 0; run < Number(flags.runs); run++) {
    const queue = [...jobs];
    const results = [];
    await Promise.all(Array.from({ length: WORKERS }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        results.push({ path: job.path, name: job.name, violations: await scan(job) });
      }
    }));
    runs.push(results);
    const count = {};
    for (const v of results.flatMap((r) => r.violations)) count[v.impact] = (count[v.impact] ?? 0) + v.nodes.length;
    console.log(`run ${run + 1}: ${results.length} scans, elements per impact: ${JSON.stringify(count)}`);
  }

  const last = runs.at(-1).sort((a, b) => a.path.localeCompare(b.path));
  for (const r of last) {
    for (const v of r.violations) console.log(`${r.path} [${r.name}] ${v.impact} ${v.rule} x${v.nodes.length}: ${v.nodes[0].target}`);
  }
  if (flags.json) writeFileSync(flags.json, JSON.stringify(runs, null, 1));
  process.exitCode = runs.some((run) => run.some((r) => r.violations.length > 0)) ? 1 : 0;
} finally {
  await browser?.close();
  server.kill();
}
