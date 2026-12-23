// Crawls both live domains on a local production build and counts technical SEO findings.
//
//   pnpm run build && cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
//   node scripts/seo-crawl.mjs [examples per finding] [server dir, default .next/standalone]
//
// It starts at each domain's sitemap, follows every internal link and takes about 15 seconds.
// `info_` lines are not counted as findings. IMAGES=1 also fetches every og:image, which is
// slow because each one is drawn on request. Exits with 1 when a finding is left.
import http from "node:http";
import { spawn } from "node:child_process";
import net from "node:net";

const show = Number(process.argv[2] ?? 5);
const serverDir = process.argv[3] ?? ".next/standalone";
const HOSTS = ["minberegner.dk", "beraknare.se"];
const port = await new Promise((r) => {
  const s = net.createServer().listen(0, "0.0.0.0", () => {
    const p = s.address().port;
    s.close(() => r(p));
  });
});
// HOSTNAME must be 0.0.0.0 as in the Dockerfile. Bound to 127.0.0.1, the proxy's rewrites never got an answer.
const srv = spawn(process.execPath, ["server.js"], {
  cwd: serverDir,
  stdio: "ignore",
  env: { ...process.env, PORT: String(port), HOSTNAME: "0.0.0.0", NODE_ENV: "production" },
});
const agent = new http.Agent({ keepAlive: false, maxSockets: 12 });
const get1 = (host, path) =>
  new Promise((res, rej) => {
    const q = http.get({ host: "127.0.0.1", port, path, agent, headers: { host } }, (r) => {
      const c = [];
      r.on("data", (d) => c.push(d));
      r.on("error", rej);
      r.on("aborted", () => rej(new Error(`aborted after ${c.length} chunks`)));
      r.on("end", () => res({ s: r.statusCode, h: r.headers, b: Buffer.concat(c) }));
    });
    q.on("error", rej);
    const w = setTimeout(() => { rej(new Error("timeout")); q.destroy(); }, 8000);
    q.on("close", () => clearTimeout(w));
  });
let retries = 0;
const get = (host, path) =>
  get1(host, path).catch(() => {
    retries++;
    return get1(host, path);
  });
const dec = (s) =>
  s
    ?.replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16)))
    .replace(/&#(\d+);/g, (_, x) => String.fromCodePoint(+x))
    .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const attrs = (t) => {
  const o = {};
  for (const m of t.matchAll(/([a-zA-Z:-]+)(?:="([^"]*)")?/g)) o[m[1].toLowerCase()] = dec(m[2] ?? "");
  return o;
};
const pool = async (items, fn, n = 6) => {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); }));
};
const strip = (u) => u.replace(/\/$/, "");
const res = {};

/** Findings that are a choice or a matter of copy, not a technical fault. */
const INFO = new Set(["title_under_20", "desc_under_70", "ld_headline_long"]);

