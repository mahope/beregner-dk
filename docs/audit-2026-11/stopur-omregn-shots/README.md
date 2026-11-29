# Screenshots: time tools and unit pair pages (29/11-2026)

Production build (`next build` + `next start`) on agent-worker, Chrome via
Playwright, `da-DK`, Europe/Copenhagen. Three views per page: 390×844 light,
390×844 dark (`prefers-color-scheme: dark`) and 1440×900 light.

Pages: `/stopur` (after Start, two laps and Stop), `/timer`, `/pomodoro`,
`/nedtaelling` (live countdown, New Year preselected), `/enheder` (hub),
`/omregn/tommer-til-cm`, `/omregn/fahrenheit-til-celsius`, `/omregn/kw-til-hk`.

`after-metrics.json` holds the measurements. For all 24 views:

- no horizontal overflow (`scrollWidth` equals the viewport width);
- zero console errors, so no hydration warnings (#418/#425);
- the first control sits above the fold at 390×844 (374-582 px from the top).

Routing checked against the same server: `/stopur` and `/omregn/tommer-til-cm`
answer 404 with `Host: beraknare.se`, `/nedrakning` still answers 200 there,
`/omregn/findes-ikke` is 404, and the Danish sitemap lists all 18 pair pages.

There are no "before" shots: `/stopur`, `/timer`, `/pomodoro` and `/omregn/*`
are new. `/nedtaelling` and `/enheder` are live today at minberegner.dk in
the pre-redesign layout.
