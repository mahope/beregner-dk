# Danske CTR-ændringer, november 2026

20 prioriterede danske beregnere har fået ny title og description. De 11 udpegede sider er suppleret med ni sider fra SEO-auditten og panelernes prioriteringer. Auditgrundlaget har ingen fuld rangliste over de 20 mest viste URL'er, så de ni er et redaktionelt valg. Baseline i auditten er 6.163 klik på 1.205.533 visninger i det rapporterede 28-dagesvindue, svarende til 0,5 % CTR og position 7,7 i gennemsnit. [SEO-audit, afsnit 1 og 2](seo.md#2-opgave-2-først-ctr-quick-wins)

De 20 nye titler er 38–52 tegn, og beskrivelserne er 101–150 tegn. Afstandssiden lover rute og kilometer, som værktøjet viser. Boligstøttesiden lover vejledende beløbs- og formuegrænser. Nedtællingssiderne viser dage og uger, så “arbejdsdage” bruges i datoberegnerens metadata.

## Beregnere til måling

| Side | Gammel title | Ny title |
|---|---|---|
| `/dato` | Beregn dage mellem to datoer: 15. mar–25. sep = 194 dage | Dage mellem to datoer: beregn uger og arbejdsdage |
| `/tidsberegner` | Tidsberegner: 08:30 til 16:45 = 8 t 15 min. Mellem datoer | Tidsberegner: timer og minutter mellem to klokkeslæt |
| `/procent` | Procentberegner: 10 % af 1.600 kr. = 160 kr. | Procentberegner: beregn procent, rabat og stigning |
| `/afstand-mellem-adresser` | Afstandsberegner: beregn kørselsafstand mellem to adresser | Afstand mellem to adresser: kørsel i km og rute |
| `/valuta` | Valutaberegner - Omregn valuta online | Valutaomregner: omregn DKK, EUR, USD, SEK og NOK |
| `/barselsdagpenge` | Barselsdagpenge 2026: sats pr. uge + beregner | Barselsdagpenge 2026: beregn din sats pr. uge |
| `/rentefradrag` | Rentefradrag beregner 2026 - Se din skattebesparelse | Rentefradrag 2026: beregn din skattebesparelse |
| `/su` | SU Beregner 2026 - Beregn din SU og fribeløb | SU-beregner 2026: beregn din SU og dit fribeløb |
| `/kvadratmeter` | Kvadratmeterberegner: 5 x 4 m = 20 m² | Kvadratmeterberegner: beregn areal og pris |
| `/bmi` | BMI-beregner for voksne: 75 kg / 1,75² = 24,5 | BMI-beregner for voksne: beregn dit BMI |
| `/boligstoette` | Beregn boligstøtte 2026 uden login: maksima og formue | Beregn boligstøtte 2026: beløbsgrænser uden login |
| `/termin` | Terminsdato Beregner: se din graviditetsuge | Terminsberegner: find terminsdato og graviditetsuge |
| `/studielaan` | Studielån Beregner - Beregn tilbagebetaling af SU-lån | SU-lån: beregn ydelse og tilbagebetaling af SU-gæld |
| `/loen-efter-skat` | Løn efter skat 2026 - Beregn din nettoløn gratis | Lønberegner 2026: beregn løn efter skat |
| `/loen-konverter` | Lønberegner - Omregn timeløn, månedsløn og årsløn | Timeløn til månedsløn og årsløn: omregn din løn |
| `/befordringsfradrag` | Befordringsfradrag 2026 - Beregn dit kørselsfradrag | Kørselsfradrag 2026: beregn dit befordringsfradrag |
| `/moms` | Momsberegner: 1.000 kr. ekskl. moms + 25 % = 1.250 kr. | Momsberegner: læg moms til, eller træk den fra |
| `/boernepenge` | Børnepenge 2026: 2 børn (5 og 9 år) = 7.590 kr./kvartal | Børnepenge 2026: beregn børne- og ungeydelse |
| `/dagpenge` | Dagpengeberegner 2026 - Beregn dine dagpenge | Dagpenge 2026: beregn din dagpengesats |
| `/pension` | Pensionsberegner 2026: folkepension 16.273 kr/md | Pensionsberegner 2026: folkepension og opsparing |

