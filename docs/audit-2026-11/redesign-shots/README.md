# Redesign screenshots and measurements (28/11-2026)

`before-*`: master at 9e6f021 (before the redesign). `after-*`: branch
`feat/redesign-designsystem`. Pages: forside, dato, afstand
(`/afstand-mellem-adresser`), bmi, barselsdagpenge, su, tidsberegner.
Viewports: `390-lys` and `390-moerk` (390×844), `360` (360×800), `1440`
(1440×900), plus one `390-fullpage` per page (scaled to fit WebP limits). All
WebP, at most 300 KB each. Raw numbers: `before-metrics.json`,
`after-metrics.json`.

Measured with Playwright/Chromium against `next start` on agent-worker, cookie
choice pre-set, analytics blocked.

## Page height and first field at 390×844

| Page | Height before | Height after | First field before | First field after |
|---|---|---|---|---|
| / | 31.204 px | 6.610 px | search 387 px | search 311 px |
| /dato | 19.040 px | 6.087 px | 822 px | 487 px |
| /afstand-mellem-adresser | 6.248 px | 6.746 px | 426 px | 373 px |
| /bmi | 10.072 px | 6.764 px | 621 px | 307 px |
| /barselsdagpenge | 16.354 px | 6.825 px | 636 px | 374 px |
| /su | 15.958 px | 8.901 px | 1.047 px* | 734 px* |
| /tidsberegner | 24.487 px | 11.530 px | 458 px | 348 px |

\* /su starts with choice cards (education, housing). The measurement counts
the first `<input>`/`<select>`, which comes after them. After review the cards
sit two by two, so the first income field is on the first screen (917 px
before that fix). After-shots and heights are retaken after the review fixes.

No page scrolls sideways at 390 or 360, at 100 % and at 150 % text size, with
every `<details>` open. There is no page-level clip hiding it: long words
wrap per component (checked with a Playwright script that lists any element or text run right
of the viewport that no scroll container holds).

## JavaScript (first load, gzip, `/_next` scripts)

Compared with current master (1eb1bdc, after the framework upgrade), built and
measured the same way:

| Page | master 1eb1bdc | redesign | after review fixes |
|---|---|---|---|
| / | 240,3 KB | 237,1 KB | 237,6 KB |
| /dato | 253,3 KB | 250,0 KB | 250,9 KB |
| /afstand-mellem-adresser | 246,3 KB | 241,8 KB | 242,5 KB |
| /bmi | 256,5 KB | 254,5 KB | 254,8 KB |
| /barselsdagpenge | 261,4 KB | 259,3 KB | 259,9 KB |
| /su | 257,9 KB | 256,4 KB | 257,9 KB |
| /tidsberegner | 253,4 KB | 251,8 KB | 253,2 KB |

After the review fixes (frozen Swedish calculators, sticky-bar targeting,
Share/Kopiér on more results) every page is still at or under master (/su:
257.859 against 257.927 bytes). The
frozen Swedish calculators are lazy chunks behind `src/components/legacy/lazy.tsx`:
a `dynamic()` call in the server page shipped them to Danish pages too
(7-14 KB each), so it lives in a client module instead.

The savings pay for the new shell, header search and inputs: `i18n.ts` no
longer imports home-data (the homepage copy and calculator list shipped to
every page), the 404 search gets its list from the server, and the shell's
popular-calculators rail is a server component.

## Lighthouse (mobile, 2 runs each)

| Page | LCP master | LCP redesign | CLS master | CLS redesign |
|---|---|---|---|---|
| /bmi | 1,21-1,28 s | 0,93 s | 0 | 0 |
| /dato | 1,21-1,24 s | 1,09-1,14 s | 0 | 0 |
| /barselsdagpenge | 1,21-1,26 s | 1,09-1,21 s | 0 | 0 |

TBT varied from 97 to 702 ms on both builds: agent-worker had a load average
of 40-60 during the runs, so TBT is not comparable here.
