# Analytics (Umami, Danish site)

Since 29/11-2026 the Danish site (minberegner.dk, `<html lang="da">`) is
measured with **Umami only**, self-hosted at `https://stats.mahoje.dk`
(Umami 3.5.0). Plausible is gone from every site. The Swedish site
(beraknare.se) loads the same Umami script with its own website id, without
the taxonomy: its payloads pass the small inline hook in
`src/lib/umami-scrub.ts` instead (path plus `utm_*` and `ref` only, referrer
without query, a pageview that repeats the previous URL is dropped), and its
events keep the names and props they always had. The hidden Norwegian domain
(beregner.no) has no Umami website id yet, so it is not measured until one is
added to `domain-config.ts`. `AnalyticsScripts.test.tsx` locks the markup.

Principles:

- **No cookies, no storage, no ids.** Neither the Umami script nor our code
  writes cookies, localStorage or sessionStorage. No `identify`, no
  `data-distinct-id`, no fingerprinting. Umami counts visits with its own
  server-side hash of IP and user agent plus a rotating salt; the IP is not
  stored.
- **No raw numbers, no free text.** Every event passes the taxonomy in
  `src/lib/analytics-taxonomy.ts`. Unknown events and properties are dropped.
  Numbers only pass as small counts we produce ourselves (0..20, then `"20+"`)
  or as interval strings from the bucket helpers (`"400000-499999"`,
  `"30-39"`, `"2000000+"`). Identifiers that look like numbers are dropped.
  Paths lose query and hash, and digit runs of five or more become `_`.
