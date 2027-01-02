# Rates at the turn of the year: checklist

How to add next year's rates (e.g. `2028.ts`) and keep the Danish site right
across 1 December and 1 January. Written 28/11-2026 while adding 2027.

**`src/lib/aarlige-priser.test.ts` turns red by itself** when a yearly price list is
not checked for the new year (1 January), or when the net price index on `/husleje`
is more than five months old (the index for November 2026 expires on 1 May 2027).
Update the numbers; do not move the limit.

## How the year is chosen

- `src/lib/satser/<år>.ts` holds one `DanskeSatser` object per year.
- `satsAarFor(ydelse, dato)` gives the year **in force**: tax, SU, dagpenge,
  folkepension, boligstøtte and family benefits switch on 1 January;
  barsels- and sygedagpenge on the first Monday in January (4/1-2027,
  3/1-2028); the holiday year (`ferieaarFor`) on 1 September.
- `visningsAarFor(dato)` gives the year **shown** (`AKTIVT_AAR`): next year from
  1 December, if its file exists. Titles, FAQ, schema and the default in the
  year selector follow it.
- The front page, the category pages and `/api/v1` have no year selector, so they
  follow the year **in force** (`AKTIVT_SATS_AAR`, `AKTIVT_BARSEL_AAR`), not the
  year shown. They too only change with a rebuild.
- The barselsplanlægger ignores the build date: it picks the benefit rate per
  week and the tax rates per month from the dates in the plan.
- `src/app/[domain]/aarsskifte.test.tsx` renders every Danish page as built on
  31 December, 1 January and 4 January and compares the results with amounts
  written out by hand. It also fails when a page shows an amount that only exists
  in the old rate file without naming that year.
- The date is `SATS_DATO`, set to the build date in `next.config.ts`. Static
  pages change year only when the site is rebuilt. **Deploy on or just after
  1 December and 1 January** (and after the first Monday in January for barsel),
  **and again on or after 16 January**, when the titles and first paragraphs on
  `/su`, `/barselsdagpenge` and `/rentefradrag` drop the old year
  (`src/lib/aarstal-overgang.ts`).
