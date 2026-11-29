# Teknologi-radar: minberegner.dk (repo `beregner-dk`)

Dato: 28/11-2026. Grundlag: repoet på `master` (3887c3c), målinger på agent-worker i en `node:26`-container (Node 26.13.1, `--cpus=8`, maskinen var delt med andre jobs, så tallene har støj på cirka ±15 %), plus officielle release notes. Intet er ændret i repoet på Forgejo.

## Kort konklusion

Den største gevinst ligger ikke i et nyt framework. Den ligger i to ting, vi selv har bygget ind:

1. **Alle 245 ruter renderes dynamisk på hver request.** Root-layoutet kalder `headers()` (via `getLocale()`/`getCurrentDomainConfig()` til multi-domæne-opsætningen), så `next build` markerer samtlige sider som `ƒ (Dynamic)`. Kun 1 HTML-fil prerenderes, og svarene sendes med `Cache-Control: private, no-cache, no-store`. Intet CDN kan cache dem. Rettes det, bliver sitet reelt statisk.
2. **CI bruger 46 s af et 69 s build på TypeScript-tjek med tsc 6** og kører testene i den langsomste kombination (jsdom, isoleret, også for de 242 testfiler, der ikke rører DOM'en). Med de rigtige indstillinger falder test fra 150 s til cirka 50 s og build fra 69 s til cirka 25 s.

## Målinger

### Install, lint og typecheck

| Måling | Tid | Bemærkning |
|---|---|---|
| `npm ci`, kold cache | 16,1 s | 214 pakker, 727 MB `node_modules` |
| `npm ci`, varm cache (`--prefer-offline`) | 12,5 s | |
| `pnpm install --frozen-lockfile` (12.23) | 4,1 s | varm store på værten |
| `bun install` (1.4) | 1,4 s | varm cache på værten |
| Eneste pakke med install-script | `fsevents` | kun macOS, optional; supply chain-fladen er lille |
| oxlint 1.95 på `src` (1.059 filer, 96 regler) | 58 ms | |
| Biome 2.6 lint på `src` | 0,95 s | exit 1 (eksisterende fund; lint er non-blocking i CI) |
| tsc 6.0 `tsconfig.json` (det `next build` tjekker, inkl. `.next/types`) | 43,1 s | |
| tsc 7.0.2 samme config | 4,3 s | **10x hurtigere, 0 fejl** |
| tsc 6.0 `tsconfig.test.json` | 39,2 s | |
| tsc 7.0.2 `tsconfig.test.json` | 4,0 s | 0 fejl |

### Build

| Scenarie | Compile | TypeScript | I alt |
|---|---|---|---|
| Kold (som CI i dag) | 17 s | 46 s | **69 s** |
| Kold med `typescript.ignoreBuildErrors: true` | 24 s | 0 s | cirka 28 s |
| Varm `.next/cache`, uden typecheck | 6 s | 0 s | cirka 10 s |
| Varm `.next/cache`, men tsbuildinfo væk (CI-cache af kun `.next/cache`) | 7 s | 46 s | cirka 55 s |

Pointen: at cache `.next/cache` i CI hjælper kun, hvis typecheck samtidig flyttes ud af `next build`. Ellers æder tsc 6 gevinsten.

### Test (Vitest 5.1, 4 workers)

| Variant | Fuld suite (373 filer, 6.160 tests) | Fejl |
|---|---|---|
| jsdom, isoleret, forks (i dag) | 150 s | 0 |
| happy-dom 21 | 100 s (−33 %) | 43 (CVR-route, proxy, Promille, AdBanner, BMI) |
| **`pool: vmThreads`, jsdom** | **51 s (−66 %)** | **2** (`standarddato`, `instrumentation.lifecycle`) |
| `isolate: false`, jsdom | 36 s (−76 %) | 249 (delt tilstand, især `label-a11y` og `AdBanner`) |

Udsnit (52 komponentfiler): jsdom 24,9 s, happy-dom 25,6 s, vmThreads 17,1 s, no-isolate 18,2 s, no-isolate + happy-dom 11,0 s.

Desuden: **242 af 373 testfiler** (alle `.test.ts`-filer minus 8) nævner hverken `document`, `window`, `render(` eller `screen.` og kan køre i `environment: "node"` uden jsdom. Det er gratis tid.

### JS pr. side (gzip -9, summeret over `<script>`-chunks i HTML'en)

| Side | JS-filer | JS rå | JS gzip | HTML gzip |
|---|---|---|---|---|
| `/` | 15 | 881 KB | 277 KB | 60 KB (477 KB rå) |
| `/moms` | 16 | 941 KB | 295 KB | 35 KB |
| `/brutto-netto` | 16 | 920 KB | 289 KB | 22 KB |
| `/bmi` | 16 | 934 KB | 294 KB | 24 KB |
| `/blog` | 14 | 878 KB | 275 KB | 23 KB |

Største chunk (123 KB gzip) er react-dom plus Sentry inkl. `browserTracingIntegration`. To Next-runtime-chunks på 44 og 39 KB. Selve beregneren (`/moms`) er cirka 10 KB. Alle sider har den samme cirka 270 KB grundlast; beregneren er en lille del. Lokal TTFB fra standalone-serveren: 27-67 ms (uden netværk; reelt mere, fordi intet caches).

Bemærk også: `SENTRY_TRACES_SAMPLE_RATE = 0.1` i `src/lib/sentry-config.ts`. Det strider mod den faste regel om, at Sentry kun bruges til fejl (ingen traces), og det er tracing-koden, der gør Sentry tungt i browseren.

## 1. Radar

Kategorier: **Adopt** = gør det nu. **Trial** = prøv på en gren og mål. **Assess** = hold øje, prototype. **Hold** = lad være.

| Teknologi | Kategori | Forventet gevinst | Modenhed | Supply chain | Risiko |
|---|---|---|---|---|---|
| Statisk rendering: domæne som route-param i stedet for `headers()` (proxy rewriter `host/sti` til `/[domain]/sti`, `generateStaticParams` for de 3 domæner) | **Adopt** | Målt: 245 ruter går fra `ƒ` til prerenderet. Estimeret: TTFB fra server-render til fil/CDN-hit, CPU på Hetzner næsten nul, mulighed for CDN-cache | Next 16 stable | Ingen nye deps | Mellem: multi-domæne-logik, hreflang og canonical skal testes |
| Cache Components / `ensureStatic` (Next 16.4) | **Trial** | Garanti mod at en side ved et uheld bliver dynamisk igen; bliver default i Next 17 | Stable i 16.4 (6/10-26), anbefalet til alle apps | Next selv | Lav-mellem: `headers()` må ikke bruges i cached scope |
| TypeScript 7.0 (tsgo) til `typecheck` + `typescript.ignoreBuildErrors` i `next build` | **Adopt** | Målt: 43 s → 4,3 s pr. typecheck; −46 s pr. kold build | Stable 7.0.2 (juli 2026) | Microsoft; native binær | Lav: de to testvagter skal importere `@typescript/typescript6` (re-eksporterer 6.0-API'et) i stedet for `typescript` |
| Vitest `pool: vmThreads` + `environment: node` for ikke-DOM-filer (Vitest `projects`) | **Adopt** | Målt: 150 s → 51 s med vmThreads alene; node-env for 242 filer giver estimeret yderligere −15-25 s | Vitest 5.1 stable | Allerede i brug | Lav: 2 tests skal rettes (tidszone, instrumentation-livscyklus). vmThreads kan lække hukommelse; sæt `vmMemoryLimit` |
| Vitest `isolate: false` | **Hold** (for nu) | Målt: 36 s, men 249 fejl | stable | – | Høj: kræver oprydning af global tilstand i 17 filer |
| happy-dom 21 | **Hold** | Målt: −33 %, men 43 fejl og mindre end vmThreads giver | stable | 1 hovedvedligeholder | Mellem: DOM-afvigelser (clipboard, Request/Response i route-tests) |
| Vitest browser mode | **Hold** | Langsommere (3-4x ifølge brugerrapporter) | stable | Playwright | Ingen gevinst for denne suite |
| Sentry: fjern tracing, `bundleSizeOptimizations` (`excludeTracing`, `excludeDebugStatements`), `routeManifestInjection: false` | **Adopt** | Estimeret: −30-45 KB gzip pr. side (tracing er den tunge del; Sentry selv angiver cirka 25 KB gzip for `@sentry/nextjs` uden tracing) | `@sentry/nextjs` 11.20; tree-shaking virker med Turbopack fra 11.7 | Sentry | Lav. Og det bringer repoet i tråd med "Sentry kun til fejl" |
| Lazy Sentry (`@sentry/browser` indlæst efter `load`/`requestIdleCallback`, eller egen `fejlspor`-klient på 1-2 KB) | **Trial** | Estimeret: yderligere −20-25 KB gzip ud af den kritiske sti | `@sentry/nextjs` har ingen officiel lazy-loader | – | Mellem: fejl før init fanges ikke |
| React Compiler 1.0 (`reactCompiler: true`) | **Trial** | Estimeret: bedre INP i formularer med mange felter; build lidt langsommere (Babel) indtil Rust-porten | Compiler 1.0 stable (okt. 2025); Rust-port eksperimentel, default på canary | Meta | Lav-mellem: mål INP før/efter |
| Server Components til indholdet, kun beregneren som klient-ø | **Adopt** (gennemgang) | 178 filer har `"use client"`. Root-layoutet trækker Header, CookieConsent, ServiceWorker, BeregnerAssistent, ThemeProvider og LocaleProvider ind på alle sider; at gøre dem server- eller lazy-komponenter er hvor de sidste KB findes | stable | – | Lav |
| Preact-compat i Next | **Hold** | Ikke en understøttet vej i App Router/RSC (Next ejer react-dom-versionen) | – | – | Høj |
| Turbopack (nuværende) | **Adopt** (behold) | Kold compile 17 s, varm 3-6 s | stable, default i Next 16 | Vercel | – |
| next-rspack / Rspack 2 | **Hold** | Ingen grund: Turbopack er default, rspack-pluginet er stadig "experimental" med kendte chunk-fejl | Rspack 2.3 stable; next-rspack eksperimentel | ByteDance | Mellem |
| Vite 8 + Rolldown | **Assess** (kun relevant ved frameworkskifte) | Driver Astro 7, React Router, TanStack Start; Vitest kører allerede på Vite 8.1 | Vite 8.4 stable | VoidZero | – |
| Oxc (transformer/minifier) | **Hold** direkte | Kommer gratis via Vite/Rolldown; Next bruger SWC | 0.160, pre-1.0 | VoidZero | – |
| Lightning CSS | **Adopt** (har det allerede) | Tailwind v4 bruger det internt | stable | Parcel | – |
| oxlint 1.95 | **Trial** (ved siden af Biome) | Målt: 58 ms mod Biome 0,95 s. Type-aware regler (stable juli 2026, bygger på TS 7) fanger fejl Biome ikke kan, fx `no-floating-promises` | stable | VoidZero | Lav. Biome er allerede hurtig, så det er reglerne, ikke farten, der er argumentet |
| Biome 2.6 | **Adopt** (behold) | – | stable | community | – |
| pnpm 12 i CI og Docker | **Adopt** | Målt: 12,5 s → 4,1 s install. `minimumReleaseAge` (default 1 døgn) og `blockExoticSubdeps` giver supply chain-værn npm mangler | 12.24 stable (nov. 2026) | stor vedligeholderbase | Lav: `pnpm import` laver lockfilen; standalone-output virker med pnpm |
| Bun install | **Assess** | Målt: 1,4 s, men pnpm giver release-cooldown og lockfil-politik | Bun 1.4.5 (Rust-omskrivning aug. 2026) | Anthropic-ejet, ét firma | Mellem: ny kodebase efter Rust-omskrivningen |
| Bun som produktions-runtime | **Assess** | Bun-egne tal: Next SSR idle 142 MB mod 195 MB på Node 26. Bliver irrelevant, hvis sitet bliver statisk | 1.4, egne benchmarks | – | Mellem: brugerrettet; ikke 100 % Node-kompatibel |
| Node 26 LTS | **Adopt** (behold) | LTS fra 28/10-26 til april 2029 | stable | – | Bemærk: agent-worker kører Node 24 som standard |
| Deno 2.9 | **Hold** | Ingen konkret gevinst for Next | stable | Deno Inc. | – |
| CI: cache `.next/cache` + pnpm-store, byg én gang og genbrug artefaktet i Lighthouse-jobbet | **Adopt** | Estimeret: CI fra cirka 2 × (16 + 69) + 150 s ≈ 5 min CPU til cirka 1,5 min. I dag bygger `ci.yml` og `lighthouse.yml` hver sin kopi | – | – | Lav |
| Lighthouse kun på berørte sider (+ fast stikprøve på 5 sider) | **Trial** | I dag måles kun `/`, som er atypisk (477 KB HTML). En beregnerside er mere repræsentativ | – | – | Lav |
| Cloudflare (proxied) foran Dokploy | **Trial**, efter statisk-omlægningen | HTTP/3, Brotli/Zstd, edge-cache af statiske sider tæt på mobilbrugere. Uden statisk rendering kan kun `/_next/static` caches | stable | Cloudflare | Mellem: caching-regler for `/api/*`, cookie-banner og Plausible/Umami; Traefik skal stole på CF-IP'er |
| Partytown 1.0 til AdSense | **Hold** | Partytown kan ikke proxye synkrone DOM-ændringer (`document.write`), og jeg fandt ingen dokumentation for, at `adsbygoogle.js` virker i en worker (kun rettelser til Google Publisher Tag) | v1.0 (QwikDev) | – | Høj: risiko for tabt annonceindtægt og policy-brud |
| Lazy AdSense: indlæs `adsbygoogle.js` efter første interaktion eller når slottet nærmer sig viewport, med reserveret højde | **Adopt** (når AdSense kommer) | Bevarer LCP/CLS; INP-effekten af AdSense er typisk den største enkeltpost på annoncesider | – | Google | Lav-mellem: lidt færre visninger "above the fold" |
| Astro 7 (React-øer) | **Assess** (prototype) | Estimeret: 270-295 KB → cirka 65-80 KB gzip pr. beregnerside (React 19 + react-dom ≈ 60 KB + beregner ≈ 10 KB, ingen router, ingen Sentry i den kritiske sti) | 7.4 stable (okt. 2026); Rust-compiler, Vite 8/Rolldown | Ejet af Cloudflare siden 16/1-26, MIT | Se afsnit 4 |
| TanStack Start 1.x | **Hold** | Ingen øer; RSC stadig eksperimentel. Ingen fordel over Next for et indholdssite | 1.0 stable 13/10-26 | Tanner Linsley + sponsorer | – |
| React Router 8 framework mode | **Hold** | Prerender muligt, men fuld hydrering af hele siden som Next | 8.5 stable | Shopify | – |
| SvelteKit 3 / Svelte 5 | **Hold** | Mindre JS (≈ 20-30 KB), men alle 6.160 React-tests og -komponenter skal skrives om | stable | community | Høj omskrivning |
| SolidStart 2 | **Hold** | Som Svelte | 2.2 stable | lille team | Høj |
| Qwik 2 | **Hold** | Resumability, men 2.0 er stadig RC | 2.0.0-rc.5 | Builder.io/QwikDev | Høj |

## 2. Top 5 anbefalinger (prioriteret)

### 1. Gør sitet statisk: domæne som param, ikke `headers()`
Proxyen rewriter allerede; lad den rewrite til `/[domain]/…` og læs domænet fra `params` i layout, `generateMetadata` og sider. `generateStaticParams` returnerer de 3 domæner. Behold `/api/*` dynamisk.
- **CWV:** TTFB går fra server-render pr. request til en statisk fil (og senere CDN-hit). På mobil er TTFB direkte en del af LCP. Forventet LCP-forbedring på mobil: 100-300 ms afhængigt af afstand og belastning (estimat).
- **Drift:** Hetzner-CPU pr. visning nær nul; containeren tåler trafikspidser.
- **Forudsætning for** Cloudflare-edge-cache og for et eventuelt Astro-skifte senere (samme datamodel).
- **Build:** uændret eller lidt længere (245 × 3 sider prerenderes, men det tager under 1 s i dag).

### 2. Flyt typecheck til TS 7 og slå det fra i `next build`
`"typecheck": "tsc …"` med `typescript@7`, `typescript: { ignoreBuildErrors: true }` i `next.config.ts`, og et særskilt `npm run typecheck`-trin i CI (efter `next typegen`, så `.next/types` er med). De to testvagter (`regnestykker.test.ts`, `procent-i-synlig-tekst.test.tsx`) skifter `import ts from "typescript"` til `@typescript/typescript6`.
- **Build:** 69 s → cirka 28 s kold (målt: TypeScript-fasen på 46 s forsvinder).
- **Typecheck:** 43 s → 4,3 s (app) og 39 s → 4,0 s (test). Samlet CI-gevinst cirka 115 s pr. kørsel.

### 3. Vitest: `vmThreads` for DOM-tests, `node` for resten
Brug `test.projects`: ét projekt `environment: "node"` for `*.test.ts` uden DOM (242 filer), ét med `jsdom` + `pool: "vmThreads"` for resten. Ret de 2 fejlende tests. Kør `vitest doctor` for at bekræfte.
- **CI-tid:** 150 s → 51 s målt med vmThreads alene; med node-projektet estimeret cirka 35-40 s. Det fjerner også behovet for `--testTimeout=30000`-krykken.

### 4. Slank Sentry i browseren
Sæt `tracesSampleRate` til 0 (og fjern `browserTracingIntegration`), slå `bundleSizeOptimizations.excludeTracing`, `excludeDebugStatements` og `routeManifestInjection: false` til. Næste skridt: indlæs Sentry efter `load`, eller send fejl til egen `fejlspor` med en lille `window.onerror`-klient.
- **JS pr. side:** estimeret −30-45 KB gzip (fra cirka 295 til cirka 250-265 KB), og yderligere −20-25 KB med lazy init.
- **INP/TBT:** mindre parse- og eksekveringstid på billige Android-telefoner før hydrering.

### 5. CI-pipeline: én build, caches og pnpm
Byg én gang i `ci.yml`, gem `.next` og `node_modules` som artefakt/cache, og lad Lighthouse-jobbet genbruge dem (eller kør Lighthouse mod Docker-imaget fra samme build). Cache `.next/cache` og pnpm-store. Skift til pnpm 12 med `minimumReleaseAge` (supply chain-værn). Lighthouse på 3-5 repræsentative beregnersider plus de berørte sider, ikke kun `/`.
- **CI-tid:** install 12,5 s → 4,1 s (målt), varm build cirka 10 s (målt), Lighthouse-jobbet slipper for sin egen install + build (cirka 85 s i dag). Samlet estimat med punkt 2 og 3: fra cirka 5 min CPU-tid til cirka 1,5 min.

## 3. Hold øje med

| Hvad | Status nu | Hvorfor | Forventet stabil |
|---|---|---|---|
| Next.js 17 | Ikke annonceret; 16.5 på canary.71 | Cache Components bliver default; måske TS 7-API | Uvist. Holdet antyder evt. lancering uden beta. Tidligst Q1 2027 (gæt) |
| Rust-port af React Compiler i Turbopack (`turbopackRustReactCompiler`) | Eksperimentel, default på canary | Fjerner Babel-straffen ved React Compiler | Med Next 16.5/17 |
| TypeScript 7.1 med nyt API | `7.1.0-beta` | Lader testvagterne, Next og Astro bruge TS 7 direkte; så kan `@typescript/typescript6` fjernes | Beta nu; stabil inden for få måneder (gæt: Q1 2027) |
| oxlint type-aware med tsrs-backend | Ny (16/11-26) | Hurtigere type-aware lint på TS 7.1-basis | 2027 |
| oxlint JS-plugins | Alpha | Kun relevant, hvis vi får brug for ESLint-plugins | Uvist |
| Astro 7.x eksperimentelle incremental static builds (7.2) | Eksperimentel | Hurtige builds af 600+ sider ved et skifte | 2027 |
| Vitest `browser.importMapMocks` (5.1) | Eksperimentel | Kun relevant ved browser mode | – |
| Bun 1.4.x som runtime | Stable, men ny Rust-kodebase | Lavere RAM; mister værdi, hvis sitet bliver statisk | Vent 2-3 patchrunder |
| Rspack 2.3 i Next (`@next-rspack/core` 1.0 beta) | Beta | Kun fallback, hvis Turbopack giver problemer | – |
| Preact 11 | 11.2 stable | Relevant som ø-runtime i Astro (≈ 10 KB i stedet for ≈ 60 KB) | Stable nu |
| Qwik 2 | RC | Interessant arkitektur, ikke værd at skifte til | 2027 |
| Node 27 | Alpha (29/10-26) | Ny årlig model: april-release, LTS i oktober | April 2027 / LTS okt. 2027 |

## 4. Det store spørgsmål: blive på Next.js eller skifte til Astro?

**Anbefaling: bliv på Next.js nu og lav punkt 1-5. Byg samtidig en Astro 7-prototype af 3 beregnersider, og skift kun, hvis den på mobil p75 viser en tydelig INP/LCP-gevinst over den optimerede Next-version.**

Tallene bag:

| | Next i dag | Next efter top 5 (estimat) | Astro 7 med React-øer (estimat) | Astro 7 med Preact-øer (estimat) |
|---|---|---|---|---|
| JS gzip pr. beregnerside | 295 KB (målt) | cirka 200-230 KB | cirka 65-80 KB | cirka 20-30 KB |
| Rendering | dynamisk pr. request (målt) | statisk | statisk | statisk |
| CDN-cachebar HTML | nej (`no-store`, målt) | ja | ja | ja |
| Hydrering | hele siden | hele siden (RSC-payload i HTML) | kun beregneren | kun beregneren |
| Kold build | 69 s (målt) | cirka 28 s | ukendt; Astro angiver 15-61 % hurtigere builds i v7 | – |
| Hosting | Node-container | Node-container (eller ren statisk + lille API-container) | statisk filer + 5 endpoints | – |
| Genbrug af kode | – | 100 % | beregner-komponenter og deres tests genbruges; sider, layout, metadata, proxy, `/api/v1` og cirka 1/3 af testene skal skrives om | Som React-øer + compat-risiko |

Hvorfor ikke skifte med det samme, selv når vi ser bort fra tiden:

- **Det meste af den målbare gevinst ligger i at blive statisk, og det kan Next.** TTFB og cachebarhed er de store LCP-faktorer på mobil, og dem fanger punkt 1 fuldt ud.
- **JS-forskellen er reel (cirka 3x), men den vigtigste brugeroplevelse er INP i beregneren**, og den er den samme React-komponent i begge frameworks. Forskellen ligger i hydrering af header, footer og indhold, som Astro slipper for. Det giver lavere TBT og hurtigere tid til interaktiv på billige telefoner, men vi har ingen feltdata, der viser, at sitet i dag har et INP-problem.
- **Når AdSense kommer, bliver annoncescriptet den største JS-post** (typisk 150-300 KB gzip). Så krymper Astros relative fordel fra 3x til cirka 1,5x på de sider, der har annoncer.
- **Astro har sine egne bindinger:** `astro check` kan ikke bruge TS 7 før 7.1-API'et (Volar), multi-domæne med 3 locales skal laves som 3 builds eller i18n-routing, og `/api/v1` plus 5 route handlers skal flyttes til endpoints.

Hvornår skal vi skifte: hvis Astro-prototypen på 3 beregnersider (målt med Lighthouse mobil og gerne RUM via Plausible/Umami-events eller `web-vitals`) giver mindst cirka 100 ms bedre INP eller 300 ms bedre LCP på p75 mobil end den optimerede Next-version. Så er det værd at flytte, og domæne-som-param fra punkt 1 gør flytningen lettere, fordi datamodellen allerede passer til statisk generering.

## Kilder

- [Next.js 16.4](https://nextjs.org/blog/next-16-4), [Migrating to Cache Components](https://nextjs.org/docs/app/guides/migrating-to-cache-components), [reactCompiler](https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler), [PR #101977 Rust React Compiler på canary](https://github.com/vercel/next.js/pull/101977), [Next.js support policy](https://nextjs.org/support-policy)
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)
- [Vitest 5.0](https://vitest.dev/blog/vitest-5.html), [Vitest 5.1](https://vitest.dev/blog/vitest-5-1), [Improving Performance](https://vitest.dev/guide/improving-performance)
- [Sentry Next.js build options](https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/build/), [sentry-javascript #4712 (ingen lazy loader til Next)](https://github.com/getsentry/sentry-javascript/issues/4712)
- [Oxlint type-aware stable](https://oxc.rs/blog/2026-07-22-type-aware-linting-stable), [Oxlint JS plugins alpha](https://oxc.rs/blog/2026-03-11-oxlint-js-plugins-alpha.html)
- [Astro 7.0](https://astro.build/blog/astro-7/), [Astro 7.4](https://astro.build/blog/astro-740/), [Astro joins Cloudflare](https://blog.cloudflare.com/astro-joins-cloudflare/)
- [Rspack Integration (Next docs)](https://nextjs.org/docs/community/rspack), [Rspack 2.0](https://www.rspack.dev/blog/announcing-2-0)
- [Bun 1.4](https://bun.com/blog/bun-v1.4), [Node.js 26.13.0 LTS](https://nodejs.org/en/blog/release/v26.13.0)
- [pnpm supply chain security](https://pnpm.io/supply-chain-security), [pnpm 12.23.0](https://pnpm.io/blog/releases/12.23.0)
- [TanStack Start 1.0](https://tanstack.com/blog/tanstack-start-1-0), [Partytown releases](https://github.com/QwikDev/partytown/releases)
- Versioner tjekket med `npm view <pkg> dist-tags` 28/11-26: next 16.4.6 (canary 16.5.0-canary.71), astro 7.4.13, typescript 7.0.2 (beta 7.1.0-beta), vitest 5.1.2, happy-dom 21.0.4, oxlint 1.95.0, @sentry/nextjs 11.20.0, pnpm 12.23.0, bun 1.4.5, vite 8.4.0, rolldown 1.3.4, @rsbuild/core 2.3.5, @tanstack/react-start 1.170.0, react-router 8.5.3, @sveltejs/kit 3.4.1, @solidjs/start 2.2.3, @qwik.dev/core 2.0.0-rc.5, preact 11.2.0, babel-plugin-react-compiler 1.0.0, deno 2.9.6.