- **Never in the way of input.** Events are cleaned and sent from
  `requestIdleCallback`. The Umami script loads `afterInteractive`. The
  tracker, the taxonomy and the page state live in one lazy chunk
  (`analytics-tracker.ts` with `analytics-deep.ts`), fetched from an idle
  callback after hydration. `analytics.ts` (the existing API) and
  `analytics-da.ts` (the Danish-only calls: `trackDa`, `noteResult`,
  `setCalculationContext`, `trackSearch`) only forward to it: calculators
  call them on their first render, so the calls wait in a queue until the
  idle callback has loaded the chunk. The before-send hook waits for it too
  (Umami's first page view, sent once its `afterInteractive` script runs). Measured on 29/11-2026 (sum of the
  page's script files, each gzipped): `/` 215.588 → 216.295 bytes (+707),
  `/loen-efter-skat` 236.478 → 237.389 (+911), `/barselsdagpenge` 239.551 →
  240.275 (+724). Turbopack regroups chunks between builds, so this sum moves
  a few hundred bytes from build to build.
  The lazy chunk itself is about 3,7 KB gzip. It is not part of the initial
  load, but it is new JS over the task's 2 KB budget; whether the budget also
  covers the idle chunk is an open decision.
- **Bursts, not keystrokes.** Only `input` events count (not `change`, which
  also fires on blur). A burst ends after 1 s without input.
- **Central, not per page.** One set of delegated capture listeners
  (`src/lib/analytics-tracker.ts`, started from `src/instrumentation-client.ts`)
  covers every page. Shared components add the few events the DOM cannot
  see (copy, reset, theme, mobile menu, search).

## Script setup

`src/components/AnalyticsScripts.tsx`, Danish site:

| Attribute | Value | Why |
|---|---|---|
| `data-website-id` | from `domain-config.ts` | |
| `data-domains` | `minberegner.dk,www.minberegner.dk` | Only production counts; previews and localhost do not. |
| `data-exclude-search`, `data-exclude-hash` | `true` | Query strings and hashes (shared calculation state) never leave the browser. |
| `data-before-send` | `umamiBeforeSend` | `src/lib/umami-before-send.ts`: strips query/hash from URL and referrer, cleans event data against the taxonomy, drops unknown events, `identify` and error payloads. |
| `data-performance` | `true` | Umami 3.1+ Web Vitals: LCP, INP, CLS, FCP and TTFB per page, sent as a `performance` payload when the page is hidden or after 10 s. |
| `data-tag` | short git SHA from `NEXT_PUBLIC_FEJLSPOR_RELEASE` | Compare releases (e.g. before and after a redesign) with Umami's tag filter. Omitted when the build has no SHA. |

Not used: `data-errors` (errors go to fejlspor), `data-distinct-id`
(an id), `data-salt`/`data-salt-rotation` (needs `ENABLE_CLIENT_SALT` on the
server, see the PR notes).

## Event taxonomy

Every event also carries `side` (the page path). Kinds: *id* = short
identifier from our own code, *path* = path without query, *host* = host name
only, *bucket* = interval string, *count* = 0..20 or `"20+"`.

| Event | Properties | Fires when | Why |
|---|---|---|---|
| `beregning_udført` | `calculator` (id), `felter` (count), `felt_liste` (field names), `tid_s` (bucket: seconds from page start to the last input of that burst), `loen_spand`, `alder_spand` (bucket, only where set) | After the visitor's first burst of input (1 s quiet) on a page whose calculator called `trackCalculation` or shows a `ResultCard` value. Never without a real interaction. | Which calculators are used, how fast people get to a result, which fields they touch. |
| `beregning_opsummering` | `genberegninger` (count) | Leaving the page (route change, tab hidden, page hide) after a calculation. A hidden tab that comes back and recalculates sends another summary with only the new recalculations, so sum `genberegninger` per page. | How much people play with the numbers. |
| `foerste_interaktion` | `felt` (id), `tid_s` (bucket) | First input in a calculator field on the page. | Time to engage; which field people start with. |
| `felt_fejl` | `felt` (id) | A field gets `aria-invalid="true"` or fails native validation; once per field per page. | Validation friction per field. |
| `nulstil` | | `ResetButton`. | |
| `resultat_kopieret` | `calculator` (id, optional) | `CopyResultButton`, once the clipboard write succeeded. Until 29/11-2026 it also counted the share dialog's link copy; on the Danish site that is now only `del_klikket` with `platform: link` (the frozen locale still sends both). | Whether people take the number with them. |
| `del_klikket` | `calculator` (id), `platform`: `open`, `link`, `qr`, `twitter`, `facebook`, `email` | `ShareCalculation`. | Share channel. |
| `naeste_beregning` | `fra`, `til` (path) | Click on a "Næste beregning" link (`data-next-calculation`). | The calculator-to-calculator funnel. |
| `intern_link` | `fra`, `til` (path), `zone` (id) | Any other internal link to another page. `zone` is the labelled nav/section/aside (`populaere-beregnere`, `relaterede-beregnere`, `regn-videre`, `guides-om-emnet` …) or the landmark (`header`, `footer`, `main`). | Which related and popular links work. |
| `ad_clicked` | `calculator` (box title), `destination` (host), `partner` (id), `placering` (id) | `AffiliateBox` link click. Never the link itself (it carries the sub-id). The frozen locale still sends `{ calculator, destination }` with the full link, as before. | Partner, placement and page. |
| `udgaaende_link` | `domaene` (host), `zone` (id) | Click on a link to another site (not sponsored links, not share links). | Where people leave to. |
| `fold_ud` | `afsnit` (details `id` or summary text slug, digits removed) | Opening a `<details>` (content sections, FAQ). Closing is not counted. | Which sections people need. |
| `scroll_depth` | `depth`: 25, 50, 75, 100 | Once per threshold per page, every page. (Pages still calling `initScrollDepthTracking` get a no-op on the Danish site.) | Reading depth. |
| `sticky_resultat` | | Click on the sticky result bar on phones. | Is the bar useful. |
| `tema_skiftet` | `tema`: `light`, `dark`, `system` | `ThemeToggle`. | |
| `mobilmenu_aabnet` | | Opening the mobile menu. | Navigation on phones. |
| `annoncer_skjult` | `kilde`: `menu`, `sidefod`, `annonceplads` | "Skjul annoncer" clicked (`AdPreferenceToggle`, `HideAdsButton`). Danish site with AdSense only. | How many opt out of ads, and from where. |
| `annoncer_vist` | `kilde`: `menu`, `sidefod` | "Vis annoncer igen" clicked. | How many come back. |
| `soegning` | `soeg` (calculator slug, or `ingen_match`), `match` (`ja`/`nej`), `resultater` (count), `laengde` (count, only with `ingen_match`) | 1.2 s after typing stops in `SearchBar` or in the 404 page search (`NotFoundSearch`, only what the visitor typed, not the prefill from the URL). The text itself is only sent as the slug of a calculator it names exactly. | What people search for and fail to find. |
| `soegeresultat_valgt` | `til` (path), `position` (count) | Click on a search result. | |
| `404` | `path` | `NotFoundSearch`. | Broken links. |
| `embed_visning` | `vaert` (host of the embedding page, or `ukendt`) | An `/embed/*` page loaded inside an iframe. | Who embeds us. |
| `print` | | `beforeprint`. | |
| `bbr_opslag` | `calculator`, `result` (`fundet`, `ikke_fundet`, `uden_areal`, `utilgaengelig`) | `HentFraBbr`. | |
| *(page view)* | Umami default, URL without query and hash | Every page and client-side route change. | |
| *(performance)* | LCP, INP, CLS, FCP, TTFB, duration | `data-performance`, per page. | Web Vitals. |

No year selector exists on master (29/11-2026), so there is no
`aar_skiftet` event yet. Add it to `EVENT_SCHEMA` (with an enum of years)
when one is built.

### Adding an event

1. Declare it in `EVENT_SCHEMA` with a kind for every property. Numbers that
   come from a visitor go through `bucketAmount`, `bucketAge` or
   `bucketSeconds` (`src/lib/analytics-buckets.ts`), never as they are.
2. Send it with `trackDa(event, props)` from `src/lib/analytics-da.ts` or from the central
   tracker. `trackEvent` with an undeclared name is dropped on the Danish site.
3. Add it to the table above. `analytics-taxonomy.test.ts` fails if any
   property lets a raw number through.

### Bucketed calculator context

`setCalculationContext()` (`analytics-da.ts`) adds bucketed values to `beregning_udført`. In use:

- `/loen-efter-skat` (`LoenBeregner`): `loen_spand`, yearly gross salary in
  100.000 kr. intervals (2.000.000+ on top).
- `/bmi` (`BMIBeregner`): `alder_spand`, age in 10-year intervals (90+ on top).

## Reports to set up in Umami

No Umami API token was available when this was built, so these are created
by hand in the Umami UI (website minberegner.dk). Event names are exact.

Funnels (window 30 minutes):

1. **Forside til næste beregning:** URL `/` → event `foerste_interaktion` →
   event `beregning_udført` → event `naeste_beregning`.
2. **Beregner til deling:** event `foerste_interaktion` → event
   `beregning_udført` → event `del_klikket` (a second funnel with
   `resultat_kopieret` as the last step).
3. **Søgning til beregning:** event `soegning` → event `soegeresultat_valgt`
   → event `beregning_udført`.
4. **Løn til partner:** URL `/loen-efter-skat` → event `beregning_udført` →
   event `ad_clicked`.

Goals: `beregning_udført`, `naeste_beregning`, `ad_clicked`, `del_klikket`,
`resultat_kopieret`.

Breakdowns (Event data / Insights):

- `beregning_udført` by `side`, then by `tid_s`; `/loen-efter-skat` by
  `loen_spand`; `/bmi` by `alder_spand`.
- `beregning_opsummering` by `side` and `genberegninger`.
- `soegning` filtered on `soeg = ingen_match`, by `laengde`, and all searches
  by `soeg` (what people look for).
- `felt_fejl` by `side` and `felt`.
- `fold_ud` by `side` and `afsnit`.
- `intern_link` by `zone`, then `til`; `naeste_beregning` by `fra` and `til`.
- `ad_clicked` by `partner` and `placering`.
- `udgaaende_link` by `domaene`.
- `embed_visning` by `vaert`.

Also: a Journey report starting at `/`, the Performance view (Web Vitals per
page) and the tag filter to compare releases.
