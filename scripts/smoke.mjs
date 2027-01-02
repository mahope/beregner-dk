/**
 * Smoke test of the live site, run right after a release:
 *
 *   node scripts/smoke.mjs [base URL]
 *
 * It only makes ordinary GET requests to public addresses: no keys, no forms,
 * nothing is stored. It ends within a minute.
 *
 * Exit code 0: everything is right. 1: the same check got a wrong answer in all
 * three attempts, so the release should be rolled back. 2: something could not be
 * measured (no connection, timeout, blocked) or was wrong only some of the time,
 * which is no reason to roll back.
 *
 * CI runs it against the built site on every pull request (job `lhci`), so a new
 * title or heading must change PAGES there and cannot turn a release red.
 *
 * A change of the tax rates must change SALARY in the same pull request;
 * src/smoke.test.ts fails until it does. After a rollback, use the script from
 * the commit that is live again.
 */
import { pathToFileURL } from "node:url";

/** The sum of one salary in every tax bracket, per rate year: [gross, tax, net]. */
export const SALARY = {
  2027: [
    [300_000, 72_755, 203_245],
    [750_000, 224_439, 465_561],
    [3_000_000, 1_313_909, 1_446_091],
  ],
};
export const SALARY_QUERY = "kommuneskat=25&kirkeskat=true&kirkeskat_pct=0.8";

const PAGES = [
  ["/", "MinBeregner"],
  ["/loen-efter-skat", "Løn efter skat"],
  ["/brutto-netto", "nettoløn"],
  ["/boliglaan", "Boliglån"],
  ["/moms", "Momsberegner"],
  ["/su", "SU"],
];

class Wrong extends Error {}
class Unmeasured extends Error {}

async function get(base, path, type = "") {
  let response;
  let body;
  try {
    response = await fetch(new URL(path, base), {
      headers: { "user-agent": "minberegner-smoke" },
      signal: AbortSignal.timeout(7_000),
    });
    body = await response.text();
  } catch (error) {
    throw new Unmeasured(`${path}: ${error.name}`);
  }
  // A firewall or rate limit in front of the site answered, not the site.
  if (response.status === 403 || response.status === 429) throw new Unmeasured(`${path}: status ${response.status}`);
  if (response.status !== 200) throw new Wrong(`${path}: status ${response.status}`);
  const got = response.headers.get("content-type") ?? "";
  if (!got.includes(type)) throw new Wrong(`${path}: content type ${got}`);
  if (!body.trim()) throw new Wrong(`${path}: empty`);
  return body;
}

async function json(base, path) {
  const body = await get(base, path);
  try {
    return JSON.parse(body);
  } catch {
    throw new Wrong(`${path}: not JSON`);
  }
}

function same(what, got, expected) {
  if (got !== expected) throw new Wrong(`${what}: got ${got}, expected ${expected}`);
}

/** The checks of one attempt. Pages share most files, so each file is fetched once per attempt. */
function checks(base) {
  const files = new Map();
  const load = (file) => {
    if (!files.has(file)) files.set(file, get(base, file, file.endsWith(".js") ? "javascript" : "text/css"));
    return files.get(file);
  };
  return [
    async () => same("/api/health status", (await json(base, "/api/health")).status, "ok"),
    async () => same("moms of 1000", (await json(base, "/api/v1/moms?beloeb=1000")).moms, 250),
    async () => same("bmi of 70 kg and 175 cm", (await json(base, "/api/v1/bmi?vaegt=70&hoejde=175")).bmi, 22.9),
    ...[0, 1, 2].map((i) => async () => {
      const year = (await json(base, "/api/health")).satser?.aktivtAar;
      if (typeof year !== "number") throw new Wrong("/api/health: no rate year");
      if (!SALARY[year]) throw new Unmeasured(`no expected salary for the rate year ${year}`);
      const [gross, tax, net] = SALARY[year][i];
      const answer = await json(base, `/api/v1/loen?brutto=${gross}&${SALARY_QUERY}`);
      same(`tax of ${gross}`, answer.skat?.total, tax);
      same(`net salary of ${gross}`, answer.netto_aarlig, net);
    }),
    ...PAGES.map(([path, text]) => async () => {
      const html = await get(base, path, "text/html");
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
      if (!title.toLowerCase().includes(text.toLowerCase())) throw new Wrong(`${path}: the title is "${title}"`);
      const heading = html.match(/<h1[\s>].*?<\/h1>/s)?.[0].replace(/<[^>]*>/g, "").trim();
      if (!heading || !html.includes("<input")) throw new Wrong(`${path}: no heading or no field to fill in`);
      // A page that points at files from another build looks fine, but the calculator on it does not work.
      const files = new Set(html.match(/\/_next\/static\/[^"'\\ ]+\.(?:js|css)/g));
      if (![".js", ".css"].every((end) => [...files].some((file) => file.endsWith(end)))) throw new Wrong(`${path}: no scripts or no styles`);
      await Promise.all([...files].map((file) => load(file)));
    }),
  ];
}

/** Runs all checks; those that fail are tried again after a pause, three times in all. */
export async function smoke(base, { pause = 5_000, log = console.log } = {}) {
  let left = checks(base).map((_, i) => ({ i, wrong: 0 }));
  for (let attempt = 1; attempt <= 3 && left.length; attempt++) {
    if (attempt > 1) await new Promise((done) => setTimeout(done, pause));
    const all = checks(base);
    const results = await Promise.allSettled(left.map(({ i }) => all[i]()));
    left = left.filter((check, n) => {
      if (results[n].status === "fulfilled") return false;
      const error = results[n].reason;
      if (!(error instanceof Unmeasured)) check.wrong++;
      log(`attempt ${attempt}: ${error.message}`);
      return true;
    });
  }
  if (!left.length) return 0;
  return left.some((check) => check.wrong === 3) ? 1 : 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = process.argv[2] ?? "https://minberegner.dk";
  const code = await smoke(base);
  console.log(["ok", "WRONG", "NOT MEASURED"][code], base);
  process.exitCode = code;
}
