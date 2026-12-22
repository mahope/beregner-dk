# Uvildigt personapanel — minberegner.dk

**Dato:** 28. november 2026. **Metode:** fuld kodegennemgang af `~/dev/audit-minb` (Next.js App Router, Tailwind v4, React 19), skærmbilleder fra `~/dev/audit-minb-shots` (28/11-26, 390×844 2x + 1440×900), samt live Playwright-test af https://minberegner.dk ved 390×844 (iPhone), 360×800 (Android), 390 ved 150 % tekstzoom og 1440×900 — inkl. udfyldning af beregnere, menu, søgning, adressesøgning, CLS/LCP-måling og hydreringsfejl. Kun læsning/test; ingen ændringer i repoet.

Målinger fra Playwright refereres som f.eks. `m390 /bmi` (viewport 390×844, side /bmi). "scrollW" = `document.documentElement.scrollWidth` vs `vw` = `window.innerWidth`.

---

## Persona 1 — Sara, 34, på barsel, iPhone (390×844, tommelfinger)

### Det der virker (3-5)
1. **Store inputfelter**: målt 53-57 px høje, font 17-19 px på alle beregnere (m390 alle sider) — gode til hurtig indtastning.
2. **Resultatet opdateres live** mens jeg taster: BMI 82 kg / 178 cm gav "25,9" med det samme uden at trykke på noget.
3. **Adressesøgningen på /afstand-mellem-adresser virker godt på mobil**: DAWA-forslag i 38-60 px høje rækker, korrekt combobox-ARIA, valg virker (`Nørrebrogade 1, 2200 København N`).
4. **Søgningen på forsiden** finder med det samme ("barsel" → Barselsdagpenge, Barselsplanlægger) med piletaster/Enter.
5. **Cookiebanneret kan afvises og forsvinder** (målt: væk efter klik på "Afvis").

### Problemer (bevis, alvor, fix)
1. **P1 — Cookiebanneret dækker det første inputfelt på mobil.** Bevis: m390 `/bmi`: banner `fixed inset-x-0 bottom-0` er 223 px højt, top=621; input "Vægt (kg)" ligger top=621 og måles `covered=true`. Skærmbillede `mobil-light-bmi` viser banneret hen over vægt-feltet. *Fix:* på mobil vis en kompakt banner (kun overskrift + 2 knapper, max ~120 px), eller placer den øverst og auto-collapse efter valg; tilføj `padding-bottom: env(safe-area-inset-bottom)`.
2. **P1 — Resultatet ligger under folden, når jeg har tastet færdigt.** Bevis (m390, viewport 844 px, scrollY=0 efter udfyldning): BMI-resultat top=1067, SU 1177, tidsberegner 1237, forbrugslaan 1093, brutto-netto 1010, kvadratmeter 1123, rentefradrag 1343. `ScrollToResult.tsx` findes i `src/components/ui/` men **bruges ingen steder** (grep: 0 imports). *Fix:* sæt resultat-sektionen først på mobil (`order` i grid), eller aktiver sticky "Se resultat"-knap; sticky resultat-bar efter første beregning.
3. **P2 — Talfelter har `type="number"` uden `inputMode`.** Bevis: målt `inputMode=""` på alle BMI/SU/boligstøtte/forbrugslån-felter; den delte `InputField.tsx` sætter slet ikke `inputMode` (kun enkelte steder manuelt, fx `BarselBeregner.tsx:359`). På Android får man decimaltastatur med komma, på iOS spinner-piletaster. *Fix:* `inputMode="decimal"` + `pattern` på `InputField`; overvej `type="text"` for kontrolleret komma.
4. **P2 — Dansk komma parses væk.** Bevis: `InputField.tsx` `handleChange` bruger `parseFloat(raw)` — `parseFloat("82,5")` bliver 82, uden advarsel. På Android (decimal-tastatur) kan Sara komme til at skrive komma og få et forkert resultat. *Fix:* `parseFloat(raw.replace(",", "."))`.
5. **P2 — Sliders og checkboxes er for små.** Bevis: m390 `/barselsdagpenge`: `input[type=range]` målt h=9 px (min-height 0), checkbox 17×13 px. Reglen i `globals.css` (`@media (pointer: coarse)` min-height 44px) dækker **ikke** `range`/`checkbox`/`radio`. *Fix:* udvid reglen til alle input-typer, eller giv sliders en større thumb (24 px+) og checkbox-label som klikbart område.
6. **P2 — Vandret scroll på flere sider.** Bevis: m390 `/kvadratmeter` scrollW=438 > 390 (tabellen, `src/app/kvadratmeter/page.tsx:232`), `/boligstoette` scrollW=498 (tabeller `src/app/boligstoette/page.tsx:104,180`); a360 `/blog` artikler right=364 > 360. Ved 150 % tekstzoom overflower **alle** testede sider (headerens burger-knap right=442, scrollW op til 517 på `/barselsdagpenge`). *Fix:* tabeller i ægte scroll-containere der ikke udvider dokumentet; header skal kunne wrappe.
7. **P3 — Chat-FAB overlapper cookiebanneret.** Bevis: skærmbillede `i9-menu.png` og `mobil-light-forside-top`: blå chat-knap (`BeregnerAssistent`, `fixed bottom-6 right-6`) ligger oven på bannerets højre side. *Fix:* flyt FAB op over banneret mens banneret vises.

