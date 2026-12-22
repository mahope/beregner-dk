# Uvildigt personapanel: minberegner.dk (Claude)

Kode: `beregner-dk` @ origin/master 8610bb1 (læst lokalt, kun læsning). Live-test 28/11-26 med Playwright/Chromium på agent-worker: 390×844 og 360×800 (isMobile, touch), 390 med 150 % tekststørrelse (simuleret via `html{font-size:150%}`), desktop 1440×900, dark mode (`colorScheme: dark`) og et WebKit-tjek af decimalkomma. Search Console (28 d) er hentet til CTR-vurderingen. Filstier er relative til repo-roden.

Målinger, der går igen i rapporten (390×844, ingen samtykke givet):

| Side | Første beregnerfelt (px fra top) | Dokumenthøjde | Vandret scroll |
|---|---|---|---|
| /bmi | 621 | 10.072 | nej |
| /barselsdagpenge | 636 (select), løn 736 | 16.354 | nej |
| /su | **1.047** | 15.958 | nej |
| /boligstoette | **1.126** | 12.918 | **ja, 421 px** |
| /rentefradrag | 818 | 10.322 | nej |
| /kvadratmeter | 756 | 14.260 | **ja, 431 px** |
| /dato | 822 | 19.040 | nej |
| /procent | 821 | 16.654 | nej |
| /tidsberegner | 458 | 24.487 | nej |
| / (forside) | søgefelt 387 | **31.204** | nej |

Cookiebanneret er 223 px højt og dækker y=621–844 på alle sider, indtil man vælger. Den runde "Spørg om din økonomi"-knap (60 px) ligger oven i banneret og oven i indholdet.

---

## 1. Sara, 34, på barsel, iPhone

"Jeg har ti minutter, mens hun sover. Jeg vil skrive min løn og se et tal. Ikke læse en artikel først."

**Godt**
- /barselsdagpenge har den rigtige rækkefølge i formularen: løntype, løn, mor/far, overdragelse og uger. Lønfeltet har `inputMode="decimal"`, så jeg får taltastaturet (`src/components/BarselBeregner.tsx`).
- Satsen står i meta-beskrivelsen og intro-teksten: "Maks. sats 2026: 5.085 kr./uge før skat". Så har jeg svaret allerede i Google.
- SU-siden har store valgkort (videregående/ungdom, ude-/hjemmeboende), som er lette at ramme med tommelfingeren.
- Boligstøtte-siden siger ærligt "Vejledende — fortsæt hos Udbetaling Danmark".

**Problemer**
1. **P1: Jeg kan ikke se beregneren på første skærm.** Ved 390×844 starter SU-beregnerens første talfelt ved y=1.047 og boligstøttens ved y=1.126. Barsel-select'en ligger ved y=636, men under cookiebanneret (y=621–844). Bevis: `m390-*-fold.png` og tabellen ovenfor. *Forslag:* Kort H1, én linje intro, beregneren straks efter, og intro-tekst + "Læs guide"-boks under resultatet. Med kortere tekst slipper man også for den dobbelte padding (se tech lead #2).
2. **P1: Resultatet kommer ikke frem, når jeg har tastet.** Når jeg taster 32.000 i barsel og lukker tastaturet, er "Estimeret barselsdagpenge" stadig en hel skærm længere nede (y≈1.500 i `m390_barselsdagpenge-2after.png`). Der er ingen `ScrollToResult` i brug: komponenten findes i `src/components/ui/ScrollToResult.tsx`, men 0 beregnere importerer den. *Forslag:* Sticky resultatbjælke i bunden på mobil ("Ca. 4.912 kr./uge · se detaljer"), eller scroll til resultatet ved blur på sidste felt.
3. **P2: Feltet hopper tilbage til 0.** På /su sletter jeg 5000 og skriver 15000, og så står der "015000" (`FILL m390 /su … value "015000"`). Årsagen er, at tom input bliver til `0` i state, og state skrives tilbage i feltet (`SUBeregner.tsx`, samme mønster i `BruttoNettoBeregner.tsx:201`). Den delte `InputField` har løst det med `rawValue`, men kun 11 af 126 beregnere bruger den. *Forslag:* Brug `InputField` (eller en `NumberInput`) i alle beregnere.
4. **P2: Chat-knappen dækker felter og resultater.** Den faste knap `fixed bottom-6 right-6` (`BeregnerAssistent.tsx:146`) ligger over lønfeltet, over "kr."-suffikset og over cookiebannerets højre hjørne. Den hedder "Spørg om din økonomi", men den er en søgning efter beregnere. *Forslag:* Fjern den på mobil, eller flyt den ind i headeren som en søgeknap.
5. **P2: Cookiebanneret fylder en fjerdedel af skærmen** (223 px af 844) på hver første visning, og knapperne sidder i venstre side under teksten. *Forslag:* En kompakt bundbjælke på cirka 120 px med "Afvis" og "Accepter" side om side i fuld bredde.
6. **P2: Ingen søgning på beregnersiderne.** Søgefeltet findes kun på forsiden (`<SearchBar>` bruges kun i `src/app/page.tsx`). Mobilmenuen er kun kategorier (`m360-menu-open.png`). Vil jeg fra barsel videre til "børnepenge", skal jeg forbi fem harmonikaer. *Forslag:* Søgeikon i headeren, der åbner `SearchBar` som overlay.
7. **P3: Select-teksten er afkortet** til "Lønmodtager, fuldtid (37 t" på 390 (`m390_barselsdagpenge-2after.png`). *Forslag:* Kortere options ("Lønmodtager, fuldtid") og forklaringen som hjælpetekst under.
8. **P3: Tre affiliatebokse på barselssiden** (a-kasse, Babysam, familieforsikring i `BarselBeregner.tsx`). Det får siden til at føles som en salgsside midt i en ydelsesberegning.

---

## 2. Bent, 71, pensionist, Android med stor skrift

"Jeg vil bare vide, om tallet passer. Og jeg kan ikke læse småt."

