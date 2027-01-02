/**
 * Smoke test of the live site, run right after a release:
 *
 *   node scripts/smoke.mjs [base URL]
 *
 * It only makes ordinary GET requests to public addresses: no keys, no forms,
 * nothing is stored. It ends within a minute.
 *
 * Exit code 0: everything is right. 1: the site gave a wrong answer three times
 * in a row, so the release should be rolled back. 2: the site could not be
 * measured (no connection, timeout, blocked), which says nothing about the
 * release.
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

async function get(base, path) {
  let response;
  let body;
  try {
    response = await fetch(new URL(path, base), {
      headers: { "user-agent": "minberegner-smoke" },
      signal: AbortSignal.timeout(8_000),
    });
    body = await response.text();
  } catch (error) {
    throw new Unmeasured(`${path}: ${error.name}`);
  }
  // A firewall or rate limit in front of the site answered, not the site.
  if (response.status === 403 || response.status === 429) throw new Unmeasured(`${path}: status ${response.status}`);
  if (response.status !== 200) throw new Wrong(`${path}: status ${response.status}`);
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

const checks = (base) => [
  async () => same("/api/health status", (await json(base, "/api/health")).status, "ok"),
  async () => same("moms of 1000", (await json(base, "/api/v1/moms?beloeb=1000")).moms, 250),
  async () => same("bmi of 70 kg and 175 cm", (await json(base, "/api/v1/bmi?vaegt=70&hoejde=175")).bmi, 22.9),
  ...[0, 1, 2].map((i) => async () => {
    const year = (await json(base, "/api/health")).satser?.aktivtAar;
    if (!SALARY[year]) throw new Unmeasured(`no expected salary for the rate year ${year}`);
    const [gross, tax, net] = SALARY[year][i];
    const answer = await json(base, `/api/v1/loen?brutto=${gross}&${SALARY_QUERY}`);
    same(`tax of ${gross}`, answer.skat?.total, tax);
    same(`net salary of ${gross}`, answer.netto_aarlig, net);
  }),
  ...PAGES.map(([path, text]) => async () => {
    const heading = (await get(base, path)).match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
    if (!heading.toLowerCase().includes(text.toLowerCase())) throw new Wrong(`${path}: the title is "${heading}"`);
  }),
  // A page that points at files from another build looks fine, but no calculator on it works.
  async () => {
    const files = new Set((await get(base, "/loen-efter-skat")).match(/\/_next\/static\/[^"'\\ ]+\.(?:js|css)/g));
    if (files.size < 2) throw new Wrong("/loen-efter-skat: no scripts or styles on the page");
    await Promise.all([...files].map((file) => get(base, file)));
  },
];

/** Runs all checks; what fails is tried again after a pause, three times in all. */
export async function smoke(base, { pause = 5_000, log = console.log } = {}) {
  let left = checks(base);
  let errors = [];
  for (let attempt = 1; attempt <= 3 && left.length; attempt++) {
    if (attempt > 1) await new Promise((done) => setTimeout(done, pause));
    const results = await Promise.allSettled(left.map((check) => check()));
    errors = results.filter((r) => r.status === "rejected").map((r) => r.reason);
    left = left.filter((_, i) => results[i].status === "rejected");
    for (const error of errors) log(`attempt ${attempt}: ${error.message}`);
  }
  if (!errors.length) return 0;
  return errors.some((error) => !(error instanceof Unmeasured)) ? 1 : 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = process.argv[2] ?? "https://minberegner.dk";
  const code = await smoke(base);
  console.log(["ok", "WRONG", "NOT MEASURED"][code], base);
  process.exitCode = code;
}