## Øvrige titelrettelser

| Side | Gammel title | Ny title |
|---|---|---|
| `/aldersopsparing` | Aldersopsparing beregner 2026 - Så meget må du indbetale | Aldersopsparing 2026: se din indbetalingsgrænse |
| `/blog` | Blog - Guides og tips | Guider til skat, SU, barsel og økonomi \| MinBeregner.dk |
| `/boligsikring` | Beregn boligsikring 2026 — formel, satser og loft | Boligsikring 2026: beregn dit beløb efter lovens formel |
| `/brutto-netto` | Brutto/Netto Beregner 2026 - Fra netto til brutto | Bruttoløn fra nettoløn: beregn før skat i 2026 |
| `/om` | Om MinBeregner.dk \| MinBeregner.dk | Om MinBeregner.dk |
| `/topskat` | Topskat Beregner 2026 - Betaler du topskat? | Topskat 2026: skatteberegner og beløbsgrænser |

Domænesuffikset er fjernet fra 11 danske H1'er, inklusive pension. Layoutets title-skabelon bruges fortsat, og beregnernes eksisterende absolutte titler har den fulde tegnplads. Satsåret i beregnermetadata kommer fra `src/lib/aktivt-aar.ts`. Det skal skifte sammen med de nye satser. Årstal på de daterede blogartikler angiver fortsat artiklernes emneår.

## Nedtællingssider

De gamle titler er registreret 28. november 2026. Dagetallet og årstallet for næste begivenhed kan derfor afvige fra et ældre søgeresultat. På 1. advent står dato, ugedag og år stadig i beskrivelsen og på siden.

| Side | Gammel title | Ny title |
|---|---|---|
| `/dage-til/juledagen` | Hvor mange dage er der til juledagen? 27 dage | Dage til juledagen? Nedtælling og uger |
| `/dage-til/24-december` | Hvor mange dage er der til juleaften 24. december? 26 dage | Dage til juleaften 24. december? Nedtælling og uger |
| `/dage-til/2-juledag` | Hvor mange dage er der til 2. juledag 26. december? 28 dage | Dage til 2. juledag 26. december? Nedtælling og uger |
| `/dage-til/31-december` | Hvor mange dage er der til nytårsaften? 33 dage | Dage til nytårsaften? Nedtælling og uger |
| `/dage-til/nytaarsdag` | Hvor mange dage er der til nytårsdagen? 34 dage | Dage til nytårsdagen? Nedtælling og uger |
| `/dage-til/1-december` | Hvor mange dage er der til 1. december? 3 dage | Dage til 1. december? Nedtælling og uger |
| `/dage-til/1-november` | Hvor mange dage er der til 1. november? 338 dage | Dage til 1. november? Nedtælling og uger |
| `/dage-til/valentinsdag` | Hvor mange dage er der til valentinsdag? 78 dage | Dage til valentinsdag? Nedtælling og uger |
| `/dage-til/fastelavn` | Hvor mange dage er der til fastelavn? 73 dage | Dage til fastelavn? Nedtælling og uger |
| `/dage-til/palmesondag` | Hvor mange dage er der til palmesøndag? 113 dage | Dage til palmesøndag? Nedtælling og uger |
| `/dage-til/paskedag` | Hvor mange dage er der til påskedag? 120 dage | Dage til påskedag? Nedtælling og uger |
| `/dage-til/skaertorsdag` | Hvor mange dage er der til skærtorsdag? 117 dage | Dage til skærtorsdag? Nedtælling og uger |
| `/dage-til/grundlovsdag` | Hvor mange dage er der til grundlovsdag? 189 dage | Dage til grundlovsdag? Nedtælling og uger |
| `/dage-til/sankthansaftensdag` | Hvor mange dage er der til sankthansaftensdag? 207 dage | Dage til sankthansaftensdag? Nedtælling og uger |
| `/dage-til/sankthansdag` | Hvor mange dage er der til sankthansdag? 208 dage | Dage til sankthansdag? Nedtælling og uger |
| `/dage-til/halloween` | Hvor mange dage er der til Halloween? 337 dage | Dage til Halloween? Nedtælling og uger |
| `/dage-til/langfredag` | Hvor mange dage er der til langfredag? 118 dage | Dage til langfredag? Nedtælling og uger |
| `/dage-til/kristi-himmelfartsdag` | Hvor mange dage er der til kristi himmelfart? 159 dage | Dage til kristi himmelfart? Nedtælling og uger |
| `/dage-til/2-pinsedag` | Hvor mange dage er der til 2. pinsedag? 170 dage | Dage til 2. pinsedag? Nedtælling og uger |
| `/dage-til/valborg` | Hvor mange dage er der til valborg? 153 dage | Dage til valborg? Nedtælling og uger |
| `/dage-til/1-advent` | 1. advent 2026: søndag 29. november (1 dag) | Dage til 1. advent? Nedtælling og uger |
| `/dage-til/mors-dag` | Hvor mange dage er der til mors dag? 162 dage | Dage til mors dag? Nedtælling og uger |
| `/dage-til/fars-dag` | Hvor mange dage er der til fars dag? 189 dage | Dage til fars dag? Nedtælling og uger |
| `/dage-til/black-friday` | Hvor mange dage er der til Black Friday? 363 dage | Dage til Black Friday? Nedtælling og uger |
| `/dage-til/sommerferien` | Hvor mange dage er der til sommerferie? 210 dage | Dage til sommerferie? Nedtælling og uger |
| `/dage-til/efteraarsferien` | Hvor mange dage er der til efterårsferien? 324 dage | Dage til efterårsferien? Nedtælling og uger |
| `/dage-til/skolestart` | Hvor mange dage er der til skolestart? 247 dage | Dage til skolestart? Nedtælling og uger |
| `/dage-til/paaskeferien` | Hvor mange dage er der til påskeferie? 114 dage | Dage til påskeferie? Nedtælling og uger |