async function crawl(host) {
  const base = `https://${host}`;
  const F = {};
  const add = (k, p, d = "") => (F[INFO.has(k) ? `info_${k}` : k] ??= []).push(d !== "" ? `${p} :: ${d}` : p);
  const toP = (u) => new URL(u, base).pathname;
  const sm = await get(host, "/sitemap.xml");
  const rb = await get(host, "/robots.txt");
  const sitemap = [...sm.b.toString().matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => dec(m[1]));
  if (new Set(sitemap).size !== sitemap.length) add("sitemap_dup", "/");
  for (const u of sitemap) if (!u.startsWith(base)) add("sitemap_foreign", u);
  const smSet = new Set(sitemap.map(toP));
  if (/^Disallow: \/_next\//m.test(rb.b.toString())) add("robots_blocks_assets", "/robots.txt");
  const pages = {};
  const seen = new Set(smSet);
  let queue = [...smSet];
  while (queue.length) {
    const batch = queue;
    queue = [];
    await pool(batch, async (p) => {
      const r = await get(host, p);
      const g = (pages[p] = { s: r.s, loc: r.h.location, ct: r.h["content-type"] || "", xr: r.h["x-robots-tag"] });
      if (r.s !== 200 || !g.ct.includes("html")) return;
      const raw = r.b.toString();
      const ld = [...raw.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
      const h = raw.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "<svg/>");
      g.lang = h.match(/<html[^>]*lang="([^"]*)"/)?.[1];
      g.titles = [...h.matchAll(/<title>([\s\S]*?)<\/title>/g)].map((m) => dec(m[1]));
      g.meta = {};
      g.metaN = {};
      for (const m of h.matchAll(/<meta ([^>]*)>/g)) {
        const a = attrs(m[1]);
        const k = a.name || a.property;
        if (k) { g.meta[k] = a.content; g.metaN[k] = (g.metaN[k] || 0) + 1; }
      }
      g.canon = [];
      g.alt = {};
      for (const m of h.matchAll(/<link ([^>]*)>/g)) {
        const a = attrs(m[1]);
        if (a.rel === "canonical") g.canon.push(a.href);
        if (a.rel === "alternate" && a.hreflang) g.alt[a.hreflang] = a.href;
      }
      g.heads = [...h.matchAll(/<h([1-6])[\s>][\s\S]*?<\/h\1>/g)].map((m) => [+m[1], dec(m[0].replace(/<[^>]*>/g, "")).trim()]);
      g.imgs = [...h.matchAll(/<img ([^>]*)>/g)].map((m) => attrs(m[1]));
      g.ids = new Set([...h.matchAll(/\sid="([^"]*)"/g)].map((m) => dec(m[1])));
      const main = h.match(/<main[\s\S]*<\/main>/)?.[0] ?? "";
      g.mainLinks = new Set([...main.matchAll(/<a ([^>]*)>/g)].map((m) => attrs(m[1]).href).filter((x) => x && (/^\/(?!\/)/.test(x) || x.startsWith(base))).map(toP));
      const text = main.replace(/<[^>]*>/g, " ");
      if (/\bNaN\b|\bundefined\b/.test(text)) add("failed_calculation_in_text", p, text.match(/.{0,40}\b(NaN|undefined)\b.{0,20}/s)?.[0].trim());
      g.links = [];
      for (const m of h.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)) {
        const a = attrs(m[1]);
        const href = a.href;
        if (href === undefined) { add("a_no_href", p); continue; }
        if (!m[2].replace(/<[^>]*>/g, "").trim() && !a["aria-label"] && !/alt="[^"]+"|aria-label/.test(m[2])) add("link_no_text", p, href);
        if (/^(mailto|tel|javascript):/.test(href)) continue;
        const u = new URL(href, base + p);
        if (u.host !== host) { if (u.protocol === "http:") add("http_ext_link", p, href); continue; }
        g.links.push([u.pathname, u.hash]);
        if (!seen.has(u.pathname)) { seen.add(u.pathname); queue.push(u.pathname); }
      }
      g.ld = [];
      for (const t of ld) { try { g.ld.push(JSON.parse(t)); } catch (e) { add("ld_invalid_json", p, e.message); } }
    });
  }
  const inl = {}, inMain = {};
  for (const [p, g] of Object.entries(pages)) {
    if (!g.links) continue;
    for (const [t] of g.links) if (t !== p) (inl[t] ??= new Set()).add(p);
    for (const t of g.mainLinks) if (t !== p) (inMain[t] ??= new Set()).add(p);
  }
  const T = {}, D = {}, images = new Set();
  for (const [p, g] of Object.entries(pages)) {
    const from = `from ${inl[p]?.size || 0}: ${[...(inl[p] || [])].slice(0, 3).join(",")}`;
    if (smSet.has(p) && g.s !== 200) add("sitemap_not_200", p, g.s);
    if (g.s >= 400) add("broken_link", p, `${g.s} ${from}`);
    else if (g.s >= 300) add("link_to_redirect", p, `${g.loc} ${from}`);
    if (!g.links) continue;
    const m = g.meta;
    const self = p === "/" ? base : base + p;
    g.noindex = /noindex/.test((m.robots || "") + (g.xr || ""));
    if (g.noindex) { add(smSet.has(p) ? "sitemap_noindex" : "info_noindex_linked", p); continue; }
    if (!smSet.has(p)) {
      if (g.canon[0] && strip(g.canon[0]) !== self) add("info_canonicalised_elsewhere", p, g.canon[0]);
      else add("indexable_not_in_sitemap", p);
    }
    const title = g.titles[0];
    const isCanonical = !g.canon[0] || strip(g.canon[0]) === self;
    if (g.titles.length !== 1) add("title_count", p, g.titles.length);
    if (title) {
      if (isCanonical) (T[title] ??= []).push(p);
      if (title.length > 65) add("title_over_65", p, `${title.length} ${title}`);
      if (title.length < 20) add("title_under_20", p, title);
    }
    const d = m.description;
    if (!d) add("desc_missing", p);
    else {
      if (isCanonical) (D[d] ??= []).push(p);
      if (d.length > 160) add("desc_over_160", p, d.length);
      if (d.length < 70) add("desc_under_70", p, `${d.length} ${d}`);
    }
    for (const k of ["description", "robots", "og:title", "og:url", "og:description"]) if (g.metaN[k] > 1) add("meta_dup", p, k);
    if (g.canon.length !== 1) add("canonical_count", p, g.canon.length);
    else if (smSet.has(p) && strip(g.canon[0]) !== self) add("canonical_not_self", p, g.canon[0]);
    for (const k of ["og:title", "og:description", "og:url", "og:image", "og:type", "og:site_name", "og:locale", "og:image:alt", "twitter:card", "twitter:title", "twitter:image", "viewport"]) if (!m[k]) add(`missing_${k}`, p);
    if (m["og:url"] && g.canon[0] && strip(m["og:url"]) !== strip(g.canon[0])) add("ogurl_ne_canonical", p, m["og:url"]);
    if (m["og:image"]) images.add(m["og:image"]);
    if (g.lang !== (host === "minberegner.dk" ? "da" : "sv")) add("lang_wrong", p, g.lang);
    const h1 = g.heads.filter((x) => x[0] === 1);
    if (h1.length !== 1) add("h1_count", p, h1.length);
    let prev = 0;
    for (const [l, t] of g.heads) {
      if (prev && l > prev + 1) add("heading_skip", p, `h${prev}->h${l} ${t}`);
      if (!t) add("heading_empty", p, `h${l}`);
      prev = l;
    }
    if (g.heads[0] && g.heads[0][0] !== 1) add("first_heading_not_h1", p, `h${g.heads[0][0]} ${g.heads[0][1]}`);
    for (const i of g.imgs) if (!("alt" in i)) add("img_no_alt", p, i.src);
    for (const [t, hash] of g.links) if (hash.length > 1 && pages[t]?.ids && !pages[t].ids.has(decodeURIComponent(hash.slice(1)))) add("dead_anchor", p, t + hash);
    if (p !== "/") {
      if (!inl[p]) add("orphan", p);
      else if (!inMain[p]) add("info_only_nav_footer_links", p);
    }
    const walk = (o, f) => {
      if (Array.isArray(o)) for (const x of o) walk(x, f);
      else if (o && typeof o === "object") { f(o); for (const x of Object.values(o)) walk(x, f); }
    };
    const blocks = g.ld.flatMap((x) => x["@graph"] || [x]);
    g.types = blocks.map((x) => [].concat(x["@type"]).join("+"));
    // Blocks with the same @id describe one entity, so only blocks without one can be duplicates.
    const anonymous = blocks.filter((x) => !x["@id"]).map((x) => x["@type"]);
    for (const t of new Set(anonymous)) if (anonymous.filter((x) => x === t).length > 1) add("ld_dup_type", p, t);
    if (p !== "/" && !g.types.includes("BreadcrumbList")) add("no_breadcrumb_ld", p);
    for (const b of g.ld) {
      if (!/^https?:\/\/schema\.org\/?$/.test(b["@context"])) add("ld_context", p, b["@context"]);
      walk(b, (o) => {
        const t = o["@type"];
        const need = (...ks) => { for (const k of ks) if (o[k] === undefined || o[k] === "" || o[k] === null) add("ld_missing_field", p, `${t}.${k}`); };
        for (const [k, v] of Object.entries(o)) {
          if (v === "" || v === null) add("ld_empty_value", p, `${t}.${k}`);
          if (typeof v === "string" && /undefined|NaN|\[object/.test(v)) add("ld_garbage", p, `${t}.${k}`);
          if (["url", "item", "@id", "image", "logo", "contentUrl"].includes(k) && typeof v === "string") {
            if (!/^https:\/\//.test(v)) add("ld_relative_url", p, `${t}.${k}=${v}`);
            else if (["url", "item"].includes(k) && t !== "ImageObject" && new URL(v).host === host) {
              const q = pages[toP(v)];
              if (!q) add("ld_url_uncrawled", p, `${t}.${k}=${v}`);
              else if (q.s !== 200) add("ld_url_not_200", p, v);
            }
          }
        }
        if (t === "WebApplication" || t === "SoftwareApplication") need("name", "applicationCategory", "offers", "operatingSystem");
        if (t === "Organization" || t === "WebSite") need("name");
        if (o === b && ["Organization", "WebSite"].includes(t)) need("url");
        if (t === "Offer") need("price", "priceCurrency");
        if (t === "Question") need("name", "acceptedAnswer");
        if (t === "Answer") need("text");
        if (["Article", "BlogPosting", "NewsArticle"].includes(t)) {
          need("headline", "datePublished", "author", "image", "publisher", "mainEntityOfPage");
          for (const k of ["datePublished", "dateModified"]) if (o[k] && !/^\d{4}-\d\d-\d\d/.test(o[k])) add("ld_bad_date", p, o[k]);
          if (o.dateModified < o.datePublished) add("ld_date_order", p);
          if (o.headline?.length > 110) add("ld_headline_long", p, o.headline.length);
        }
        if (t === "HowTo") need("name", "step");
        if (t === "FAQPage") {
          const n = (o.mainEntity || []).map((x) => x.name);
          if (!n.length) add("ld_missing_field", p, "FAQPage.mainEntity");
          if (new Set(n).size !== n.length) add("ld_faq_dup_q", p);
        }
        if (t === "BreadcrumbList") {
          const e = o.itemListElement || [];
          if (!e.length) add("ld_missing_field", p, "BreadcrumbList.itemListElement");
          e.forEach((x, i) => {
            if (x.position !== i + 1) add("ld_breadcrumb_pos", p);
            if (!x.name && !x.item?.name) add("ld_missing_field", p, "ListItem.name");
            if (!x.item && i < e.length - 1) add("ld_missing_field", p, "ListItem.item");
          });
          const last = e.at(-1)?.item?.["@id"] ?? e.at(-1)?.item;
          if (typeof last === "string" && toP(last) !== p) add("ld_breadcrumb_last_ne_page", p, last);
        }
      });
    }
  }
  for (const [t, ps] of Object.entries(T)) if (ps.length > 1) add("title_dup", ps.join(","), t);
  for (const [t, ps] of Object.entries(D)) if (ps.length > 1) add("desc_dup", ps.join(","), t);
  if (process.env.IMAGES) await pool([...images], async (u) => {
    const x = new URL(u);
    const r = await get(x.host, x.pathname + x.search);
    if (r.s !== 200 || !/^image\//.test(r.h["content-type"])) add("og_image_bad", u, r.s);
  }, 4);
  const P = {};
  const probe = async (k, h, path) => {
    const r = await get(h, path);
    const b = r.b.toString();
    P[k] = `${r.s} ${r.h.location || ""} robots=${/name="robots" content="([^"]*)/.exec(b)?.[1] || r.h["x-robots-tag"] || "-"} canon=${/rel="canonical" href="([^"]*)/.exec(b)?.[1] || "-"}`;
  };
  for (const x of ["/bmi/", "/BMI", "/findes-ikke", "/blog/findes-ikke", "/kategori/findes-ikke", "/valuta/xx", "/omregn/xx", "/kalender", "/kalender/1900", "/dage-til/xx", "/dagar-till/xx", "/klokken-i/xx", "/loen-efter-skat", "/lon-efter-skatt", "/design-system", "/embed/bmi", "/bmi?utm=1", "/dato", "/datum", "/beregner.no"]) await probe(x, host, x);
  await probe("www/bmi", `www.${host}`, "/bmi");
  res[host] = { robots: rb.b.toString(), smSet, F, P, pages, ogImages: images.size };
}

let failed;
try {
  for (let i = 0; ; i++) {
    try { await get(HOSTS[0], "/robots.txt"); break; } catch (e) {
      if (i > 100) throw e;
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  await Promise.all(HOSTS.map(crawl));
  for (const [host, r] of Object.entries(res))
    for (const [p, g] of Object.entries(r.pages)) {
      if (!g.links || g.noindex || !r.smSet.has(p)) continue;
      const self = p === "/" ? `https://${host}` : `https://${host}${p}`;
      const add = (k, d = "") => (r.F[k] ??= []).push(`${p} :: ${d}`);
      const vals = Object.values(g.alt);
      if (!vals.length) { add("info_hreflang_none"); continue; }
      if (!vals.some((v) => strip(v) === self)) add("hreflang_no_self", JSON.stringify(g.alt));
      for (const [l, v] of Object.entries(g.alt)) {
        const x = new URL(v);
        const q = res[x.host]?.pages[x.pathname];
        if (!q) add("hreflang_target_unknown", `${l} ${v}`);
        else if (q.s !== 200) add("hreflang_target_not_200", `${v} ${q.s}`);
        else if (!Object.values(q.alt || {}).some((y) => strip(y) === self)) add("hreflang_not_reciprocal", v);
      }
    }
} catch (e) { failed = e; } finally { srv.kill(); }
if (failed) { console.error(failed); process.exit(1); }
let total = 0;
for (const [h, r] of Object.entries(res)) {
  const ps = Object.values(r.pages);
  console.log(`== ${h} sitemap=${r.smSet.size} crawled=${ps.length} html200=${ps.filter((g) => g.links).length} ldblocks=${ps.reduce((n, g) => n + (g.ld?.length || 0), 0)} ogimages=${r.ogImages}`);
  for (const [k, v] of Object.entries(r.F).sort()) {
    if (!k.startsWith("info_")) total += v.length;
    console.log(k, v.length);
    for (const x of v.slice(0, show)) console.log("    ", x.slice(0, 230));
  }
  if (show) { console.log(r.P); console.log(r.robots); }
}
console.log(`findings: ${total} (retried requests: ${retries})`);
process.exit(total ? 1 : 0);
