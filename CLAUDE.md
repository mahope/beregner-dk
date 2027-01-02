# CLAUDE.md

This file is a contract for Claude Code working in this repository. Follow it exactly.

## Project Overview

beregner-dk is a Danish calculator website (MinBeregner.dk) — a large collection of free financial, tax, loan, health and date calculators rendered as Next.js App Router pages, plus a public read-only JSON API under `/api/v1`.

- Production URL: `minberegner.dk` (also serves the Swedish domain `beraknare.se`).
- Stack: Node.js 26 LTS, Next.js 16.5 (App Router, `output: "standalone"`), React 19.3, TypeScript 7.1, Tailwind CSS 4.3, pnpm 12.

## Commands

Install the pnpm version pinned in `package.json`, then run `pnpm install --frozen-lockfile`.
pnpm uses the locked Node 26 runtime for project scripts.

- `pnpm run dev` — start the dev server
- `pnpm run build` — production build (`next build`)
- `pnpm run start` — run the built app (`next start`)
- `pnpm run lint` — lint source files with Biome
- `pnpm run typecheck` — type-check the app and tests
- `pnpm run test` — run the test suite once (`vitest run`)
- `pnpm run test:watch` — vitest in watch mode

## Architecture

- `src/app/[domain]/` — App Router pages, rendered statically per domain. `src/proxy.ts` rewrites `host + path` to `/[domain]/path` (`minberegner.dk/bmi` → `/minberegner.dk/bmi`). Holds the root `layout.tsx`, one folder per calculator (e.g. `brutto-netto`, `boliglaan`, `bmi`, `valuta`), plus `blog/`, `kategori/`, `embed/`. New pages go here; a page directly in `src/app/` has no root layout. Pages read the domain with `getLocale()` / `getCurrentDomainConfig()` (root param, never `headers()`), so they stay prerendered. Paths in tests and vitest globs need `[domain]` (escaped as `\\[domain\\]` in globs). See README, "Rendering og caching", for revalidate values and Cache-Control.
- `src/app/` root — route handlers outside the segment that read the host from headers (`src/lib/request-domain.ts`): `sitemap.ts`, `robots.ts`, `manifest.ts`, `opengraph-image.tsx`, plus `globals.css` and `global-error.tsx`.
- `src/app/api/v1/` — public JSON API endpoints (`moms`, `bmi`, `loen`) with an index `route.ts` documenting them.
- `src/app/api/health/` — health route used for deploy verification.
- `src/components/` — one `*Beregner.tsx` component per calculator, plus shared UI (`Header`, `Footer`, `Sidebar`, `SearchBar`), `ads/`, and `ui/`.
- `src/lib/` — pure logic and data: calculations, formatting, i18n (`i18n.ts`, `get-locale.ts`), `domain-config.ts`, `categories.ts`, `calculator-list.ts`, `kommuner.ts`. Co-located `*.test.ts` files hold the unit tests.
- `src/proxy.ts` — request proxy (Next 16's rename of middleware): redirects, locale slugs, and the `[domain]` segment rewrite. API routes, root metadata routes and `public/` files are not prefixed (`src/lib/domain-segment.ts`).
- `locales/` — translation files. `public/` — static assets.
- Multi-domain/locale aware (Danish primary; `beregner.no`, `beraknare.se` referenced).

## Deploy

The app is deployed via Dokploy (`Dockerfile` with `next build` → standalone) to production host `minberegner.dk`. The default branch is `master`. Dokploy has autoDeploy **off**: merging does not deploy by itself. An external batch job releases `master` at 07:30, 12:30, 17:30 and 21:30 Danish time, and only when CI on `master` is green. Flow:

1. Stage only the specific files you changed (never `git add .`).
2. Commit with an English imperative message and open a PR.
3. Merge when CI is green. The next batch releases it, so one merge means at most one release per batch window.
4. After the batch, verify on production: `node scripts/smoke.mjs` must exit with 0 (1 is a wrong answer, 2 is not measured). It checks salaries, VAT, BMI, pages and their scripts.
5. Cached HTML can point at the previous build's JavaScript chunks, which are gone after a release. Load a few pages and purge the Cloudflare cache for the domains if they are broken or stale.

A release is not done until it is verified on production. To roll back, revert the merge commit and wait for green CI and the next batch.

## Observability

`src/lib/fejlspor/` is a standalone JavaScript error client. Next.js wires browser
listeners through `src/instrumentation-client.ts`, React boundaries through
`src/app/[domain]/error.tsx`, and server exceptions through `onRequestError`.
The browser resets its error budget on route transitions independently of
event metadata. The self-hosted Next.js server starts ingestion without
awaiting it in the request error hook. Keep event data limited to technical
fields. Use an isolated test project or local collector for production-build
smoke tests. See README for the DSN and release build arguments.

## Ads

AdSense code lives only in `src/components/ads/AdBanner.tsx` (guarded by
`src/lib/ads-source.test.ts`). Google's own CMP handles consent; do not add our
own ad-consent gate or a Danish cookie banner. `CalculatorShell` places
one `AdSlot` itself, so pages pass no ad prop; opt a page out in
`AD_FREE_PATHS` (`src/lib/ads.ts`). Ads are Danish-only, never on `/embed/*`,
and never between inputs and result. Slots keep a fixed height (CLS 0), and the
script loads on idle or first interaction, never in `<head>`. Build arg
`NEXT_PUBLIC_ADSENSE_ENABLED=0` removes everything. See `docs/annoncer.md`.

## Test

Vitest uses isolated VM threads. Tests run in Node by default, and
component TSX tests run in jsdom. List other tests that need the DOM in
`browserTests` in `vitest.config.ts`. Component tests that inspect server HTML or
source are listed in `serverComponentTests`. Tests that change the process time zone
run in forks.

CI requires `pnpm run typecheck` to check the app, generated Next.js route
types, and tests with TypeScript 7. The Docker builder runs
`pnpm run typecheck:app` before building, including for direct deploys from master.

- Run `pnpm run test` before pushing. It must pass.
- Run the **whole** suite, never a single test file, as proof that a fix works. A
  lone file can be green while the suite is red (port tests have shipped green
  next to a TDZ failure elsewhere). A single file is fine for a fast feedback
  loop while writing, not as the final check.
- Add or update tests when changing logic in `src/lib/`.

## Language

- Code, identifiers, comments, and commit messages: English, imperative mood for commits.
- User-facing copy: Danish (the product is a Danish site; watch encoding of æ/ø/å — UTF-8).

## Do Not

- Do not `git push --force` on `master` (the default branch).
- Do not use `git add .` or `git commit -a` — stage only files you intentionally changed.
- Do not add new dependencies without asking first.
- Do not hardcode colors — this is a Tailwind v4 project; use theme tokens/utility classes.
- Do not commit secrets (API keys, tokens, env values) to any file.
- Do not change calculator math in `src/lib/` without updating the corresponding `*.test.ts`.
- Do not break the public `/api/v1` response shapes — they are a documented external contract (see `src/app/api/v1/route.ts`).
- Do not push to `master` directly for non-trivial work; open a PR.

## Danger Zones

These have real, hard-to-reverse effects. Require an explicit "yes" before doing any of them:

- Force-pushing or rewriting history on `master`.
- DNS / Dokploy domain changes (the project is multi-domain: `minberegner.dk`, `beregner.no`, `beraknare.se`).
- Changing or rotating any secret/credential.
- Sending real emails to non-test addresses (e.g. via the newsletter signup flow).
- Changing the public `/api/v1` contract, which third parties may consume.

GDPR note: the site serves Danish/EU end users and includes cookie consent, analytics, and a newsletter signup. Treat any personal data (email addresses, analytics identifiers) as in scope for GDPR — do not log, export, or transmit it to new destinations without explicit approval.