---

## Persona 2 — Bent, 71, pensionist, Android med stor skrift

### Det der virker (3-5)
1. **Base font 17 px + line-height 1.65** (`globals.css` `html { font-size: 17px }`) — god læsbarhed uden zoom.
2. **Zoom er tilladt** (`viewport` i `src/app/layout.tsx`: `maximumScale: 5`) og 44 px touch targets på knapper/inputs ved touch (`globals.css` pointer:coarse-reglen).
3. **Tydelige fejlmeddelelser** med `role="alert"` og rød/grøn kant på felter (`InputField.tsx`).
4. **Store resultat-tal** (text-3xl/4xl/5xl) og en tydelig "Nulstil"-knap på beregnere.
5. **Høj kontrast** på brødtekst (gray-900 på hvid) og fokusramme `outline: 2px solid` på alle elementer.

### Problemer (bevis, alvor, fix)
1. **P1 — Ved 150 % tekstzoom bryder hele sitet sammen med vandret scroll.** Bevis: Playwright 390 px + html font-size 25,5 px (≈150 %): overflowX=true på `/`, `/bmi`, `/procent`, `/barselsdagpenge`, `/su`, `/forbrugslaan`, `/tidsberegner`; header-rækken (logo + tema + burger) måles til right=442 px. WCAG 1.4.10 (reflow) fejler. *Fix:* fjern faste bredder i header, lad header wrappe, `max-w` + `min-w-0` på flex-børn.
2. **P2 — Slider på barselsdagpenge er 9 px høj, checkbox 17 px** (målt, m390) — under WCAG 2.5.8 minimum på 24 px; svær at ramme præcist med rystende hånd. *Fix:* større thumb/label-områder som ovenfor; overvej +/- knapper i stedet for sliders.
3. **P2 — Tabeller kræver vandret scroll på mobil.** Bevis (m390, tabelbredde vs viewport 390): `/dato` scrollW 495 og 721, `/barselsdagpenge` 765/772/1273, `/su` 1197/784/683, `/tidsberegner` op til 803, `/procent` op til 1135, `/rentefradrag` 556, `/forbrugslaan` 394/447. Nogle tabeller ligger i `overflow-x-auto`, men på `/kvadratmeter` og `/boligstoette` udvider de hele siden (scrollW 438/498). *Fix:* fælles `ResponsiveTable`-komponent (kort-visning eller scroll-container), mindre tal-font på mobil.
4. **P2 — Cookiebanneret fylder 223 px af en 844 px skærm og ligger oven på indholdet** (målt m390 alle sider; `fixed inset-x-0 bottom-0`). Ved 150 % zoom bliver det værre. *Fix:* kompakt banner på mobil, se Sara P1.
5. **P3 — Små klikflader på sekundære kontroller**: tema-knap målt 38×38 px, logo-link 30 px høj (WCAG 2.5.5 er AAA 44 px — P3, men 2.5.8's 24 px er mödt). *Fix:* giv tema-knappen 44×44.
6. **P3 — Resultatet skal findes ved at scrolle** (se Sara P2: resultat top 1010-1343 px). For en der vil "have tal den kan stole på" uden at lede: sticky resultat. *Fix:* samme som Sara.

---

## Persona 3 — Senior UX/UI-designer

### Det der virker (3-5)
1. **Design tokens** i `globals.css` (`:root` + `.dark` med semantiske navne `--color-primary`, `--color-surface` …) og en `Card`-komponent med varianter (`src/components/ui/Card.tsx`) — riktig retning.
2. **Konsistente kort** på forsiden (rounded-2xl, shadow-sm, hover-border, `animate-stagger`) og ensartet typografi (Inter via `next/font`, h1 `text-3xl font-bold`).
3. **Dark mode er gennemført** med tokens de fleste steder; `prose` er dark-aware; skærmbilleder `mobil-dark-*` ser konsistente ud.
4. **Breadcrumbs + sticky header + fyldig footer** med kategorier giver orientering; chat-assistenten (lokal søgning) er et godt "hjælp mig at finde"-element.
5. **Print styles** og fokus-stilarter (`*:focus-visible`) er tænkt med.

### Problemer (bevis, alvor, fix)
1. **P2 — To visuelle sprog lever side om side ("AI-skabelon-look").** Nye komponenter bruger tokens (`Card`: `bg-[var(--color-surface)]`), mens de fleste beregnere stadig hardcoder `bg-white dark:bg-gray-800`, `bg-blue-100 dark:bg-blue-900/20` (fx `TidsBeregner.tsx` resultatkort), og hvert resultatkort har sin egen farve/gradient (BMI grøn/gul/rød-skala, forbrugslaan grøn gradient, tidsberegner blå/grøn/lilla). Der findes ingen fælles `ResultCard`. *Fix:* én `ResultCard`/`CalculatorShell` alle beregnere bruger; tokens overalt (CLAUDE.md forbyder allerede hardcodede farver).
2. **P2 — Cookiebanneret er visuelt "i vejen"**: 223 px højt kort midt på mobil-skærmen der dækker indhold (skærmbilleder `mobil-light-bmi`, `mobil-light-forside`), og på desktop ligger det og skygger over BMI-resultatkortet (`desktop-light-bmi`). Chat-FAB overlapper det. *Fix:* kompakt bottom-sheet på mobil; på desktop enten inline øverst eller kollapsbart.
3. **P2 — Kontrast på sekundær tekst fejler WCAG 1.4.3.** Enheder/placeholders i `text-gray-400` (#9ca3af på hvid ≈ 2,8:1) — brugt på "kr.", "mdr.", "år" ved inputfelter (`InputField.tsx` unit-span, `RentefradragBeregner.tsx`). *Fix:* `text-gray-500` (light) / token `--color-text-muted` med tjekket kontrast ≥ 4,5:1.
4. **P3 — Inkonsistent spacing og kort-hierarki mellem beregnere**: `p-6` vs `p-8`, `mb-8` vs `mt-12`, `space-y-4/5/8` blandet; nogle sider har `shadow-lg`, andre `shadow-sm`. *Fix:* definer 2-3 kort-niveauer i designsystemet (`src/app/design-system` findes — brug den) og anvend dem.
5. **P3 — Inline procent-felter er trange**: `w-28` + error i `max-w-28` (`InputField.tsx` inline-variant) — små klikflader og fejlbobler der wrapper hårdt. *Fix:* større inline-felter på mobil eller stak dem.
6. **P3 — Sidebar kun på desktop** (`hidden lg:block`, `Sidebar.tsx:22`): på mobil forsvinder "Populære beregnere"-konteksten helt. *Fix:* kompakt "relaterede"-række på mobil efter resultatet (også SEO, se nedenfor).
7. **P3 — Dark mode risiko ved nye komponenter**: blanding af `dark:`-prefix og tokens betyder at nye komponenter let får "halvvejs dark mode" (fx `dark:shadow-gray-800/50` i header vs token-baserede kort). *Fix:* kun tokens i nye komponenter; lint-regel.

---

## Persona 4 — Frontend tech lead

### Det der virker (3-5)
1. **Next.js App Router med `dynamic()` på beregner-komponenter** (fx `src/app/bmi/page.tsx:1`) — beregner-JS læsses ikke før behov; LCP målt 0,2-0,7 s på alle testede sider, CLS ≈ 0 de fleste steder.
2. **Delte komponenter + pure lib-funktioner med co-located vitest-tests**; `satser-2026.ts` som single source of truth (62 filer importerer den).
3. **A11y-fundamentet**: `SkipLink`, korrekte combobox-ARIA (`SearchBar.tsx`, `AdresseFelt.tsx`), `role="alert"` fejl, `aria-describedby`, `focus-visible` outline, 44 px touch targets på knapper/inputs ved coarse pointer.
4. **Ingen billeder uden dimensioner** (målt imgsNoDim=0), font preload, self-hosted Plausible+Umami, service worker, print styles.
5. **Consent-aware ad-loading** (script først efter samtykke, NPA, reload ved tilbagetrækning — `src/components/ads/AdBanner.tsx`).

### Problemer (bevis, alvor, fix)
1. **P1 — Hydrationsfejl i produktion.** Bevis: Playwright `pageerror` på ALLE viewports: `Minified React error #418` (text mismatch) på `/tidsberegner` og (HTML mismatch) på `/procent`. Sandsynlig årsag: `new Date()` i server-render, fx `KlokkenIHub.tsx:177` (`const tidspunkt = new Date()` i en async server-komponent, der også går i JSON-LD) og tilsvarende tidsafhængig tekst i procent-siden. *Fix:* stabil tekst ved SSR (`suppressHydrationWarning` hvor uundgåeligt, eller flyt tid til `useEffect`).
2. **P1 — Reflow fejler (WCAG 1.4.10).** Bevis: m390/a360 `/kvadratmeter` scrollW 438, `/boligstoette` 498 (tabeller `src/app/kvadratmeter/page.tsx:232`, `src/app/boligstoette/page.tsx:104,180`); ved 150 % zoom overflower alle sider via header-rækken (right=442, `Header.tsx` mobil-række). *Fix:* `flex-wrap`/mindre logo på små skærme; tabeller i scroll-containere.
3. **P2 — CLS på `/su`**: målt 0,2676 (m390) og 0,431 (d1440), kilde `SECTION.mt-12` (RelatedCalculators) der flytter sig ved ~306-426 ms — noget over sektionen skifter højde efter hydration. *Fix:* find det client-only indhold over `RelatedCalculators` på `/su` (`SuIndtaegtsgraense`/SUBeregner) og reserver plads.
4. **P2 — `InputField` mangler `inputMode` og klipper komma**: `type="number"` uden `inputMode` (målt `inputMode=""`) og `parseFloat(raw)` klipper "82,5" til 82 (`InputField.tsx` handleChange). *Fix:* `inputMode="decimal"`, normaliser komma.
5. **P2 — WCAG 2.5.8 fejler på range/checkbox/radio**: målt 9 px (range), 17×13 (checkbox), 21 px (radio) — reglen i `globals.css` dækker kun `button/[role=button]/select/summary` og `input[type=number|text|email|search]`. *Fix:* udvid reglen til alle interaktive kontroller eller min 24 px.
6. **P3 — Død kode**: `ScrollToResult.tsx` importeres ingen steder, selvom problemet (resultat under fold på mobil) er målt på alle beregnere. `AnimatedNumber` bruges kun af moms/procent. *Fix:* aktiver ScrollToResult eller slet den; beslut én resultat-strategi.
7. **P3 — Duplikeret UI-logik**: hver `*Beregner.tsx` har egne `labels`-objekter (da/no/se), egen `inputClass`, eget resultatkort; 48 komponentfiler med `<table>`, 50 med `overflow-x-auto` — ikke konsistent wrappet (se overflow). *Fix:* udtræk `CalculatorShell`, `ResultCard`, `ResponsiveTable`, fælles `useCalculatorLabels`.
8. **P3 — Theme flash**: `ThemeProvider` sætter tema i `useEffect` → første paint kan være forkert tema. *Fix:* inline script i `<head>` (der er allerede et inline script til calculation-state privacy i `layout.tsx`).
9. **P3 — Bundle**: to analytics-scripts (Plausible + Umami) på hver side (`layout.tsx`) — overvej én, eller `lite` build; målt `externalScripts` pr. side lavt ellers, fint.

---

## Persona 5 — Statsautoriseret revisor / skatterådgiver

### Det der virker (3-5)
1. **`src/lib/satser-2026.ts` er én kilde til 2026-satser** med kilde-URL og `verifiedAt` pr. blok (skm.dk, skat.dk, borger.dk, bm.dk, su.dk, retsinformation.dk) — 62 filer importerer den, og der ligger tests ved (`satser-2026.test.ts`, `su-indtaegtsgraense.test.ts` m.fl.).
2. **Rentefradrag er strukturelt korrekt**: to-trins fradragsværdi 33,6 %/25,6 % med grænser 50.000/100.000 kr. (`RENTEFRADRAG_2026`), og koden er ærlig om at procentsatsen pt. kun har en sekundær kilde (borgerhaandbog) — god transparens i kommentaren.
3. **SU** har `SU_2026` med su.dk-kilde pr. sats; forældreindkomstgrundlag år 2024 (2 år før) er korrekt for 2026.
4. **Barsel** (`BARSEL_2026`): max 5.085 kr./uge, 137,43 kr./time ved 37 t, kilder incl. loven (retsinformation 2026/206) og borger.dk for lønmodtagere/selvstændige/ledige hver for sig.
5. **Vejledende-disclaimers på siderne**: boligstøtte-siden skriver "Vejledende — fortsæt hos Udbetaling Danmark"; BMI har læge-advarsel; kilder står nederst på siderne.

### Problemer (bevis, alvor, fix)
1. **P1 for "klar til 2027"-kravet — årstallet sidder hårdkodet ~3.011 steder i ikke-test-kode** (grep "2026" i src/app+components+lib, test ekskluderet) mod kun 62 filer der læser `satser-2026.ts`. Titler, meta, prose, FAQ og blog-slugs (`/blog/su-2026-satser-og-regler`, `barsel-2026-regler-og-satser` …) siger "2026" manuelt. Fra 1/1-2027 står der "2026-satser" overalt, mens footeren siger `Opdateret med {år}-satser` med `new Date().getFullYear()` (`Footer.tsx:27`) → footeren vil sige 2027 mens indholdet siger 2026. *Fix:* udled årstal fra sats-objektet (én `SATSER_2027` ved nytår + kontrolleret find/replace + dato-sider som allerede beregner pr. request); skriv en "2027-rollover"-tjekliste (skat: personfradrag, bund/mellem/topskat + grænser, aktiegrænser, arve/gave bundfradrag, kørselsfradrag, rentefradrag-procenter, dagpenge, SU, barsel, boligstøtte).
2. **P2 — Håndværker-/servicefradrag-loftene er fra en sekundær kilde og kommentaren er tvetydig.** `SKATTEFRADRAG_2026` sætter `haandvaerkerMax: 9000` (grønne arbejder) og `servicefradragMax: 18300`, men kommentaren skriver "26 % × 18.300 ≈ 4.760 kr og 26 % × 9.000 = 2.340 kr" uden at sige hvilket loft der hører til hvilken ordning; skat.dk svarede HTTP 500 da tallene blev hentet (ifølge egen kommentar), så felterne er markeret vejledende. *Fix:* hent loftene fra skat.dk primærkilde og ret kommentaren, før 2027.
3. **P2 — ÅOP på forbrugslån uden gebyrer, mens teksten hævder det modsatte.** `ForbrugslaanBeregner.tsx` beregner ÅOP som `(1+i)^12−1` (ingen gebyrer) samtidig med tip1: "Sammenlign ÅOP — den årlige omkostning i procent inkluderer alle gebyrer". På samme side ligger `LaaneplanBeregner` med stiftelsesgebyr — to beregnere, to forskellige ydelser/ÅOP på én side. *Fix:* én ÅOP-beregning der inkluderer gebyrer (kreditomkostningsloven), eller tydelig forskel på "effektiv rente" og "ÅOP".
4. **P2 — Rentefradrag-procenterne (33,6/25,6 %) har ingen primær kilde.** Egen kommentar i `satser-2026.ts`: "den primære procenttabel endnu ikke er fundet i en myndighedskilde". Tallet vises som fakta på siden (`/rentefradrag` "Fradragsværdi 2026: 33,6 %"). *Fix:* dokumenter procentsatserne fra skat.dk/skm.dk; indtil da marker siden "vejledende" ligesom boligstøtte.
5. **P3 — Statiske årstal-eksempler i prose**: fx `src/app/dato/page.tsx:222` "2026 til 1. januar 2027 er 365 dage" (korrekt, men bliver historisk ved næste årsskifte — tjek ved 2027-rollover); `src/app/promille/page.tsx:73` "sænket i 2025" (ok). `ejendomsvaerdiskat` nævner allerede "progressionsgrænse for 2026-2027" — godt, det viser at 2027 kendte ændringer bør markeres eksplicit (arveafgift: tillægsafgift afskaffes 1/1-2027, `src/app/arveafgift/page.tsx:122` — allerede dokumenteret).
6. **P3 — `BOLIGSTOETTE_2026` har kilder (retsinformation 2026/9336) men beregneren antager standardmaksima; vis tydeligere at det er et screeningsværktøj** (siden gør det — behold).

---

## Persona 6 — SEO-specialist (CTR 0,5 %, 1,22 sider/besøg)

### Det der virker (3-5)
1. **Titles og meta er konkrete og tal-baserede** pr. side via `generatePageMetadata` (fx "BMI-beregner for voksne: 75 kg / 1,75² = 24,5"; målt på live /bmi). 1 H1 pr. side på alle 15 testede sider.
2. **Schema.org** på siderne: målt Organization, WebSite, WebPage, FAQPage, BreadcrumbList på `/dage-til/1-december`; Calculator-schema på beregnersider (`CalculatorSchema` i `bmi/page.tsx`).
3. **Sitemap er gennemtænkt**: priority 0.9/0.8/0.7/0.6/0.5, `lastModified` kun på sider der reelt ændrer sig (bevidst kommentar i `src/app/sitemap.ts:27-33`); robots med `max-snippet: -1`; canonical + hreflang-languages på forside (`page.tsx`).
4. **Intern linking**: 276 links på forsiden, 82-119 på beregnersider (målt), RelatedCalculators + RelateredeArtikler + kategorifooter.
5. **Ord-tælling** er god på de store sider: forside 2555, `/tidsberegner` 2980, `/procent` 2075, `/su` 1900.

### Problemer (bevis, alvor, fix)
1. **P1 for CTR — dynamiske titler ændrer sig løbende.** Bevis (live): `/dage-til/1-december` title = "Hvor mange dage er der til 1. december? **3 dage**" — tallet skifter hver dag, så title/snippet ændrer sig uden deploy; Google ser title-churn og snippet mismatch. *Fix:* fast title ("Hvor mange dage er der til 1. december?"), dynamisk tal i H1/body (og evt. meta kun hvis stabilt).
2. **P2 — 1,22 sider/besøg: intern linking på mobil er for svag.** Sidebar er `hidden lg:block` (`Sidebar.tsx:22`), så på mobil kommer "Relaterede beregnere" først helt nederst efter langt prose (`mt-12`, `RelatedCalculators.tsx`). *Fix:* kompakt "Relaterede beregnere"/"Ofte brugt sammen" lige efter resultatkortet på mobil; hub-sider pr. kategori linket fra header.
3. **P2 — Tyndt programmatisk indhold**: `/dage-til/1-december` = 528 ord, `/afstand-mellem-adresser` 598, `/brutto-netto` 582 (målt). Dage-til-sider genereres for mange events (`getDageTilSlugs`, `src/lib/dage-til.ts:2388`) og står alle i sitemap (`sitemap.ts:83-95`) → risiko for "thin/scaled content". De har FAQ + 31 links, så borderline. *Fix:* noindex long-tail dage-til (behold top-events), eller giv hver side unikt indhold.
4. **P2 — Kannibalisering mellem beregner og blog**: `/su` vs `/blog/su-2026-satser-og-regler`, `/barselsdagpenge` vs `/blog/barsel-2026-regler-og-satser` — samme søgeord. *Fix:* tydelig intent-split (beregner = "beregn min SU", blog = "regler 2026"), krydslink med ankertekster der ikke konkurrerer.
5. **P3 — `/blog` title er generisk** ("Blog - Guides og tips") og a360 målte artikler der rager 4 px ud (right=364 > 360). *Fix:* title som "Blog: guides om skat, lån og hverdag 2026"; fix padding/overflow.
6. **P3 — Blog-artikler har bevidst `dateModified: null`** (`src/lib/blog-artikler.ts:13` kommentar) — men så mangler også `datePublished`/forfatter i Article-schema; tilføj mindst datePublished.
7. **P3 — OG-image**: kommentaren i `layout.tsx` siger den genererede OG-fil "aldrig nåede `<head>`" og der bruges nu `OG_IMAGE` konstant — verificer at alle sider faktisk får unikke og:image (ikke målt her).

---

## Persona 7 — Annonce-/monetiseringsrådgiver

### Det der virker (3-5)
1. **AdSense er helt slået fra ved build** (`NEXT_PUBLIC_ADSENSE_ENABLED=0`, `.env.example`) — intet adsbygoogle-script måltes på nogen side før samtykke.
2. **Når aktiveret: kun én manuel 250×250 `ResultAd` under resultatet på 4 sider** (`ADSENSE_PAGES` = `/dato`, `/afstand-mellem-adresser`, `/tidsberegner`, `/kvadratmeter` i `src/lib/ads.ts`), kun da-locale; script læsses først efter samtykke, `requestNonPersonalizedAds=1`, og `min-h-[280px]` reserverer plads (CLS-venligt); reload ved tilbagetrækning (`AdBanner.tsx`).
3. **Samtykke er versioneret og dokumenteret**: `mb_cookie_consent_v2`, cookiepolitik + privatlivspolitik, "Cookieindstillinger" i footer, kun danske banner nævner Google-cookies (`docs/annoncer.md`).
4. **Affiliatebokse er korrekt mærket**: "Annonce"-badge, `rel="sponsored nofollow noopener"`, "Vi kan modtage kommission…" (`AffiliateBox.tsx`), og lovpligtig kredit-advarsel "Det koster penge at låne penge" med ÅOP-eksempel hvor der linkes til kredit (`credit` prop, `PantelaanAffiliate`).
5. **Ingen sticky/anchor-annoncer planlagt** — kun in-content efter resultat; det er godt for både UX og AdSense-policy.

### Problemer (bevis, alvor, fix)
1. **P2 — Kun 4 sider har annoncer, og de er "lette" sider; top-trafik-siderne (bmi, procent, moms, loen-efter-skat) har ingen placering.** Bevis: `ADSENSE_PAGES` i `src/lib/ads.ts`; docs/annoncer.md begrunder valget (de 4 har ingen affiliate-bokse). Med 10k besøg/30d og 1,22 sider/besøg er volumen lav — hver placering tæller. *Fix:* når kontoen er godkendt, tilføj én in-article-placering mellem beregner og prose på top 5 sider, altid med reserveret højde (min-h) for at holde CLS≈0.
2. **P2 — AdSense "low value content"-risiko på tynde sider.** `/dage-til/*` (528 ord), `/brutto-netto` (582), `/afstand-mellem-adresser` (598) — hvis annoncer udvides til dem, risikerer man afvisning/lav kvalitet. *Fix:* hold annoncer på sider med substansielt indhold; noindex eller berig thin pages først (se SEO).
3. **P2 — Ved personlige annoncer i EEA kræver Google en certificeret CMP (TCF).** Løsningen i dag er egen banner + ikke-personaliserede annoncer — det er compliant så længe NPA beholdes. *Fix:* dokumenter beslutningen; hvis I vil køre personlige annoncer senere, skal I skifte til Google-certificeret CMP.
4. **P3 — Affiliatebokse midt i beregner-flowet** (`/forbrugslaan` har to: "Forsikring" + "Lån med pant" lige under resultatet, `ForbrugslaanBeregner.tsx`); "Populær"-badge + highlight-gradient trækker øjet. *Fix:* mål klik-rate pr. boks; overvej at samle dem i én "Sammenlign lån"-sektion nederst på siden.
5. **P3 — Cookiebanneret dækker indhold før valg** (223 px på mobil) — det koster både UX og (ved afvisning) annonceindtægt. *Fix:* kompakt banner; overvej "gem" bag et lille ikon efter afvisning (allerede muligt via footer).

---

## Persona 8 — Skeptisk forbrugerjournalist

### Det der virker (3-5)
1. **Troværdighedssignaler findes**: `/om` med mission og kontakt-mail (kontakt@minberegner.dk, `src/app/om/page.tsx:138`), privatlivspolitik, cookiepolitik, cookie-indstillinger i footer.
2. **Reklamer er ærligt mærket**: "Annonce" på affiliatebokse, `sponsored nofollow`, kommissions-erklæring, og den lovpligtige "Det koster penge at låne penge"-advarsel ved kredit (`AffiliateBox.tsx`).
3. **Privatliv er genuinely god**: beregninger kører lokalt; adresser i rute-beregneren sender kun koordinater til `/api/rute` (kommentar `RuteAfstand.tsx:3-5`); delingslinks lægger input i URL'en (lokal beregning, intet gemmes); chat-assistenten (`BeregnerAssistent.tsx`) er ren lokal søgning — ingen fetch.
4. **Kilder og verificeringsdatoer i koden** (`verifiedAt` i `satser-2026.ts`) — og disclaimers på siderne ("vejledende", BMI læge-advarsel).
5. **Ingen newsletter-formular er i brug** på siderne (`NewsletterSignup` findes som komponent men bruges ikke) — ingen GDPR-fælder ved tilmelding.

### Problemer (bevis, alvor, fix)
1. **P2 — Ingen synlig "senest opdateret"-dato på beregnersiderne.** grep finder ingen "sidst opdateret" i `page.tsx`/FAQ; blog har bevidst `dateModified: null`. For et site der lever af årlige satser, og hvor jeg som læser skal kunne stole på tallene, mangler opdateringsdatoen på selve siden. *Fix:* vis "Satser for 2026 — verificeret september 2026" pr. side, trukket fra `verifiedAt` i `satser-2026.ts`.
2. **P2 — Ingen navngiven ansvarlig udgiver/CVR på `/om`** — kun en kontakt-mail; footeren nævner søstersitet "Mahoje"/timetrack.dk. *Fix:* tilføj virksomhedsnavn + CVR på /om (lovpligtigt for danske sites efter e-handelsloven/medieansvarsloven praksis).
3. **P3 — Nogle satser har kun sekundær kilde, og det står kun i kodekommentarer** (rentefradrag-procenter via borgerhaandbog; håndværkerloft da skat.dk var nede). *Fix:* vis "vejledende — kilde: Skat.dk/borgerhaandbogen" på selve siden, som I allerede gør på boligstøtte.
4. **P3 — Cookiebanner: "Accepter" er tydeligt primær (blå fyldt), "Afvis" sekundær** — acceptabelt, men banneret tvinger et valg over indhold (223 px på mobil). Ingen "kun nødvendige"-knap, hvilket er fint da I kører cookiefrit uden accept. *Fix:* kompakt banner; behold afvisning lige så let som accept (er den næsten).
5. **P3 — Blogartikler uden forfatter og dato i schema** (datePublished mangler) — for gennemsigtighed tilføj forfatter/"redaktionen" + udgivelsesdato.

---

## Hvor personaerne er uenige

| Spørgsmål | Position A | Position B | Forslag til kompromis |
|---|---|---|---|
| Annoncer vs. rent design | Annonce rådgiver: flere AdSense-placeringer på top-sider (bmi, procent, moms) | Designer: luftigt, reklamefrit layout — "AI-skabelon-look" skal væk, ikke fyldes med annoncer | Max én annonce pr. skærm på mobil, altid i reserveret container (min-h, CLS≈0 — målt at dagens løsning allerede gør dette); ingen sticky anchors |
| Resultatets placering på mobil | Sara/Bent: resultatet skal ses med det samme (sticky eller øverst) | Designer/tech lead: bevar "input → resultat"-flowet, det er logisk | Aktiver den allerede byggede `ScrollToResult` (i dag død kode) + sticky resultat-bar efter første beregning — ikke en total ombytning |
| Interne links på mobil | SEO: flere relaterede links højt på siden (1,22 sider/besøg) | Journalist: undgå "link-farm"-look | Kompakt "Relaterede beregnere"-række lige efter resultatet; resten nederst som i dag |
| Årstal i titler | SEO: "2026" i titler giver aktualitet nu | Revisor: fra 1/1-2027 er "2026" stale og kolliderer med footerens auto-år | Udled årstal fra sats-objektet; fjern årstal fra dynamiske titler (dage-til) helt |
| Cookiebanner | Annonce: kompakt = flere accepts = flere annoncer | Journalist: tydeligt, ikke skjult, ligeværdige knapper | Kompakt banner med ligeværdige knapper; ingen indhold bag før valg på mobil |

## Samlet top 20 (prioriteret efter effekt pr. indsats — mobil først)

1. **P1** Kompakt cookiebanner på mobil — i dag dækker det første inputfelt (målt 223 px, `covered=true` på /bmi ved 390×844). Effekt: alle sider, alle mobilbrugere.
2. **P1** Vis resultat uden scroll på mobil — resultat ligger top 1010-1343 px ved fold 844 (BMI/SU/tidsberegner/forbrugslaan/brutto-netto/kvadratmeter/rentefradrag). Aktiver `ScrollToResult` eller sticky resultat-bar.
3. **P1** Fix hydrationsfejl `React #418` på `/tidsberegner` og `/procent` (alle viewports; sandsynligvis `new Date()` i SSR, fx `KlokkenIHub.tsx:177`).
4. **P1** Fix vandret overflow: `/kvadratmeter` (scrollW 438) og `/boligstoette` (498) ved 390/360; **alle** sider ved 150 % tekstzoom (header right=442) — WCAG 1.4.10.
5. **P2** `inputMode="decimal"` på alle talfelter + parse af dansk komma i `InputField.handleChange` (`parseFloat("82,5")` → 82 i dag).
6. **P2** Touch targets: range 9 px og checkbox 17 px → mindst 24 px (WCAG 2.5.8); udvid `globals.css` pointer:coarse-reglen.
7. **P2** CLS 0,27/0,43 på `/su` (SECTION.mt-12 flytter sig ved ~300-430 ms) — reserver plads for client-indhold over RelatedCalculators.
8. **P2** Tabeller på mobil: scrollW 394-1273 på 8 sider ved 390 px — fælles `ResponsiveTable` i ægte scroll-containere.
9. **P2** 2027-rollover-plan: 3.011 hårdkodede "2026" vs 62 filer med `satser-2026.ts`; årled i footer auto (`Footer.tsx:27`) — udled årstal fra sats-objektet.
10. **P2** SEO: fast title på dage-til-sider (i dag "…1. december? 3 dage" skifter dagligt); flyt relaterede beregnere op på mobil; noindex/berig thin dage-til (528 ord).
11. **P2** Revisor: primærkilde på rentefradrag-procenter (33,6/25,6) og håndværker/service-loft (i dag borgerhaandbog, skat.dk var nede); ret tvetydig kommentar i `SKATTEFRADRAG_2026`.
12. **P2** ÅOP på `/forbrugslaan`: beregnes uden gebyrer samtidig med tekst "inkluderer alle gebyrer"; to beregnere på samme side med forskellige ydelse.
13. **P3** Fjern/aktiver død kode: `ScrollToResult` ubrugt; udtræk fælles `CalculatorShell`/`ResultCard` (48 tabelfiler, duplikerede labels pr. beregner).
14. **P3** Theme flash: flyt tema-init til inline script i `<head>` (der er allerede ét inline script i `layout.tsx`).
15. **P3** Kontrast: `text-gray-400` enheder/placeholders ≈ 2,8:1 — op på ≥ 4,5:1.
16. **P3** Chat-FAB overlapper cookiebanner — flyt mens banner vises.
17. **P3** Blog: title "Blog - Guides og tips" → konkret; tilføj datePublished/forfatter; fix 4 px overflow på a360.
18. **P3** Ved AdSense-aktivering: behold reserveret plads; overvej én in-article på top 5 sider; dokumenter NPA/CMP-valg; hold annoncer væk fra thin pages.
19. **P3** `/om`: tilføj virksomhedsnavn + CVR; vis "senest verificeret" pr. beregnerside fra `verifiedAt`.
20. **P3** Performance er allerede god (LCP 0,2-0,7 s, CLS≈0 de fleste steder) — behold `dynamic()` på beregnere, font preload, self-hosted analytics; overvej at droppe ét af de to analytics-scripts.

## Hvad du IKKE bør røre (det der virker)

- **`src/lib/satser-2026.ts`-modellen**: én kilde + kilde-URL + `verifiedAt` + tests. Byg 2027 videre på samme struktur — det er jeres bedste aktiv.
- **Consent-gated AdSense-loader** (`AdBanner.tsx`): script først efter samtykke, NPA, reload ved tilbagetrækning, reserveret `min-h` — CLS-venligt og policy-compliant.
- **AffiliateBox-mærkningen**: "Annonce" + `sponsored nofollow` + kommissions-erklæring + "Det koster penge at låne penge" ved kredit — behold præcis som det er.
- **Lokal beregning + URL-deling** og den lokale chat-assistent (ingen netværk) — det er både GDPR-venligt og et salgsargument.
- **Sitemap-strategien** med `lastModified` kun på dynamiske sider (`sitemap.ts`) og robots `max-snippet: -1`.
- **44 px touch targets på knapper/inputs ved touch** (`globals.css`) — behold, udvid til range/checkbox.
- **`dynamic()`-import af beregnere** og font-preload — det giver de målte LCP 0,2-0,7 s.
- **Schema-setup** (Calculator/FAQ/Breadcrumb/Organization/WebSite), breadcrumbs og præcis én H1 pr. side.
- **Print styles** og `SkipLink`/combobox-ARIA — solidt a11y-fundament.
- **Dato/dage-til-beregningerne pr. request** (dynamiske tal er korrekte) — men lås titlerne (punkt 10).
