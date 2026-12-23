# Diagnose: faldet på beraknare.se (issue #100)

Dato: 22/12-2026. Kun rapport, ingen kodeændringer.

**Status: ikke færdig.** To af opgavens syv punkter mangler (tidslinje pr. dag samt tab pr. side og søgeord), og spørgsmålet om datahul er kun delvist besvaret. Issue #100 skal blive åben, til trinene i "Sådan lukkes hullerne" er kørt.

## Konklusion

1. **Der er to forskellige hændelser, og det største kendte fald er det første.** Visningerne faldt fra ca. 110.000 til 13.253 om ugen (-88 %) i ugen fra 26/10. Der blev ikke merget appkode mellem 11/10 og 1/11. Årsagen er ikke fundet. En mulig forklaring er, at Google viste sitet mindre på brede datosøgninger, men det beskriver mest selve faldet og kan først efterprøves med tal pr. søgeord.
2. **Slugskiftet udløste ikke hullet 16/11-6/12.** Det blev merget 18/11 kl. 09:57 UTC (`5f944974`), men hele ugen fra 16/11 ligger under 200 visninger, også de to dage før. Om skiftet kostede trafik på længere sigt, er uafklaret: ugen fra 7/12 (21.130) lå over ugen fra 26/10 (13.253), men den uge ligger tre uger før skiftet, og tallene for 2/11-15/11 lige før skiftet mangler.
3. **Side- og søgeordsdelen mangler.** GSC-filerne fandtes ikke på den maskine, jobbet kørte på (se næste afsnit). Konklusionerne bygger på opgavens ugetal, repoets historik, tidligere GSC-tal i repoet og live-tjek.

## Hvad der mangler

Jobbet kørte i en sandbox, hvor `~/dev/koe-data/` ikke findes, og værtsnavnet `agent-worker` ikke kan slås op. Hverken CSV-filerne, `LAES-MIG.txt` eller `url-inspektion.md` er læst.

| Punkt i opgaven | Status |
|---|---|
| Tidslinje pr. uge | Delvis: kun de uger, opgaven selv nævner |
| Tidslinje pr. dag, klik og position | **Ikke lavet** |
| Datahul eller reelt fald | Delvist besvaret, uden `totals.csv` mod `pages_daily.csv` |
| Tab pr. side og forespørgsel | **Ikke lavet** |
| Commits og deploys | Lavet for commits. Selve deploy-tidspunkterne er ikke set |
| Live-tjek, hreflang og krydslinks | Lavet |
| Hypoteser og forslag | Lavet, med den usikkerhed hullerne giver |

Hvor der står "opgaven" som kilde, er tallet taget fra issue-teksten og ikke efterregnet i rådata.

## Tidslinje

| Periode | Visninger | Pr. dag | Hvad skete der |
|---|---:|---:|---|
| 30/8-27/9 | mindst 207.817 | ca. 7.400 | 11 kendte sider, se tabellen nedenfor |
| 23/9-11/10 | - | - | 697 commits uden merges. Spam-opdatering 24/9-8/10 |
| Midt i oktober (uge) | ca. 110.000 | 15.714 | Toppen |
| 11/10-1/11 | - | - | Kun to merges, begge 22/10 og kun CI og test (`bb5da26f`, `b7e544eb`) |
| Uge fra 26/10 | 13.253 | 1.893 | **Hændelse 1: -88 %** |
| 2/11-15/11 | ukendt | ukendt | **Mangler. Det er niveauet lige før slugskiftet** |
| Uger 16/11-6/12 | under 200 pr. uge | under 29 | **Hændelse 2: næsten nul** |
| 18/11 kl. 09:57 UTC | - | - | Svenske slugs merget (`5f944974`) |
| Uge fra 7/12 | 21.130 | 3.019 | Over ugen fra 26/10. Niveauet lige før slugskiftet kendes ikke |
| 14/12-19/12 (6 dage) | 11.572 | 1.929 | Samme niveau som ugen fra 26/10 |

Kilder: opgaven for ugetal, `git log origin/master` for commits og Googles statusside for opdateringer. Tal for 2/11-15/11 var ikke med i opgaven og kan ikke regnes ud: de indgår i en rest på ca. 484.700 visninger, som også dækker 21/9-25/10.

### Toppen var kort