## Måling i Search Console

Notér udrulningsdatoen og gem et dansk udtræk med klik, visninger, CTR og gennemsnitlig position pr. URL. Sammenlign dag 1–14 og dag 1–28 efter udrulningen med de tilsvarende 14 og 28 dage før udrulning. Brug samme filtre for land, søgetype og enhed, og vent på, at GSC har data for hele vinduet. Se især på de 20 beregnere hver for sig. For nedtællingssiderne skal sæson og position med i fortolkningen, især omkring december og påske. Mål også de brede datospørgsmål og de opgaveorienterede procentsøgninger særskilt, hvis der er tilstrækkeligt med data.

## PR

**Refresh Danish calculator titles and search descriptions**

Opdatér metadata for 20 prioriterede beregnere og gør danske nedtællingstitler uafhængige af datoen. Saml satsåret i én konstant, fjern domænenavnet fra de berørte H1'er, og udvid tests for titellængde, beskrivelser og stabilitet. Målet er at måle CTR efter 14 og 28 dage med tabellerne ovenfor.

## Visuel kontrol

Playwright tog 104 før- og efterbilleder af 13 sider ved 390 × 844 og 1440 × 900 i lyst og mørkt tema. Billederne ligger i `/home/mads/dev/shots/beregner-dk-seo-ctr-titler-20261128/`. Filerne følger mønstret `<before|after>-<slug>-<bredde>x<højde>-<light|dark>.png`. Sammenlign eksempelvis `before-brutto-netto-390x844-dark.png` og `after-brutto-netto-390x844-dark.png`. Det eksisterende kontrastproblem på sidens lyse baggrund i mørkt tema ses på begge billeder.

## Verifikation

| Kommando | Sidste ikke-tomme outputlinje |
|---|---|
| `pnpm install --frozen-lockfile` | npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow. |
| `pnpm run lint` | `Found 19 infos.` |
| `pnpm run typecheck` | `npm notice run tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.test.json` |
| `npm test -- --no-file-parallelism` | `learn more: https://vitest.dev/guide/improving-performance#test-environments` |
| `pnpm run build` | `ƒ  (Dynamic)  server-rendered on demand` |