**Godt**
- Inputfelterne er høje (53–57 px) med 17–19 px tekst, og `@media (pointer: coarse)` giver knapper og felter min. 44 px (`globals.css`).
- Kilde og dato står ved satserne på barsel ("Kilde: Borger.dk, verificeret …"), og SU har link til su.dk.
- /om har en tydelig ansvarsfraskrivelse og links til skat.dk, borger.dk og su.dk.

**Problemer**
1. **P1: Jeg skriver "4,5" og får 45.** På /kvadratmeter skriver jeg 4,5 m i længde i Chromium (Android-motoren): feltet ender med "045", og resultatet bliver **45 × 8 = 360 m²** (`m390_kvadratmeter-2after.png`, log `value:"045"`). I WebKit (iPhone) bliver det "04.5" og regnes rigtigt. Årsagen er, at `type="number"` uden `inputMode`/locale-håndtering kombineres med snap-til-0 (se Sara #3). 123 komponenter har rå `type="number"`, og kun 54 sætter `inputMode`. *Forslag:* Én fælles `NumberInput` med `type="text" inputMode="decimal"`, der parser både `,` og `.` og tusindtalspunktum, og som viser "4,5" tilbage. Tjek det på en fysisk Android-telefon. Chromium-testen er headless, men fejltypen er velkendt.
2. **P2: Stor skrift ødelægger headeren.** Ved 150 % tekst er siden 543–647 px bred på 390-skærmen: logo, temaknap og menuknap skubbes ud til højre (`results1.json`, viewport `z150`), og H1 "Barselsdagpenge 2026: …" klippes (`z150-barselsdagpenge-fold.png`). Desuden låser `html { font-size: 17px }` (`globals.css`) rodstørrelsen i px, så browserens egen indstilling for skriftstørrelse ignoreres. *Forslag:* `html { font-size: 106.25% }`, ikoner i px i stedet for rem, `flex-wrap`/`min-w-0` i headeren og `hyphens:auto` + `overflow-wrap:anywhere` på H1.
3. **P2: Ingen tusindtalsseparator, mens jeg taster.** "015000" og "500000" i felterne er svære at læse, og resultaterne bruger "16.800 kr" (punktum). Det er inkonsekvent. *Forslag:* Formatér feltet med punktum ved blur.
4. **P2: Lange tabeller går ud over kanten.** /boligstoette (formuetabellen, `src/app/boligstoette/page.tsx:180`) og /kvadratmeter ("Gammel enhed / Svarer til", `src/app/kvadratmeter/page.tsx:232`) giver dokumentbredde 421/431 px ved 390 (`scrollWidth`). Hele siden kan derfor panoreres sidelæns, og cookiebanner og chatknap rykker delvist ud af skærmen (FAB `right=405` px, kvadratmeterbanneret står skævt i `m390-kvadratmeter-fold.png`). Tabellerne ligger i `overflow-x-auto`-wrappere, og intet ikke-fast element i DOM'en er bredere end 390. Det, der udvider layout-viewporten, er derfor ikke isoleret. De to sider er dog de eneste af de 15 med brede tabeller med `white-space:nowrap` (mobil-reglen i `globals.css` for `.prose table`). *Forslag:* Lad tabellerne ombryde (`white-space: normal`, kortere kolonneoverskrifter) eller brug kort-layout under 640 px, og tilføj en Playwright-test af `scrollWidth <= clientWidth` på alle sider ved 360 og 390.
5. **P2: Fejlbeskeder og hjælpetekster er 12–13 px** (`text-xs` i `InputField.tsx`, fx "Fribeløbet sammenlignes med indkomsten efter AM-bidrag"). Den grå `text-gray-500` på hvid er under 4,5:1 i `text-xs`. *Forslag:* `text-sm`, `text-gray-600`.
6. **P3: Brødkrummen bryder grimt.** "/ Barselsdagpenge 2026: sats pr. uge og beregner" deler sig på to linjer med en løs skråstreg (`m390-barselsdagpenge-fold.png`). *Forslag:* Vis kun kategorien på mobil, eller brug det korte navn.
7. **P3: "Rentefradrag beregner 2026 - Se din skattebesparelse" fylder fire linjer i 36 px fed tekst** på mobil. H1 er SEO-titlen og ikke en overskrift til mennesker.

---

## 3. Senior UX/UI-designer

"Der er et designsystem i `globals.css`, men det bliver ikke brugt. Hver beregner er sin egen ø."

**Godt**
- Valgkort med beskrivelse (SU, rentefradrag, kvadratmeter-former) er et godt, genkendeligt mønster.
- Resultatkortet på kvadratmeter (stort tal + regnestykket "45 × 8 = 360 m²") er præcis det, en beregner skal vise.
- Dark mode findes og er gennemført i de fleste komponenter.
- /dato samler fem relaterede værktøjer i faner, og det gør den stærk på desktop (`d1440-dato-fold.png`).

**Problemer**
1. **P2: Designtokens findes, men bruges ikke.** `globals.css` definerer `--color-primary`, `--color-surface` osv., men kun 3 komponenter bruger dem. Resten har rå Tailwind: `text-blue-600` 325 gange, `bg-blue-900` 295 gange, `bg-blue-50` 268 gange osv. Tokens ligger i `:root`, ikke i `@theme`, så de kan ikke bruges som utilities. *Forslag:* Flyt dem til `@theme` (`--color-primary` → `bg-primary`), og migrér komponent for komponent, startende med top-8-siderne.
2. **P2: Inter indlæses, men vises aldrig.** `layout.tsx` henter `Inter` via `next/font` og sætter `--font-inter` på body. Ingen `@theme { --font-sans: var(--font-inter) }` kobler den på, så `font-sans` er Tailwinds systemstak. Målt: `body font-family = ui-sans-serif, system-ui …`, `document.fonts` loaded = `[]`. Sitet ser derfor forskelligt ud på iOS, Android og Windows. *Forslag:* Én linje i `@theme`, eller drop Inter og spar requesten.
3. **P2: Dark mode har usynlige overskrifter.** På /barselsdagpenge og /rentefradrag er H1 `text-gray-900` uden `dark:` (L*=8 på baggrund rgb(3,7,18)), og intro-teksten er `text-gray-600` (L*=36): `dark_barselsdagpenge-fold.png`. Det skyldes 7 H1, 14 H2 og 102 linjer `text-gray-6-900` uden dark-variant i `src/app/*/page.tsx` og 65 i komponenter. *Forslag:* Lad base-styles (`h1,h2 { color: var(--color-text) }`) bære farven, og fjern `text-gray-900` fra sideskabelonerne.
4. **P2: Dobbelt sidepadding og dobbelt `<main>`.** 9 sider (barsel, rentefradrag, efterløn, boligsikring, aldersopsparing, hjerterytme, graviditetsuge, renteprognose, porto) lægger `<main className="container mx-auto px-4 py-8">` inde i layoutets `<main className="… px-4 py-8">`. På mobil er indholdet derfor rykket 34 px ind mod brødkrummens 17 px (tydeligt i `m390-barselsdagpenge-fold.png`), og H1 starter 224 px nede i stedet for 143. *Forslag:* Fjern den indre `<main>`, og lav én `CalculatorPageShell`.
5. **P2: AI-skabelon-look på forsiden.** H1 i gradient-tekst (`bg-clip-text text-transparent`), gradient-hero, versal-pills med `tracking-wide` (`app/page.tsx:92–135`), centrerede kort med 48 px-ikon og en "trust-bar" med fire tal, plus staggered fade-in. Alle 14 populære kort er 1 kolonne med `p-6` på mobil, og forsiden bliver 31.204 px høj (37 skærme). *Forslag:* Tættere liste/2-kolonne-grid på mobil (ikon + titel + én linje), fjern gradienttekst og pills, og lad søgningen være heltens eneste element.
6. **P2: Ingen fælles resultatkomponent.** Kvadratmeter bruger et gradient-kort (blå → cyan), barsel et lyseblåt panel med hvide underkort, og /dato et lyseblåt panel, hvor "Antal dage" og "4 uger og 2 dage" står venstrestillet, mens tallet er centreret (`d1440-dato-fold.png`). *Forslag:* `<ResultHero value label formula />` med én visuel stil, brugt overalt.
7. **P3: Cookiebanner og chatknap overlapper hinanden** på alle mobilsider (`m390-forside-fold.png`).
8. **P3: Kvadratmeter-H1 klippes** ved 390 ("Kvadratmeterberegn…", `m390-kvadratmeter-fold.png`), fordi `text-3xl` + langt sammensat ord + ingen orddeling. *Forslag:* `hyphens: auto` med `lang="da"` (som allerede er sat).
9. **P3: Assistentpanelet er 360 px fast** (`w-[360px]`, `right-6`). På 360-skærmen går det 24 px ud over venstre kant, så overskrift og felt klippes (`m360-assistant.png`, box `l=-24.5`). *Forslag:* `inset-x-3 sm:w-[360px]`.

---

## 4. Frontend tech lead

"Kodebasen har gode test-vaner, men UI-laget er kopieret 126 gange."

**Godt**
- Satser samlet i `src/lib/satser-2026.ts` (importeret 96 steder), med tests (`satser-2026.test.ts`, `fact-consistency.test.ts`, `metadata-titles.test.ts`).
- Structured data (WebApplication, FAQPage, BreadcrumbList), canonical og hreflang genereres centralt (`src/lib/page-helpers.ts`).
- Annoncescriptet indlæses først efter samtykke og trækkes tilbage ved afvisning (`components/ads/AdBanner.tsx`). Det er ordentligt gjort.
- `InputField` er velskrevet (rawValue, aria-invalid, aria-describedby). Den skal bare bruges.

**Problemer**
1. **P1: Talinput er hjemmelavet i hver beregner.** 123 komponenter har rå `type="number"`, kun 11 bruger `InputField`, og 54 sætter `inputMode`. Det giver decimal-komma-fejlen (Bent #1), snap-til-0 (Sara #3), manglende taltastatur på iOS (fx `BruttoNettoBeregner.tsx:201,218`, `SUBeregner.tsx`, `KvadratmeterBeregner.tsx` med 13 felter uden inputMode) og 15 px-tekst i rentefradragets navnefelt (`RentefradragBeregner.tsx:186`, `text-sm` < 16 px → iOS zoomer ind ved fokus). *Forslag:* `NumberInput` med da-DK-parsing + en lint-regel (biome/grep i CI), der forbyder `type="number"` uden for den.
1b. **P1: /su har CLS 0,267 (dårlig) og server-HTML uden beregner.** `SUBeregner.tsx:179` renderer "Indlæser SU-beregning …" (en lille grå boks), indtil `useEffect` har læst URL-state. Derefter springer hele beregneren ind og skubber guide-boksen og indholdet ned. Målt med PerformanceObserver ved 390, 4× CPU og ~1,6 Mbit: CLS 0,267 på /su (kilder `SECTION.mt-12`, `DIV.mt-6 rounded-lg …`) og 0,000 på /, /dato, /barselsdagpenge, /tidsberegner og /afstand. Google og brugere uden JS ser kun "Indlæser …". *Forslag:* Render med standardværdier på serveren, og læs `?s=` i `useEffect` uden at skjule formularen (som de øvrige beregnere gør).
2. **P2: Indlejret `<main>` på 9 sider** (liste under designer #4). Det giver to main-landmarks og ugyldig HTML. Skærmlæsere hopper forkert, og skip-linket peger på den ydre.
3. **P2: HTML caches ikke.** `cache-control: private, no-cache, no-store` på /bmi. Layoutet kalder `getLocale()`/`getCurrentDomainConfig()` (headers) i root-layoutet, så hver side renderes dynamisk. TTFB er ~210–240 ms fra EU-server. Det er fint i dag, men hver sidevisning rammer Node-processen, og intet kan ligge i CDN. *Forslag:* Domæne → locale via `proxy.ts` rewrite til `/[locale]/…`-segment med `generateStaticParams`, eller ISR.
4. **P2: 294 KB komprimeret JS på en BMI-side** (16 chunks). Den største chunk (118 KB) er Sentry med Replay-kode, selvom `SENTRY_REPLAYS_SESSION_SAMPLE_RATE = 0` (`src/lib/sentry-config.ts:25`), og `tracesSampleRate 0.1` (strider mod "Sentry kun fejl"). 85 klientkomponenter har inline `da/se/no`-labels, så svensk og norsk tekst sendes til danske brugere (fx `BruttoNettoBeregner.tsx:22–100`). `BeregnerAssistent` og cookiebanner indlæses på alle sider. *Forslag:* Sentry uden replay-integration og `tracesSampleRate: 0`, labels via server-props/locale-filer, og lazy-load assistenten ved klik.
5. **P2: Mobilmenuen er ikke tilgængelig.** `aria-label="Toggle menu"` (engelsk, `Header.tsx:88`), ingen `aria-expanded`/`aria-controls`, Escape lukker ikke (målt: menu stadig åben), og ingen scroll-lås (body scrollede 597 px bag menuen). Overlayet bruger hårdkodet `top-[65px]`, men headeren er 71 px. Desktop-dropdowns har heller ingen `aria-expanded` og åbner både på hover og klik. `MobileMenu.tsx` er død kode (0 imports).
6. **P2: Kun 33 af 126 beregnere har `aria-live`** til resultatet. Skærmlæserbrugere får ikke at vide, at tallet ændrede sig (bl.a. BMI, procent, kvadratmeter, rentefradrag, forbrugslån, brutto-netto).
7. **P2: Ingen `prefers-reduced-motion`** for `animate-fade-in`, `animate-stagger`, `hover-lift` og `AnimatedNumber` (`globals.css`). Kun barselsplanlæggeren respekterer det.
8. **P3: Dobbelt Organization + WebSite-schema** på /tidsberegner og /procent (LD-typer: `Organization ; WebSite ; Organization ; WebSite …`). Layoutet indsætter dem, og siden gør det igen.
9. **P3: Native `step` giver falsk ugyldighed.** Forbrugslån har `step={5000}` på beløb og `step={12}` på løbetid (`ForbrugslaanBeregner.tsx:235,246`), så 37.500 kr. eller 30 mdr. bliver `:invalid` i browseren. Brug kun `step` til pile.
10. **P3: Tastefejl i UI-tekst:** "Beregnesperiode" (`BruttoNettoBeregner.tsx:27`), "Tæll" i /dato's meta description.

---

## 5. Statsautoriseret revisor / skatterådgiver

"Kernen er solid. Skatteskalaen 2026 med den nye mellemskat, topskat og toptopskat er rigtig. Men der er satser uden for kernefilen, og dem har ingen holdt øje med."

Metode: Kodeværdierne er læst og citeret med fil:linje. Officielle værdier er slået op på skat.dk, svmn.dk, su.dk, bm.dk og borger.dk (ca. 17 opslag). Kodeværdierne for P1-fundene er efterkontrolleret direkte i repoet.

**Godt**
- `src/lib/satser-2026.ts` stemmer med de officielle 2026-tal for AM 8 %, bundskat 12,01 %, mellemskat 7,5 % over 641.200, topskat 7,5 % over 777.900 og toptopskat 5 % over 2.592.700. Det samme gælder personfradrag 54.100, beskæftigelsesfradrag 12,75 %/63.300, aktie 27/42 % over 79.400, ASK 174.200, arv 392.300, gave 80.600/28.200, kørsel 3,17/1,59/3,51 kr./km og ejendomsværdiskat. Barselsdagpenge (5.085/uge, 137,43/time), SU (7.426 udeboende), dagpengesatser, boligstøtte og børne- og ungeydelse i `borneungeydelse.ts` er også rigtige.
- Kilde-URL og `verifiedAt` ligger ved satserne og vises på flere sider (barsel, SU, boligstøtte, rentefradrag, dagpenge).
- `satser-2026.test.ts` (127 assertions) og `fact-consistency.test.ts` gør, at en satsændring ikke kan glide stille igennem.

**Problemer**
1. **P1: Kommuneskattetabellen er forkert.** `src/lib/kommuner.ts:57` har København 23,80 (officielt 23,39). Linje 80 har Rudersdal 22,50 (officielt 23,47), og linje 59 har Langeland 27,80 (officielt 26,30). Gentofte, Frederiksberg, Aarhus og Vejle afviger også. Gennemsnittet 25,049 % er rigtigt, men brugeren vælger sin kommune. Teksten "Varierer fra 22,8 % til 27,8 %" (`src/app/brutto-netto/page.tsx:55`, også på /loen-efter-skat og i blogindlægget om skat 2026) er derfor forkert, for spændet er 23,39–26,30 %. *Forslag:* Importér svmn.dk's fulde tabel (2026 nu, 2027 fra 1/1) med kilde og dato, og test min/max mod teksten.
2. **P1: Sygedagpenge-maksimum er 4.750 kr./uge** i `SygedagpengeBeregner.tsx:16` med kommentaren "2026 estimat" og eget lokalt `SATSER_2026`-objekt. Det officielle 2026-maksimum er 5.085 kr. (bm.dk satser 2026, samme som barsel). FAQ i `page-data.ts:3638` gentager det. *Forslag:* Brug `BARSEL_2026.maxWeeklyRate`/fælles konstant, og slet den lokale kopi.
3. **P1: Indkomstkravet for dagpenge er 263.232 kr.** (`src/lib/dagpenge-satser.ts:53`, bruges på /dagpenge). Ifølge borger.dk er det 286.632 kr. for fuldtid (191.088 deltid). Filens egen kommentar siger, at kilden ikke er læst.
4. **P1: Børneydelsen i kategori-FAQ'en er gammel.** `src/lib/categories.ts:244` siger "4.596 / 3.636 / 2.862 kr/kvartal" (2026 rigtigt: 5.370 / 4.248 / 3.342). Selve beregneren (`borneungeydelse.ts`) er rigtig, så sitet modsiger sig selv.
5. **P1: Folkepensionsalderen er forskudt et halvt år for årgang 1954–55.** `src/lib/folkepension.ts:40–44` har 1954-01-01 → 65, 1954-07-01 → 65,5, 1955-01-01 → 66 og 1955-07-01 → 66,5. Officielt er det 65½, 66, 66½ og 67, og `src/lib/pensionsalder.ts` har den rigtige tabel. To beregnere giver altså forskellige svar.
6. **P2: `/api/v1/loen` har sin egen satskopi** (`src/app/api/v1/loen/route.ts:3–12`): kommuneskat 25,07, kirkeskat 0,68, ingen toptopskat. Alligevel svarer den `satser_aar: 2026`. Der er også flere satskopier uden for kernefilen: `FeriepengeBeregner.tsx:67–74` (12,5 %, 8 %, 38 % "skat"), `EfterloensBeregner.tsx:117` (38 %) og `barsel/oekonomi.ts:14` (egen AM-sats).
7. **P2: Jobfradraget mangler i alle skatteberegnere** (2026: 4,5 % over 235.200, maks 3.100). Løn efter skat og brutto-netto overvurderer skatten med op til ca. 800 kr./år. Skatteloftet 44,57 % og fradrag for enlig forsørger og senior er heller ikke modelleret. Det bør i det mindste stå som forbehold.
8. **P2: Rentefradragets 33,6 %/25,6 %** (`satser-2026.ts:72`) er en afledt værdi (kommuneskat + sundhed − 8-points nedslag ved gennemsnitskommune), men den er ikke dokumenteret, og skat.dk bekræfter kun nedslaget på 8 pct. op til 50.000/100.000. Teksten bør sige "ved gennemsnitlig kommuneskat", og beregneren bør tage kommunen som input, når kommunetabellen er rettet.
9. **P2: SU-lånsrenten efter endt uddannelse er 2,85 %** (`satser-2026.ts:204`). su.dk angiver 3,10 % fra oktober 2026.
10. **P3:** "13,5 km hver vej" (`befordringsfradrag/page.tsx:51`): grænsen er 24 km tur-retur, altså 12 km. "Ferieåret 2025/2026" (`feriepenge/page.tsx:55`) er forældet siden 1/9-26. "Sidst verificeret februar 2026" (`loen-efter-skat/page.tsx:236`, `boernepenge/page.tsx:198`) modsiger `verifiedAt` i september og oktober. "Ballrup" (`ejendomsvaerdiskat.ts:57`).
11. **P2 (forbrugslån):** Den reviderede forbrugerkreditlov trådte i kraft 20/11-2026. Kreditadvarslen i `AffiliateBox.tsx:53` og ÅOP-teksterne bør gennemgås mod de nye oplysningskrav, før der kommer lånepartnere på. Lovteksten er ikke læst i denne audit.

Ikke verificeret mod kilde: børnetilskud, børnebidrag, efterløns skattefri præmie og alderstabel, folkepensionens bortfaldsgrænse (438.380 i koden).

**2027-parathed, målt i koden:** Strengen "2026" forekommer 3.622 gange i 271 ikke-testfiler under `src/app`, `src/components` og `src/lib`, heraf 516 i `src/lib/page-data.ts` (titler, beskrivelser, FAQ). Der findes `src/lib/satser-2026.ts` (96 importer), men intet `satser-2027.ts` og ingen konstant for "aktuelt satsår". Navnet `SATSER_2026`/`BARSEL_2026` er bagt ind i importerne, så et årsskifte betyder enten en omdøbning i ~100 filer eller et "2026"-navn med 2027-tal. `page-data.ts` har 47 title/metaTitle/H1, 42 meta descriptions og 90 FAQ-spørgsmål med årstal. 11 blog-slugs har "2026" i URL'en (fx `/blog/su-2026-satser-og-regler`).

**Kendt for 2027 pr. 28/11-26 (publiceret, svmn.dk/su.dk/skat.dk):** personfradrag 55.700, mellemskat over 659.900, topskat over 800.500, toptopskat over 2.668.200, beskæftigelsesfradrag maks 65.200, jobfradrag maks 3.200, aktiegrænse 89.600, ASK 179.300, arv 403.700, gave 83.000/29.000, ratepension 70.700, aldersopsparing 10.200. Kommuneskat snit 25,067 % / kirke 0,635 %. SU udeboende 7.608, hjemmeboende 1.182–3.280. Ekstra befordringsfradrag falder til maks 15.400. **Tillægsboafgift for søskende afskaffes 1/1-2027**, så /arveafgift (relationen "søskende") bliver forkert ved årsskiftet. **Ikke publiceret endnu:** bm.dk-satserne (dagpenge, syge-/barselsdagpenge, boligstøtte, børneydelse, folkepension, efterløn; `bm.dk/satser/satser-for-2027` giver 404) og km-satserne for kørsel. **Skatteaftalen af 12/11-26** (mellemskattegrænse 673.900, ASK 257.300 m.m.) er ikke vedtaget. Læg den bag et flag.

**Tjekliste til 2027**
1. `SATSER[år]` + `satser-2027.ts`, og vælg år ud fra dato (1/1-skift uden deploy). Tests læser "gældende år".
2. Før 1/1: de publicerede 2027-skattetal, kommunetabel 2027, SU 2027, arv/gave inkl. søskende-reglen.
3. Titler/H1/FAQ genereres fra satsår-konstanten. Gamle årstals-slugs 301-redirectes til årsløse URL'er (fx `/blog/su-satser-og-regler`).
4. Dec./jan.: bm.dk-satser ind, når de udkommer. Allerede nu en "2027-satser kommer"-boks på /barselsdagpenge (639 visninger på "barselsdagpenge sats 2027").
5. Fjern satskopier uden for kernefilen (API, feriepenge, efterløn, sygedagpenge, barsel/oekonomi).
6. Sitemap `lastModified` fra `verifiedAt`, ikke build-tid.

---

## 6. SEO-specialist

"Placeringerne er gode (gns. 7,7). Problemet er snippets, der ikke bliver klikket på, og sider, der ikke sender folk videre."

Search Console, 28 d: 6.163 klik / 1.205.533 visninger. /dato 828/172.382 (CTR 0,48 %, pos 5), /afstand 704/114.365 (0,62 %, pos 7), /tidsberegner **219/103.207 (0,21 %, pos 6)**, /kvadratmeter 176/17.130, /su 272/11.636 (pos 8), "barselsdagpenge sats **2027**" 639 visninger på pos 4 allerede nu.

**Godt**
- Titler med svaret i ("Hvor mange dage er der til 1. december? 3 dage", "Barselsdagpenge 2026: sats pr. uge + beregner") og beskrivelser på 117–153 tegn.
- Canonical, hreflang, BreadcrumbList og FAQPage på alle testede beregnersider.
- "Beregn afstand mellem to adresser" er nr. 1 med 21 % CTR. Siden er kort (387 ord, 6.248 px) og værktøjet står øverst. Det er skabelonen til resten.

**Problemer**
1. **P1 (forretning): /tidsberegner og /dato har snippets, der ikke matcher intentionen.** Titlen "Tidsberegner: 08:30 til 16:45 = 8 t 15 min. Mellem datoer" og "Beregn dage mellem to datoer: 15. mar–25. sep = 194 dage" ligner et konkret svar på et spørgsmål, som brugeren ikke har stillet. 275.000 visninger giver 1.047 klik. *Forslag:* A/B over 4 uger: "Tidsberegner – læg timer og minutter sammen (gratis)" / "Dage mellem datoer – beregn antal dage, uger og arbejdsdage". Mål CTR pr. side i GSC.
2. **P2: 1,22 sider/besøg, fordi mobilbrugere aldrig ser et link videre.** `Sidebar` (populære beregnere) er `hidden lg:block` (`Sidebar.tsx:21`). På mobil er det eneste `RelatedCalculators` nederst, efter 10–24 skærme tekst (/dato 19.040 px, /tidsberegner 24.487 px). Relaterede links i main: /su 10, /kvadratmeter 9, /boligstoette 9, /forbrugslaan 9 (inkl. brødkrumme/footer-lignende). *Forslag:* "Næste skridt"-blok med 3 links lige under resultatet (barsel → barselsplanlægger, børnepenge, løn efter skat), og en søgeknap i headeren.
2b. **P2: /su (272 klik, pos. 8, "su beregner 2026" pos. 3) server-renderer "Indlæser SU-beregning …" i stedet for formularen** (tech lead #1b). Google indekserer en side, hvor værktøjet ikke findes i HTML'en.
3. **P2: Brutto-netto-H1 indeholder "| MinBeregner.dk"** ("Brutto/Netto Beregner 2026 - Fra netto til brutto | MinBeregner.dk"). Det samme gælder 10 sider: `title`-feltet i `src/lib/page-data.ts` slutter med "| MinBeregner.dk" (linje 3549, 3623, 3779, 3796, 3819, 3836, 4067, 4095, 4118, 4249: brutto-netto, sygedagpenge, topskat, skattefradrag, aktieskat, arveafgift, husleje, andelsbolig, ejendomsværdiskat, studielån), og `title` bruges som H1 og i brødkrummen. Tilføj en test, der forbyder "|" i `title`.
4. **P2: H1 = SEO-titel overalt** ("SU Beregner 2026 - Beregn din SU og fribeløb", "Rentefradrag beregner 2026 - Se din skattebesparelse"). Det er særskrivning (beregner/Beregner) og gentagelse. Brug H1 til mennesket ("SU-beregner 2026"), og lad `<title>` bære søgeordene.
5. **P2: Kæmpesider med tyndt værdi pr. px.** /tidsberegner har 2.769 ord og 16 H2, /dato 2.027 ord, forsiden 2.344 ord og 205 interne links. Teksten ligger under beregneren, men det er lange FAQ/forklaringer, der skal skrolles forbi for at nå "relaterede". *Forslag:* Fold sekundære afsnit ind i `<details>`, og flyt "relaterede" op.
6. **P3: /blog har titlen "Blog - Guides og tips" (21 tegn)** og intet ItemList/Blog-schema. *Forslag:* "Guides til løn, skat, SU og barsel 2026 | MinBeregner.dk".
7. **P3: Sitemap-lastmod er build-tid.** 60 af 239 URL'er har `lastmod 2026-11-28T19:18:18Z` (deploy-tidspunkt), så Google lærer at ignorere feltet. Brug `verifiedAt`/indholdsdato.
8. **P3: Én fælles OG-billede** til alle 239 sider (`OG_IMAGE` i `page-helpers.ts`). Delinger af barsel/SU viser samme generiske billede.
9. **P2 (2027): Ingen 2027-side, selvom søgningen er der.** "barselsdagpenge sats 2027" har 639 visninger på pos. 4. Se revisor-afsnittet for tjeklisten.

---

## 7. Annonce-/monetiseringsrådgiver

"Opsætningen er forsigtig og lovlig, men den vil tjene meget lidt, som den står."

**Godt**
- `ads.txt` er på plads (`google.com, pub-1902871361369866, DIRECT, …`).
- Annoncer er begrænset til 4 sider via `ADSENSE_PAGES` (`src/lib/ads.ts`), kun under resultatet og kun efter samtykke. Auto ads er fravalgt (`docs/annoncer.md`). Det beskytter CWV og UX.
- Siderne med mest trafik (/dato, /afstand, /tidsberegner, /kvadratmeter) er netop de valgte, og de har ingen affiliate.
- AffiliateBox har "Annonce"-mærkning og en kreditadvarsel (`AffiliateBox.tsx`).

**Problemer**
1. **P1 (indtægt): Egen samtykkeløsning, ikke en Google-certificeret CMP.** Google kræver en certificeret CMP med TCF v2.2 for annoncer i EØS (`docs/annoncer.md` linker selv til answer/13554116). Uden TC-streng og med `requestNonPersonalizedAds = 1` får sitet højst "begrænsede annoncer". De har markant lavere fyldningsgrad og RPM. *Forslag:* Googles gratis "Privatliv og beskeder"-CMP eller en certificeret (Cookiebot/CookieInformation), kun på de 4 annoncesider, og sæt banneret op til TCF-samtykke.
2. **P2: 250×250 er det svageste format på mobil.** Det er en fast lille firkant under resultatet. *Forslag:* Responsiv in-article-enhed (`data-full-width-responsive`) med reserveret `min-height: 280px` under resultatet, så der ikke opstår CLS. Overvej én enhed mere midt i de meget lange sider (/dato 19.040 px, /tidsberegner 24.487 px) efter første H2-sektion, men aldrig mellem input og resultat.
3. **P2: Placering "efter sidste værktøj" på /tidsberegner og /kvadratmeter** betyder i praksis langt nede. På /tidsberegner står tidsværktøjerne helt ned til y≈9.500. Synligheden (viewability) bliver lav.
4. **P2: AdSense-politik: navigation og indhold.** Indholdet er OK (originale beregnere og tekst), men mobilnavigationen er tynd (ingen søgning, sidebar skjult), og Googles reviewere kigger på "site navigation". Chat-FAB'en kan desuden lande oven i en annonce. Den er `fixed z-50`, og en annonce under resultatet vil ofte ligge bag den.
5. **P2: Affiliatevalg skader tilliden på følsomme sider.** BMI-siden reklamerer for "Vitaminer, kosttilskud og vægttab" (Med24) og sundhedsforsikring (`BMIBeregner.tsx`). Barsel har tre bokse. Hvis AdSense kommer på samme sider, konkurrerer de om den samme plads og samme opmærksomhed. *Forslag:* Højst én affiliate pr. side, kun hvor den passer til intentionen (forbrugslån → lånesammenligning med fuld ÅOP-mærkning, boligstøtte → ingen).
6. **P3: Analytics dobbelt.** Plausible og Umami kører begge på alle sider (`layout.tsx`). Det er to scripts uden ekstra værdi for annoncebeslutninger. Vælg én, og send "beregning udført" som event (findes allerede via `trackCalculation`).

---

## 8. Skeptisk forbrugerjournalist

"Hvem står bag? Hvornår er tallene tjekket? Og hvorfor sælger en BMI-side kosttilskud?"

**Godt**
- Cookiebanneret er ærligt: "Siden er cookiefri. Hvis du accepterer, kan Google sætte annoncecookies på nogle få beregnersider." Afvis og Accepter er lige store.
- Barsel og SU viser kilde og "verificeret"-dato.
- Affiliatebokse er mærket "Annonce", og kreditbokse har "Det koster penge at låne penge" + ÅOP-eksempel.
- Boligstøtte henviser klart videre til Udbetaling Danmark.

**Problemer**
1. **P2: Ingen afsender.** /om siger "Vi" og giver `kontakt@minberegner.dk`, men der er intet firmanavn, intet CVR og ingen person (`src/app/om/page.tsx`). Et site, der regner skat og ydelser og tjener på affiliate, skal sige, hvem der står bag (og AdSense/Google E-E-A-T vægter det). *Forslag:* "MinBeregner.dk drives af [virksomhed, CVR]" + navn på den ansvarlige og "Sådan regner vi"-side.
2. **P2: "Opdateret med de nyeste danske satser" uden dato pr. side.** Barsel, SU, boligstøtte og rentefradrag viser "verificeret 2026-09-2x" (ISO-format, ikke dansk dato). /brutto-netto og /forbrugslaan viser ingen synlig kontroldato (curl-grep efter "verificeret/opdateret/kontrolleret" giver 0 træf). *Forslag:* Fast linje under hver beregner: "Satser: 2026 · kontrolleret 12.11.2026 · kilde: skat.dk".
3. **P2: Chatknappen hedder "Spørg om din økonomi"** og ligner en rådgiver/AI. Den er en søgning efter beregnere. Det er et lille dark pattern, der lover mere end det leverer. *Forslag:* "Find en beregner".
4. **P2: Kosttilskud og vægttab på BMI-siden** (Med24-boks, `BMIBeregner.tsx`). Det står ved siden af en BMI-score og kan læses som en anbefaling. *Forslag:* Fjern det.
5. **P3: Kreditadvarslen er et generisk regneeksempel** (10.000 kr., 12 mdr., 20 %), ikke det repræsentative eksempel fra den långiver, der linkes til. Det er en gråzone efter kreditaftaleloven/Forbrugerombudsmandens retningslinjer. Forbrugslån-siden har i dag kun en forsikringsboks, så risikoen er lav lige nu. Men hvis der kommer lånepartnere, skal de have deres eget eksempel.
6. **P3: "100% gratis" og "Privat … input gemmes ikke"** står på /om, mens delelinks lægger hele beregningen i `?s=` (`calculation-state-privacy.ts`). Teksten forklarer det faktisk, men begravet i en bisætning. OK, men gør det tydeligt ved del-knappen.

---

## Hvor personaerne er uenige

- **Designer vs. SEO (tekstmængde):** Designeren vil skære intro og lange afsnit væk, så beregneren står øverst. SEO-specialisten vil beholde teksten til rangering. *Kompromis:* Teksten bliver, men under resultatet og "næste skridt", og sekundære afsnit foldes ind i `<details>`. /afstand-mellem-adresser er nr. 1 med 387 ord, så længden er ikke det, der rangerer.
- **Annoncerådgiver vs. designer/Sara (annoncer på mobil):** Rådgiveren vil have en responsiv enhed og evt. en ekstra midt på de lange sider. Designeren og Sara vil ikke have noget mellem input og resultat. *Enighed:* Aldrig mellem input og resultat, altid med reserveret højde (CLS = 0), og chat-FAB'en skal væk først.
- **Annoncerådgiver vs. journalist (affiliate):** Affiliate er i dag den eneste indtægt. Journalisten vil fjerne kosttilskud på BMI og skære barsel ned til én boks. Rådgiveren vil hellere have én velplaceret affiliate end tre, der konkurrerer med AdSense. *Enighed:* Højst én pr. side, kun relevant for intentionen.
- **Tech lead vs. annoncerådgiver (samtykke):** Tech lead har en ren, lille samtykkeløsning. Rådgiveren siger, at den reelt begrænser AdSense-indtægten. *Beslutning kræves:* Accepter begrænsede annoncer (simpelt, få kroner), eller indfør en certificeret CMP på annoncesiderne (mere JS, men rigtig RPM).
- **Bent vs. designer (skriftstørrelse):** Bent vil have større tekst overalt. Designeren vil have en tættere forside. *Enighed:* Tætheden løses med layout (2 kolonner, kortere beskrivelser), ikke ved at skrumpe tekst. Hjælpetekster op fra `text-xs`.
- **SEO vs. revisor (årstal i titler):** SEO vil have "2026"/"2027" i titlen for CTR. Revisoren påpeger, at årstallene er spredt i statisk tekst, og at hvert årsskifte bliver en manuel jagt. *Enighed:* Årstal i titel ja, men genereret fra én konstant for det aktuelle satsår.

---

## Samlet top 20 (effekt pr. indsats, mobil først)

| # | Hvad | Alvor | Indsats | Bevis |
|---|---|---|---|---|
| 1 | Fælles `NumberInput` (`type="text" inputMode="decimal"`, da-DK-parsing af `,` og `.`, ingen snap-til-0), start med top-8-siderne | P1 | M | "4,5" → 45 på /kvadratmeter (Chromium), "015000" på /su, 123 rå `type="number"` |
| 2 | Beregneren op på første skærm: kort H1, 1 linje intro, intro-/guide-bokse under resultatet | P1 | S–M | Første felt y=1.047 (/su), 1.126 (/boligstoette) ved 844 høj skærm |
| 3 | Sticky resultatbjælke på mobil (eller scroll-til-resultat ved blur) | P1 | M | Resultat ~1 skærm under feltet på /barselsdagpenge |
| 4 | /su: render formularen på serveren (fjern "Indlæser …"-gate) | P1 | S | CLS 0,267, `SUBeregner.tsx:179` |
| 5 | Ret de fem forkerte tal: kommuneskattetabel, sygedagpenge-maks 4.750→5.085, dagpenge-indkomstkrav, børneydelse i kategori-FAQ, folkepensionsalder 1954–55 | P1 | S | `kommuner.ts:57,59,80`, `SygedagpengeBeregner.tsx:16`, `dagpenge-satser.ts:53`, `categories.ts:244`, `folkepension.ts:40–44` |
| 6 | Fjern chat-FAB på mobil, og erstat den med et søgeikon i headeren, der åbner `SearchBar` | P2 | S | FAB dækker felter/banner, panel går 24 px ud ved 360, ingen søgning uden for forsiden |
| 7 | Cookiebanner: kompakt (≤120 px), knapper i fuld bredde side om side | P2 | S | 223 px = 26 % af skærmen |
| 8 | Dark mode: farve fra base-styles, fjern `text-gray-900`/`-600` uden `dark:` | P2 | S | Usynlig H1 på /barselsdagpenge og /rentefradrag |
| 9 | Fjern indre `<main>` + dobbelt padding (9 sider), én `CalculatorPageShell` | P2 | S | `m390-barselsdagpenge-fold.png` |
| 10 | Ret 2027-klargøring: én satsår-konstant, `satser-2027.ts` bag dato-switch 1/1, årstal i titler genereret | P1 (januar) | M | 3.622 × "2026", ingen 2027-fil, "barselsdagpenge sats 2027" har allerede 639 visninger |
| 11 | Nye titler/beskrivelser for /tidsberegner og /dato (A/B i GSC) | P2 | S | CTR 0,21 % / 0,48 % på 275.000 visninger |
| 12 | "Næste skridt"-blok med 3 relevante links lige under resultatet | P2 | S | 1,22 sider/besøg, sidebar `hidden lg:block` |
| 13 | Vandret overflow på /boligstoette og /kvadratmeter + CI-test af `scrollWidth` | P2 | S | 421/431 px ved 390 |
| 14 | Header ved stor tekst: px-ikoner, `min-w-0`, `html{font-size:106.25%}` | P2 | S | 543–647 px bred side ved 150 % |
| 15 | Fjern "| MinBeregner.dk" fra 10 `title`-felter + test | P2 | XS | `page-data.ts:3549` m.fl. |
| 16 | Koble Inter på (`@theme --font-sans`) eller fjern den | P2 | XS | `document.fonts` loaded = [] |
| 17 | Troværdighed: afsender på /om (virksomhed, CVR, ansvarlig), synlig "kontrolleret"-dato på alle økonomisider, ingen kosttilskud på BMI og højst én affiliate pr. side | P2 | S | /om uden firmanavn, /brutto-netto og /forbrugslaan uden dato, Med24 på BMI, 3 bokse på barsel |
| 18 | AdSense: beslut CMP (certificeret TCF) vs. begrænsede annoncer, responsiv enhed med reserveret højde | P2 | M | Egen samtykkeløsning + `requestNonPersonalizedAds` |
| 19 | Mobilmenu-a11y: dansk label, `aria-expanded`, Escape, scroll-lås, `aria-live` på alle resultater | P2 | S | Målt: Esc lukker ikke, body scrollede 597 px |
| 20 | Sentry uden replay og traces, labels for se/no ud af klientbundtet | P2 | M | 294 KB JS, største chunk 118 KB Sentry |

---

## Hvad ville vi IKKE røre

- **Satskilden og testene:** `satser-2026.ts` + `fact-consistency`/`metadata-titles`-tests er det bedste ved kodebasen. Byg 2027 oven på dem, ikke ved siden af.
- **/afstand-mellem-adresser som skabelon:** Nr. 1 i Google, 21 % CTR på hovedsøgeordet, værktøjet først og kort tekst. Lad den være, og kopiér mønsteret.
- **Ærligt cookiebanner og annoncer kun efter samtykke**, kun på 4 sider, ingen Auto ads. Formen skal kompaktes, men princippet og teksten er rigtige.
- **Performance-grundlaget:** LCP 0,4–1,1 s ved 4× CPU/1,6 Mbit og CLS 0 på alle testede sider undtagen /su. Lad være med at tilføje tunge widgets.
- **Titler med svaret i** på /dage-til og /barselsdagpenge ("… 3 dage", "sats pr. uge"). De virker, og de skal bare ikke kopieres ukritisk til brede værktøjssider som /tidsberegner.
- **Struktureret data og hreflang/canonical** fra `page-helpers.ts`, bortset fra den dobbelte Organization/WebSite på to sider.
- **Valgkort-mønstret** (SU, rentefradrag, kvadratmeter-former) og /dato's fanestruktur.