De seneste 16 måneder gav 771.993 visninger. Heraf lå 530.963 i de sidste 90 dage, så der var 241.030 i hele perioden før 21/9. Repoets egne GSC-noter (`docs/plan-arkiv.md`) viser, at 11 svenske sider alene fik 207.817 visninger på ca. fire uger:

| Side (daværende slug) | Visninger | Klik | Position |
|---|---:|---:|---:|
| /dato | 99.136 | 95 | 8,2 |
| /tidsberegner | 60.399 | 127 | 8,1 |
| /procent* | 25.954 | 2 | 10,0 |
| /nedtaelling | 5.537 | 12 | 9,3 |
| /tidszone | 3.372 | 12 | 7,7 |
| /kvadratmeter | 3.249 | - | 11,2 |
| /renteberegner | 2.871 | 3 | 23,5 |
| /kalorier | 2.728 | 4 | 17,8 |
| /braendstof | 1.706 | 4 | 12,7 |
| /moms | 1.486 | 2 | 21,1 |
| /promille | 1.379 | 4 | 12,7 |

Perioden er 30/8-27/9. *`/procent` er 29/8-26/9, og perioden for `/kvadratmeter` fremgår ikke af uddraget.

`/dato` og `/tidsberegner` stod for 77 % af disse visninger. Den høje trafik var altså koncentreret på få brede dato- og tidssøgninger og varede omtrent fra september til ugen før 26/10. CTR var kun 0,12 % over de 90 dage, så langt de fleste visninger gav aldrig besøg.

## Er 16/11-6/12 et datahul?

**Sandsynligvis et reelt fald i det, GSC selv rapporterer, men det er ikke bevist.**