- **A deploy is not always a rebuild.** Docker reuses the cached build, with its
  old build date, when nothing in the build input changed: a redeploy of the same
  commit, or a commit that only touches files in `.dockerignore` (docs, tests,
  scripts). To force a rebuild, set the build argument `CACHE_BUST` to a new value
  (e.g. today's date) or build without cache. The value can stay set. Do not use
  `SATS_DATO` for this: left in place, it freezes the date for every later deploy.
- `/api/health` reports `satser.foraeldet: true` when the running build is
  older than 1 December, 1 January or 16 January (`satser.byggedato`,
  `vistAar`, `aktivtAar` show what it was built with). **It does not cover the
  first Monday in January**: a build from 1-3 January 2027 keeps showing
  "gælder fra 4. januar 2027" while health says `false`, so schedule or
  remember that rebuild. Point a Kuma keyword monitor at
  `"foraeldet":false`, or add a Dokploy schedule for 1 December, 1 January, the
  first Monday in January and 16 January. It must force a rebuild (see above); a
  plain redeploy keeps the old date. The status stays
  "ok", so deploy verification is unaffected.
- Barsels- and sygedagpengeberegneren show "Satserne for 2027 gælder fra
  4. januar 2027" (`SatsGaelderFra`, `satsStarterSenere`) while the selected
  year's rates are not yet in force.
- Titles, meta descriptions, FAQ and schema append `foreloebigMarkering(aar,
  sti)` (" (foreløbig sats)") after a provisional amount;
  `src/lib/satser/foreloebig-tekst.test.ts` fails when one is missing. Every
  component or page that reads a provisional field renders `ForeloebigSats`
  itself (`satser.test.ts`, "hver fil, der viser en foreløbig sats").

## Sources and when they come out

| What | Source | Usually published |
|---|---|---|
| Personfradrag, mellem-/top-/toptopskat, beskæftigelses- og jobfradrag, aktie, ASK, arv, gave, ratepension, aldersopsparing, BoligJob, velgørenhed | svmn.dk, "Beløbsgrænser … PSL § 20 - <år>-<år+1>", plus the Ligningsloven and Personskatteloven rate sheets | mid November |
| Kørselsfradrag 25-120 km / over 120 km / yderkommuner, kørselsgodtgørelse | Skatterådets bekendtgørelse om befordring (retsinformation.dk, BEK nr. 1008 af 17/11-2026 for 2027) | mid November |
| Ekstra kørselsfradrag (maks., aftrapning) | skat.dk, "Beregn dit kørselsfradrag", and svmn.dk Ligningsloven § 9 C | November |
| Kommuneskat og kirkeskat, landsgennemsnit | svmn.dk, "Kommuneskatteændringer i <år>" and "gennemsnitsprocenten i <år>" | late October |
| Dagpenge, beskæftigelsestillæg, indkomstkrav, G-dage, efterlønspræmie | BM, "Vejledning om satser … arbejdsløshedsforsikringens område <år>" (VEJ 10295 af 16/11-2026) | mid November |
| Folkepension, førtidspension (tabel 5-6), tidlig pension (tabel 20-21, undtagen månedsbeløbet for 2027), boligsikring/boligydelse, børnetilskud, normalbidrag | BM, "Vejledning om regulering pr. 1. januar <år> af satser" (VEJ 10334 af 25/11-2026) | late November |
| Ældrecheck (beløb, formuegrænse), personlig tillægsprocent, helbredstillæg (`pensionstillaeg`; used by /folkepension and /aeldrecheck) | borger.dk, "Ældrecheck", "Din personlige tillægsprocent" and "Helbredstillæg"; the wealth limits are also in VEJ 10334, tabel 12 | late November |
| Børne- og ungeydelse | svmn.dk, Børne- og ungeydelsesloven rate sheet | August-November |
| SU, fribeløb, SU-lån | su.dk/satser | early November |
| Tidlig pension, månedsbeløb | borger.dk, "Om tidlig pension". L 98 (vedtaget 18/12-2026) raised the 2027 amount from 15.986 (VEJ 10334) to 19.148 kr. and gave the 1963-1965 cohorts up to four years | December |
| Fleksløntilskud: maksimum og lønindtægtsgrænse | STAR, "Vejledning om satser m.v. <år>" (VEJ 10379 af 11/12-2026 for 2027), tabel 9 | first half of December |
| Fratrædelsesgodtgørelse, skattefri del (LL § 7 U) | Den juridiske vejledning C.A.3.5.1; 8.000 kr., reguleres ikke | (fast) |
| Barsels- og sygedagpenge, max uge- og timesats | BM, "Vejledning om satser m.v. <år>" (VEJ 10379 af 11/12-2026), and borger.dk (hourly rate, profit needed for the full rate) | first half of December |
| SU-lånerente efter studiet | su.dk, "Renter på dit SU-lån" (diskonto + tillæg fra finansloven) | January |
| Børnebidrag, vejledende indkomstniveauer | retsinformation.dk, "Indkomstoversigt for fastsættelse af børne- og ægtefællebidrag i <år>" (SKR 10378 af 7/12-2026) | early December |
| Bropriser: Storebælt (`brokost.ts`) | storebaelt.dk/priser and /erhverv/priser show both years in December | December |
| Bropriser: Øresundsbron (`oresundsbroen.ts`) | oresundsbron.com/da/priser | December |
| Brevporto (`porto.ts`) | dao.as, "Prisjustering" | late December |
| Nettoprisindeks og forbrugerprisindeks (`nettoprisindeks.ts`, `nutidskroner.ts`) | StatBank PRIS04 and PRIS01 | the 10th of each month; read again in January, when rents are regulated |
| Elafgift | skat.dk, afgiftsnyhed (0,8 øre/kWh til og med 2027; fra 2028 normal sats) | with the finance act |

Political agreements (fx skattereformen 12/11-2026) do not count until the bill
is passed. Use current law and mark the field `art: "afventer-lov"`.

## Steps for `2028.ts`

1. Copy `src/lib/satser/2027.ts` to `2028.ts`, rename the export to
   `SATSER_2028_DATA`, set `aar: 2028`, and register it in `AARGANGE` in
   `src/lib/satser/index.ts`.
2. Read every source above and fill in the 2028 values. Put the URL in `source`
   and today's date in `verifiedAt` for each group. Where the two audit reports
   disagree, the source decides.
3. Replace `kommuneAendringer.aendringer` with the list for 2028 (changes
   against 2027 only).
4. For each value that is not published yet: keep the 2027 value and add it to
   `foreloebige` with `art: "ikke-offentliggjort"` and the expected date. Make
   sure every calculator that shows it has the field in a `<ForeloebigSats>`;
   `satser.test.ts` fails otherwise.
5. Remove 2027 entries from `foreloebige` in `2027.ts` once the final value is
   known, and correct the value.
6. Extend `src/lib/satser/satser.test.ts`: the field comparison and the
   "regulerede beløb" list run per year pair, and add an official example per
   benefit for 2028.
7. Copy `src/lib/satser/visning-2027.test.ts` to a 2028 version (mock
   `AKTIVT_AAR` to 2028 and list the 2027-only amounts).
   Do the same for `src/app/[domain]/aarsskifte.test.tsx` (new dates and amounts).
8. `valgbareAar()` then offers 2027 / 2028 automatically. Remove `2026.ts` only
   when no page or blog post still reads it.
9. Blog posts with year slugs (`-2026-`) keep their URL. They show
   `<SatsAarNote />` ("Satserne gælder for 2026"). Write a new post for the new
   year instead of renaming a slug. The 2027 posts show the pattern: copy
   `src/lib/blog-2027.ts` and `blog-2027-meta.ts` for the new year (new
   slugs, `BLOG_AAR`), register the posts in `blog-artikler.ts` and
   `blog-kobling.ts`, and set `forgaenger` so the old post shows
   `<NyereUdgave />`. `blog-2027.test.ts` fails on any hand-written number.
10. Run the gates (`pnpm run lint`, `pnpm run typecheck`, `pnpm test`,
    `pnpm run build`) and deploy on or after 1 December.
11. In November, set `sats_dato` in the `test` job (`.github/workflows/ci.yml`)
    to today's run plus both coming switch dates: 1 December and the first Monday
    in January (`["", "2027-12-01", "2028-01-03"]` for 2028). Remove a date once
    it has passed, because it then only repeats the run for today.

12. Between 27 and 31 December, read the new price lists for Storebælt, Øresundsbron,
    dao and grundskyld. They live outside the rate files, and
    `src/lib/aarlige-priser.test.ts` fails from 1 January until their `aar` is raised.

## After deploy

- Check `/befordringsfradrag`, `/loen-efter-skat` and `/su` show the new year
  in the title and the year selector.
- The rebuilds on 1 January, the first Monday in January, 16 January,
  1 September and 1 December run by themselves (`scripts/minb-aarsskifte.py`,
  see README, "Nyt byg ved satsskifte").
- After each one, check that `satser.byggedato` in `/api/health` is the day of the
  rebuild. A green deploy does not prove it, and `foraeldet` misses the first
  Monday in January.

The Danish aldersopsparing calculator models ordinary excess contributions under [PBL § 25 A(5)](https://info.skat.dk/data.aspx?oid=2090385). It applies the age-based limit for each income year and holds the last published rates constant thereafter. Excess charges are paid separately through the annual tax assessment. The full contribution earns returns. It assumes eligibility for the age-based limit. The result links to the exception for earlier pension payments.

The selected income year determines both the contribution cap and how many years remain until state pension age. The 1966 cohort reaches the seven-year threshold in 2027. See [borger.dk](https://www.borger.dk/pension-og-efterloen/folkepension-oversigt/foer-du-gaar-paa-folkepension) and [PBL § 1 a](https://info.skat.dk/data.aspx?oid=2048232) for the payout table.