Installationen gennemførte med den eksisterende lockfil og rapporterede syv sårbarheder. Lint afsluttede med 126 advarsler og ingen fejl. Buildet genererede 245 statiske sider og rapporterede advarsler for de eksisterende CSS-selektorer samt manglende Sentry-nøgle til release. Den lokale produktionsserver returnerede HTTP 200 og de forventede titler for `/blog`, `/om`, `/procent` og `/dage-til/1-december`.

Alle 6.139 tests i 373 filer bestod i den serielle kørsel. Den parallelle kørsel havde én fejl, fordi locale-testen midlertidigt indsatte ugyldig JSX på procentsiden, mens SEO-testen importerede den. SEO-testen bestod også ved genkørsel alene.

## Retterunde efter review

- P1. Dagpengesidens FAQ, schema, søgeord og satsafsnit samt boligstøttesidens overskrift og tabeltekster følger `AKTIVT_AAR`. Tests simulerer 2027. Selve satserne og den konkrete kildehenvisning til boligstøttevejledningen for 2026 er bevaret. Beregnerkomponenternes årsmærker ligger uden for rettelsen af sideteksterne og skal gennemgås sammen med satsdata ved årsskiftet.
- P2. Rettet “Beregn dine barselsdagpenge” i guidens link og afsluttende knap samt “Tæl dagene til din ferie” i feriepengeguiden.
- P2. Tilføjet opfølgning på top-20 nedenfor. De ni redaktionelt valgte URL'er afventer validering mod et komplet Search Console-udtræk, som ikke var tilgængeligt i retterrunden.
- P3. De to danske CTR-tests deler ét opslag af metadata.

Playwright verificerede de viste tekster på dagpenge, boligstøtte, barselsguiden og feriepengeguiden. De 32 før- og efterbilleder ved 390 × 844 og 1440 × 900 i lyst og mørkt tema ligger i `/home/mads/dev/shots/beregner-dk-seo-ctr-titler-review-20261128/`. Førbillederne er fra udviklingsserveren, og efterbillederne er fra det lokale produktionsbuild.

## Mads skal selv

- [pr] Opret PR med titlen ovenfor efter køens delta-review.
- [andet] Eksportér danske side-URL'er fra Search Console med auditens filtre og referenceperioden 29/10–26/11 2026, sorteret efter visninger. Sammenhold top-20 med tabellen ovenfor før udrulning. Hvis en udeladt beregner ligger højere end en af de ni redaktionelt valgte, så opdatér dens title og description og tag den med i målingen efter 14 og 28 dage.

## Verifikation af retterrunden

Alle 6.140 tests i 374 filer bestod på Node 22. Den første serielle kørsel fangede to testforventninger med de gamle knaptekster. Begge forventninger blev opdateret, og alle 19 guidetests bestod derefter i den målrettede kørsel. I den endelige kørsel blev de fem scanner-testfiler kørt serielt efter de øvrige 369 filer, så locale-testens midlertidige ændringer af kildefiler ikke påvirkede andre tests.

| Kommando | Sidste ikke-tomme outputlinje |
|---|---|
| `pnpm install --frozen-lockfile` | ``npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.`` |
| `pnpm run build` | `ƒ  (Dynamic)  server-rendered on demand` |
| `npm test` (parallel del, 6.085 tests) | `learn more: https://vitest.dev/guide/improving-performance#test-environments` |
| `npm test` (seriel del, 55 tests) | `at least ~2.95s faster with isolate: false — reuses workers across files instead of one per file` |
| `pnpm run lint` | `Found 19 infos.` |
| `pnpm run typecheck` | `npm notice run tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.test.json` |

Lint rapporterede fortsat 126 advarsler og ingen fejl. Installationen og buildet rapporterede de samme typer advarsler som ved den oprindelige verifikation ovenfor.