- 28-dagestallet er 32.847 visninger. De to uger fra 7/12 giver 32.702. Der er kun 145 tilbage til 22/11-6/12. Hvis 28-dagesfilen er hentet direkte fra GSC og ikke summeret af arkivet, rapporterede GSC også næsten nul.
- minberegner.dk havde data samtidig: 366.914 visninger 19-26/11 og 1.205.533 fra 29/10 til 26/11 (`docs/audit-2026-11/seo.md`, afsnit 1). Tallene er hentet uden om arkivet, så de siger intet om et hul i selve arkivet.
- Googles liste over dataanomalier har ingen fejl for almindelig websøgning, der passer til 26/10 eller 16/11. Fejlen 9-11/11 gælder kun rapporten om generativ AI ([Google](https://support.google.com/webmasters/answer/6211453?hl=en), læst 22/12-2026).

Det afgøres ved at sammenholde `totals.csv` med `pages_daily.csv` og ved at åbne Effektivitet i Search Console for 16/11-6/12.

## Hvorfor slugskiftet ikke forklarer hullet

1. **Rækkefølgen passer ikke.** Var niveauet fra ugen 26/10 (1.893 om dagen) fortsat, burde 16/11 og 17/11 alene have givet ca. 3.800 visninger. Hele ugen gav under 200, og opgaven angiver sidste visning på de gamle slugs til ca. 16/11.
2. **URL'er uden nyt slug ser også ud til at være ramt (udledt, ikke set).** `/alder`, `/leasing` og `/dagar-till/*` skiftede ikke adresse (`src/lib/locale-slugs.ts`). `/alder`, `/leasing` og `/dagar-till/halloween` havde 13 % af visningerne over 90 dage. Med samme andel af en uge på 13.253 ville de give ca. 1.700, men hele sitet fik under 200.

Punkt 1 forudsætter, at PR'en ikke var i produktion før merge. Begge punkter bruger ugen fra 26/10 som målestok, fordi 2/11-15/11 mangler, og punkt 2 antager desuden samme fordeling som over 90 dage. Skiftet kan godt have forlænget hullet, da nye URL'er skulle indekseres midt i en core update.

**Et varigt tab efter skiftet er hverken påvist eller udelukket.** De nye slugs gav 21.130 visninger i ugen fra 7/12, men de skal sammenlignes med 2/11-15/11. Lå de to uger på fx 40.000, er 21.130 et tab. Lå de på niveau med 13.253, er det ikke.

## Commits omkring faldene

| Dato (UTC) | Commit | Ændring | Vurdering |
|---|---|---|---|
| 23/9-11/10 | 697 commits | Mange nye og ændrede sider. Sitemappet gik fra 71 svenske sider 29/9 (`docs/plan-arkiv.md`) til 125 i dag | Mulig medvirkende årsag |
| 2/10 | `effcbf8d`, `cfaf5b11` | `/klockan-i` og en side pr. land | Skabelonsider |
| 2/10 | `87df63b2` | Samleside `/dagar-till` | Skabelonsider |
| 3/10 | `288124c4` | Retter hreflang på `/dato`, der pegede på en redirect | Rettet tre uger før faldet |
| 22/10 | `bb5da26f`, `b7e544eb` | CI og én test | Ingen appkode. `master` har autoDeploy, så de kan have udløst en ny udrulning fire dage før faldet |
| 1/11 | `16438386`, `869fc78e` | Umami, Next 16.4.1 | Efter hændelse 1 |
| 8/11 | `53764884` | Kreditlinks på `/forbrugslaan` og `/billaan` | Næppe, få lånesider otte dage før hullet |
| 8/11 | `0faac5ae` | Fælles sidefod, også på beraknare.se: tre links til egne værktøjer fjernet, link til mahoje.dk tilføjet | Næppe, men rammer alle svenske sider |
| 8/11 | `1bafd70a` | Links til timetrack.dk | Næppe, vises kun på dansk |
| 11/11 | `9fe5b790`, `7053b815` | Next 16.4.5, fejlrapportering | Før hændelse 2, ingen SEO-ændring i diffen |
| 18/11 06:52 | `2e616278` | Annoncer kun med samtykke | Efter hullets start |
| 18/11 09:57 | `5f944974` (`2cd7667c`, `46b7a70a`) | Svenske slugs, 301, canonical, hreflang og sitemap | Ikke udløsende |
| 21/11 | `85101342` | AdSense-verifikation i head på beraknare.se | Efter hullets start |
| 21/11 | `ce07faf6` (`380d4ea1`) | Fjerner index og canonical fra rodlayoutet | Efter. Alle 10 testede sider har egen canonical |
| 28/11 | `aaf97db8` | `/_next/` åbnes i robots.txt, kun på dansk | Se forslag 3 |
| 29/11 | `59da937a` | Statisk rendering pr. domæne | Efter |
| 29/11 | `f96fc425` (`b844c728`) | Retter Breadcrumbs | Se live-tjek |
| 20/12 | `86be5d2a` (`3ef266c5`) | Fjerner Plausible (#95) | Efter begge fald |

Der er ikke fundet en commit, der gav beraknare.se canonical til minberegner.dk. Repoets noter dokumenterer derimod dansk tekst på svenske sider før faldet, blandt andet fire danske afsnit på `/procent` (rettet i september, C157).

## Live-tjek 22/12-2026

38 HTTP-svar i alt, inklusive redirects.

- **Redirects er i orden.** `/dato`, `/tidsberegner`, `/nedtaelling`, `/elberegner` og `/renteberegner` giver én 301 til det svenske slug og derefter 200. Fra `www` eller `http` er der to hop. En ukendt side giver 404.
- **Sitemap er i orden.** 125 URL'er og ingen af de omdøbte danske slugs. 56 URL'er har dagens dato som `lastmod`, fordi den sættes ved hver hentning. minberegner.dk har 274 URL'er.
- **Sproget er rigtigt.** 10 af 10 sider har `lang="sv"`, selvrefererende canonical, svensk title og h1 og ingen ord med æ eller ø. Ingen har `noindex`.
- **Teksten ligger i HTML'en.** `/datum` har ca. 2.000 ord i hovedindholdet uden JavaScript.
- **robots.txt blokerer `/_next/` på beraknare.se, men ikke på minberegner.dk.** Google kan derfor ikke hente CSS og JavaScript. Reglen er fra 1/2-2026 (`43a054db`) og kan ikke have udløst faldet. Fjernet i koden 23/12-2026.
- **`/dagar-till/*` ligner hinanden.** Halloween og 1. advent har 321 og 317 ord og deler 40 % af alle fireordsfølger. De sendes desuden med `no-store`, mens den danske udgave caches.
- **Stavefejl i titel.** `/leasing` viser "Fåretagsleasing" i stedet for "Företagsleasing" (`src/lib/page-data.ts:6936`).
- **Breadcrumbs.** Kun sidste led på `/leasing` mangler `item`, hvilket Google tillader. Fejlen i URL-inspektionen kan stamme fra en crawl før `f96fc425`, men crawldatoen er ikke set.

## Hreflang og krydslinks

- **Tovejs og korrekt på de testede par.** `/dato` og `/datum`, `/tidsberegner` og `/tidskalkylator` samt Halloween-siderne peger på hinanden med `da`, `sv` og `x-default` til den danske side.
- **Forsiderne mangler `x-default`** på begge domæner. Det er en skønhedsfejl.
- **Synlige links** går kun til det andet domænes forside, fra sidefoden på alle testede sider. At danske undersider står som henvisende URL'er, passer med hreflang og er forventet.
- **Sammenlægning af domænerne er usandsynlig.** Siderne har forskelligt sprog og hver sin canonical, og de nye slugs er ifølge opgaven indekseret som egne sider. Google-valgt canonical i `url-inspektion.md` er ikke kontrolleret.

## Hypoteser

| Hypotese | For | Imod | Sikkerhed |
|---|---|---|---|
| Google viste sitet mindre på brede datosøgninger fra 26/10 | Trafikken var kort og koncentreret, CTR 0,12 %, ingen appkode merget 11/10-1/11 | Beskriver mest faldet og ikke hvorfor. Tab pr. søgeord er ikke set, og en udrulning efter 22/10 er ikke udelukket | **Mulig** |
| Mange nye, ens og oversatte sider svækkede sitet | 71 sider 29/9 mod 125 den 22/12 (antallet ved faldet er ikke målt), 40 % overlap, dansk tekst på svenske sider | minberegner.dk fik også mange nye sider og voksede | **Mulig** |
| Spam-opdatering 24/9-8/10 | Falder sammen med udbygningen | Toppen midt i oktober kom efter, at den var færdig | **Mulig, svag** |
| Core update 10/11-24/11 gav hullet fra 16/11 | Hullet starter under udrulningen, og URL'er uden nyt slug ser også ud til at være ramt (udledt) | Næsten nul er usædvanligt voldsomt. minberegner.dk blev ikke ramt | **Mulig** |
| Core update 24/11-18/12 gav fremgangen fra 7/12 | Fremgangen kom under udrulningen | Genindeksering af nye slugs kan give samme billede | **Mulig** |
| Spam-opdatering 8-9/12 | - | Trafikken steg i samme uge | **Afkræftet som årsag til faldene** |
| Slugskiftet udløste hullet | Samme uge | Hullet begyndte før merge | **Afkræftet som udløser**, mulig forlængelse |
| Slugskiftet gav et varigt tab | Position 11,5 (28 dage) mod 8,9 (90 dage) | 21.130 visninger i ugen fra 7/12 mod 13.253 i ugen fra 26/10, men det er ikke niveauet lige før skiftet | **Uafklaret**, 2/11-15/11 mangler |
| Kodeændring gav faldet 26/10 | Udrulninger er ikke set. En udrulning efter 22/10 kan have sat ældre commits i drift | Ingen appkode merget 11/10-1/11 | **Mindre sandsynlig**, ikke afkræftet |
| Fælles server- eller renderingsfejl | Samme app | minberegner.dk voksede. En fejl kun på det svenske domæne er ikke udelukket | **Usandsynlig** |
| Sæson | `/dagar-till/halloween` havde 10.124 visninger | Det er 1,9 % af de 90 dage, og ugen fra 26/10 var Halloween-ugen | **Afkræftet som hovedårsag** |
| Forkert canonical, `noindex` eller sprog | - | 10 af 10 sider er korrekte i dag. Historisk tilstand er ikke set | **Afkræftet for i dag** |

Opdateringsdatoer: [Google Search Status](https://status.search.google.com/summary), læst 22/12-2026. Opgavens dato for den anden core update (2/12) er forkert. Den startede 24/11. Google har også forhåndsannonceret en core update i januar 2027, som vil forstyrre en måling om seks uger.

## Hvad er det værd?

De 62 dage før 22/11 gav 612 klik, altså ca. 276 klik pr. 28 dage. De seneste 28 dage gav 32. Gennemsnittet rummer både toppen og de svage uger fra 26/10, så der er to niveauer at måle mod:

| Mål | Klik pr. 28 dage | Ekstra i forhold til nu | Andel af minberegner.dk (6.163 klik) |
|---|---:|---:|---:|
| Tilbage til gennemsnittet 21/9-21/11 | ca. 276 | ca. 245 | 4-5 % |
| Tilbage til toppen midt i oktober | ca. 530 | ca. 500 | 8-9 % |

Toppen er regnet som 4 uger × 110.000 visninger × 0,12 % CTR (644 klik / 530.963 visninger). Klik for selve topugen er ikke set. **Fuld genopretning er altså ca. 500 ekstra klik om måneden**, men toppen var kort, så det er et loft og ikke et forventet niveau.

## Forslag

Klikeffekterne er regnestykker, ikke prognoser.

| # | Forslag | Forventet effekt | Indsats | Risiko for minberegner.dk |
|---|---|---|---|---|
| 1 | **Behold slugs og redirects, og gør de to manglende dataanalyser færdige**, før der bygges mere | 0 klik i sig selv. Afgør om 2-5 er umagen værd | S | Ingen |
| 2 | **Merge de færdige svenske titler** (`33a6878f`, 10 sider, retter også "Företagsleasing" i titlen på `/leasing`, men ikke i brødtekst og keywords) | Løftes CTR fra 0,10 % til 0,20 % på alle 32.847 visninger, giver det ca. 33 klik/md. Grenen dækker kun en del, så det er et loft | S. Prøvefletning mod master gav ingen konflikt, tests er ikke kørt | Lav, kun svenske titler |
| 3 | **Åbn `/_next/` i robots.txt på beraknare.se**, som på dansk siden `aaf97db8` | Kan ikke beregnes. Fjerner en fejlkilde | S | Ingen, reglen er delt pr. sprog |
| 4 | **Forbedr `/datum`, `/tidskalkylator` og `/nedrakning`** med unikt svensk indhold | 25 % af det tabte er ca. 60-125 klik/md, 50 % er ca. 120-250 (gennemsnit-top) | M | Lav, hvis kun den svenske gren ændres |
| 5 | **Saml eller `noindex` skabelonsider uden visninger** (`/klockan-i/*`, `/dagar-till/*`) | Ukendt. `/dagar-till/halloween` gav 23 klik på 90 dage og bør blive | M | Lav |
| 6 | **Lad sitet være frosset** | 0. Koster ca. 245 klik/md i mistet potentiale målt mod gennemsnittet, op til ca. 500 målt mod toppen | - | Ingen |

Anbefaling: 1, 2 og 3. Tag først stilling til 4 og 5, når tabet pr. side og søgeord er kendt. **Rul ikke slugskiftet tilbage på det nuværende grundlag:** det udløste ikke hullet, de nye slugs er ifølge opgaven indekseret, og en ny flytning betyder endnu en genindeksering. Viser tallene for 2/11-15/11 et klart højere niveau end 21.130 om ugen, skal rådet vurderes igen.

## Sådan lukkes hullerne

Køres på agent-worker, hvor filerne ligger:

1. Sammenhold `totals.csv` og `pages_daily.csv` dag for dag for 16/11-6/12 på begge domæner. Næsten nul i begge filer peger på et reelt fald, kun i den ene på et arkivhul.
2. Find den præcise dag for begge fald. Ligger den første før 26/10, skal oktoberafsnittet læses igen.
3. Find ugetallene for 2/11-15/11, og sammenlign dem med ugerne fra 7/12. Det afgør, om slugskiftet gav et varigt tab.
4. Beregn `/alder` og `/leasing` pr. dag 9/11-22/11. Falder de før 18/11, er slugskiftet endeligt afkræftet som udløser.
5. Fordel tabet i ugen fra 26/10 på sider og søgeord. Ligger det på brede datosøgninger, styrkes hypotesen om datosøgningerne. Er det jævnt over alle sider, peger det på hele sitet.
6. Læs Google-valgt canonical og crawldato i `url-inspektion.md`.
7. Se i Dokploys log, om noget blev udrullet 22/10-26/10, og hvilket commit der kørte før.
8. Se efter manuelle handlinger, fjernelser af URL'er og crawlfejl omkring 16/11 i Search Console. Det kan ikke ses i CSV-filerne.
