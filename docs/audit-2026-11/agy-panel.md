# Uvildigt personapanel: minberegner.dk (kode + live-site, mobil først)

**Gennemgangsdato:** 28. november 2026  
**Datagrundlag:** Kodebase (`~/dev/audit-minb`, Next.js 16.4.5, React 19, Tailwind CSS v4), fullpage-skærmbilleder (`~/dev/audit-minb-shots/`), samt interaktiv Playwright-test på live-sitet `https://minberegner.dk` ved 390×844 (iPhone), 360×800 (lille Android), 390×844 med 150 % tekstzoom og 1440×900 (desktop).  
**Kontekst:** ~10.000 besøgende/30 dage, 6.163 klik / 1,2 mio. visninger (CTR 0,5 %), 1,22 sidevisninger/besøg. Mål: løft af layout/UX/UI (mobil først), 2027-klargøring af satser, samt klargøring til Google AdSense.

---

## 1. Sara, 34 år, på barsel — iPhone (390×844), én hånd, 90 sekunders pause

*"Babyen sover måske ti minutter endnu. Jeg skal bare lige tjekke, hvad jeg får i barselsdagpenge, om min veninde kan få boligstøtte, og hvor meget SU man må tjene ved siden af. Hvis jeg skal scrolle tre kilometer eller kæmpe med en pop-up, lukker jeg fanen."*

### Hvad der virker godt
1. **Ingen login-mur eller e-mail-fiske-formular:** Jeg kan gå direkte ind på `/barselsdagpenge`, `/su` og `/boligstoette` og taste tal uden at oprette bruger eller opgive navn/e-mail.
2. **Øjeblikkelig opdatering uden "Beregn"-knap på de nyere beregnere:** På `/forbrugslaan`, `/brutto-netto` og `/su` opdateres tallene live, mens jeg taster eller trykker på knapperne (`BruttoNettoBeregner.tsx`, `SUBeregner.tsx`).
3. **Nyttig barselsfordeling og arbejdsgiver-løn-afkrydsning:** På `/barselsdagpenge` (`BarselBeregner.tsx:44-66`) kan jeg faktisk krydse af, at arbejdsgiver betaler løn i fx 14 uger, og se gennemsnittet hen over hele barslen — det mangler på mange andre danske beregnere.
4. **Del- og kopiér-knapper ved resultatet:** Når jeg endelig når ned til svaret, kan jeg med ét tryk kopiere tallet eller sende et delelink til min kæreste (`ShareCalculation.tsx`, `CopyResultButton.tsx`).

### Konkrete problemer

1. **[P1] Cookiebanneret og chat-boblen kolliderer og æder bunden af skærmen — og banneret burde slet ikke være der**
   - **Bevis:** Live test på `https://minberegner.dk/barselsdagpenge`, `/su`, `/boligstoette`, `/rentefradrag` (390×844, light og dark) + skærmbillederne `mobil-light-barselsdagpenge.png`, `mobil-light-su.png`, `mobil-light-boligstoette.png`. Cookiebanneret (`CookieConsent.tsx:78`) er `fixed inset-x-0 bottom-0 z-50` og fylder **223 px i højden** (`top: 621, bottom: 844`, dvs. 26,4 % af iPhone-skærmen). Samtidig sidder den blå chat-boble (`BeregnerAssistent.tsx:146`, `fixed bottom-6 right-6 z-50`) i præcis samme lag (`top: 759, left: 305, right: 365, bottom: 819`) oven i nederste højre hjørne af cookiebanneret! Og værst: sitet har slet ikke AdSense slået til endnu, og de her sider er ikke engang blandt de 4 sider i `ADSENSE_PAGES` (`src/lib/ads.ts:1-6`).
   - **Rettelse:** Vis **kun** samtykkebanner på sider hvor annoncecookies faktisk kan sættes (eller først når en rigtig CMP + AdSense er aktiv). Fjern den flydende chat-boble på mobil helt (put søgning i headeren i stedet) eller giv den `bottom` over banneret / skjul den mens banneret er synligt.

2. **[P1] På `/boligstoette`, `/su` og `/barselsdagpenge` ser man ikke engang inputfelterne eller svaret uden at scrolle langt**
   - **Bevis:** Live måling ved 390×844 (efter afvisning af cookiebanner):
     - `/boligstoette`: Første inputfelt (`#husleje`) starter ved **`top: 1.126 px`** (282 px *under* bunden af skærmen!), fordi brødkrumme + 4-linjers H1 + 6-linjers intro + en stor blå boks til Udbetaling Danmark + en grå boks om "Påkrævede felter" spiser hele første skærm (`mobil-light-boligstoette.png`). 8. inputfelt (`#areal`) ligger helt nede på `2.520 px`.
     - `/su`: Første tekst/talfelt starter ved **`top: 1.047 px`**.
     - `/barselsdagpenge`: Lønfeltet starter først ved **`top: 736 px`** (skjult bag cookiebanneret ved ankomst), og resultatet (`"Estimeret barselsdagpenge"`) ligger helt nede på **`top: 1.276 px`**.
     - `/brutto-netto`: Input ved `559 px`, resultat (`45.547 kr./md`) ved **`top: 1.010 px`** (`visibleIn844: false`).
     - Ironisk nok har koden allerede en komponent `ScrollToResult` (`src/components/ui/ScrollToResult.tsx:16-63`), men den bruges på **0 ud af 164 sider**!
   - **Rettelse:** Stram toppen markant på mobil (kort 1-2 linjers H1, max 1 linjes undertekst, flyt Udbetaling Danmark-henvisningen til under resultatet). Indfør en fast, slank resultat-bjælke i bunden på mobil (fx `"Estimat: 5.085 kr./uge • Se detaljer ↓"`) eller aktivér `ScrollToResult` på alle lange beregnere.

3. **[P1] `/barselsdagpenge` og `/rentefradrag` åbner med et tomt resultatfelt — du aner ikke hvad du får før du har tastet og scrollet**
   - **Bevis:** `BarselBeregner.tsx:182` (`useState<string>('')`) + `desktop-light-barselsdagpenge.png` viser en kæmpe tom blå boks med teksten *"Indtast din månedsløn for at se beregningen"*. Samme mønster på `RentefradragBeregner.tsx:24` (`annualInterest: ''`). Modsat forudfylder `/brutto-netto` (`25000`), `/su` (`5000`) og `/forbrugslaan` (`100000`) med et meningsfuldt eksempel, så man med det samme forstår beregneren.
   - **Rettelse:** Forudfyld alle beregnere med et realistisk dansk standardeksempel (fx `35000` kr. på `/barselsdagpenge`, `50000` kr. på `/rentefradrag`) og markér feltet let ved fokus, så man kan overskrive med ét tastetryk.

4. **[P2] Forkert mobiltastatur på 211 ud af 291 talfelter — manglende `inputMode`**
   - **Bevis:** Kodegennemgang af samtlige 167 beregnerkomponenter: **291 `<input type="number">`**, heraf **211 uden `inputMode`**. Bekræftet live på 390×844 på `/su` (`mode: null`), `/boligstoette` (`mode: null` på alle 4 talfelter), `/brutto-netto` (`mode: null`), `/rentefradrag` (`mode: null`), `/bmi` (`mode: null`), `/kvadratmeter` (`mode: null`) og `/forbrugslaan` (`mode: null`). Selv den delte `src/components/InputField.tsx:149,182` mangler `inputMode`! På iOS Safari åbner `type="number"` uden `inputMode="decimal"` det trælse tal+symbol-tastatur i stedet for det store rene numeriske tastatur.
   - **Rettelse:** Skift til `type="text" inputMode="decimal"` (eller `inputMode="numeric"` til heltal) med dansk komma-parsing i en fælles `NumberInput`-komponent og udrul på alle beregnere.

5. **[P2] Umulige tommelfinger-slidere og bittesmå afkrydsningsfelter på mobil**
   - **Bevis:** Live-måling ved 390×844:
     - `/barselsdagpenge`: De to `<input type="range">` slidere (Overdragelse og Planlagte ugers orlov) måler kun **9 px i højden** (`w: 279, h: 9`), og `globals.css:111-125` har glemt `input[type="range"]`, `input[type="checkbox"]` og `input[type="radio"]` i sin 44 px touch-regel! Med én tommelfinger rammer man ved siden af eller scroller siden.
     - `/su`: Checkboxes (`harBarnUnder18`, `erEnligForsorger` m.fl.) måler **17×17 px** (`SUBeregner.tsx`, målt live `w: 17, h: 17`).
     - `/tidsberegner`: Checkboxes/radios måler **21×21 px**.
   - **Rettelse:** Giv checkboxes/radios hele række-kort som klikflade (min. 48 px høj) og tilføj `- / +`-steppere ved siden af slidere samt en 44 px touch-padding på range-thumbs.

6. **[P2] Tre stablede reklamebokse midt i `/barselsdagpenge` skubber informationen væk**
   - **Bevis:** `BarselBeregner.tsx:657-679` og live 390×844: Lige under orlovsfordelingen ligger **tre** blårammede `AffiliateBox`-kort i træk: ASE A-kasse (`top: 2.932 px`), Babysam (`top: 3.375 px`) og Findforsikring.dk — alle tre med grønt `"Populær"`-badge. På mobilen skal jeg scrolle gennem over 1.200 px reklame for at komme ned til forklaringen af reglerne og FAQ'en.
   - **Rettelse:** Højst én kontekstuel partnerboks pr. beregner (og aldrig tre i streg inde i selve beregnerkomponenten).

7. **[P2] Ingen søgning i topbaren — jeg sidder fast når jeg lander fra Google på en underside**
   - **Bevis:** `Header.tsx:160-200` har kun logo, temaskift-ikon og hamburger-menu. `SearchBar` (`SearchBar.tsx`) findes **kun** på forsiden (`src/app/page.tsx:100`). Hvis jeg lander på `/barselsdagpenge` fra Google og derefter vil finde "børnepenge" eller "boligstøtte", skal jeg åbne hamburger-menuen, gætte rigtig kategori (hvor "Hundeår" sjovt nok ligger under "Bolig" i `navigation.ts:53`!), eller scrolle 16.000 px til bunden.
   - **Rettelse:** Sæt en søgeknap (forstørrelsesglas) i headeren på mobil (og søgefelt/modal på desktop) samt en kompakt 3-links bjælke *"Næste skridt"* lige under resultatet (fx fra `/barselsdagpenge` -> `Barselsplanlægger`, `Børnepenge`, `Boligstøtte`).

8. **[P3] Afklippede placeholders på `/rentefradrag` på 390 px mobil**
   - **Bevis:** `mobil-light-rentefradrag.png` + `RentefradragBeregner.tsx:180-198,223-231`. Feltet for årlig rente er presset ind ved siden af et `w-1/3` navnefelt (`Boliglån`), så placeholderen klippes midt i ordet: `"Årlig rente (k   kr"` og i renteindtægtsfeltet `"F.eks. renter fra opspari  kr"`.
   - **Rettelse:** Stabl lånenavn og rentebeløb (eller skjul lånenavn bag "Tilføj navn") på mobil, og forkort placeholders til `"0"` / `"fx 50.000"`.


---

## 2. Bent, 71 år, pensionist — Android (360×800) med stor skrift (150 % tekstzoom)

*"Jeg har sat skriften op på min Samsung, så jeg kan læse den uden lup. Jeg stoler ikke på tilfældige hjemmesider om skat, pension og boligstøtte — jeg vil kunne se, hvem der står bag, og knapperne skal virke, når jeg trykker på dem."*

### Hvad der virker godt
1. **Generelt roligt grunddesign i lys tilstand uden blinkende pop-ups:** Ingen nyhedsbrevs-modaler, ingen auto-afspillende videoer og en rimelig grundskriftstørrelse (`17px` / `line-height: 1.65` i `globals.css:87-98`).
2. **Ærlig henvisning til Udbetaling Danmark på `/boligstoette`:** Det er betryggende, at boligstøttesiden eksplicit kalder tallene vejledende og linker videre til `boligstoette.dk` (`satser-2026.ts:220-221`).
3. **Kildeangivelser i bunden af enkelte beregnere:** På `/barselsdagpenge` og `/su` henvises der konkret til `borger.dk` og `su.dk`, hvilket gør det muligt at dobbelttjekke tallene.
4. **Udskriftsvenlig CSS (`@media print`):** Hvis jeg vil printe en beregning til banken eller min revisor, har `globals.css:349-502` faktisk dedikerede print-regler, der gemmer menuer og cookiebanner.

### Konkrete problemer

1. **[P1] Sitet ignorerer min telefons skriftstørrelse på grund af låst `html { font-size: 17px }`**
   - **Bevis:** `src/app/globals.css:87-90`: `html { font-size: 17px; }` (bekræftet live: `computedHtmlFont: "17px"`). Når en ældre Android- eller iOS-bruger skruer systemets/browserens standardskrift op fra 16 px til 24 px (150 %), tilsidesætter en fast pixel-værdi på `html` brugerens præference fuldstændigt — `1rem` forbliver låst til 17 px.
   - **Rettelse:** Udskift `font-size: 17px` med `font-size: 106.25%` (eller `1rem`), så `1rem` skalerer proportionalt med brugerens OS-/browser-skriftstørrelse.

2. **[P1] Ved 150 % tekstzoom skubbes hamburger-menuen ud over skærmkanten og kan IKKE klikkes — og menuskuffen dækker headeren**
   - **Bevis:** Live Playwright-test ved 390×844 med 150 % tekstzoom (`25.5px` rod-skrift) på `/`:
     - Logoet `MinBeregner` vokser til `w: 282 px` (`left: 26, right: 308`).
     - Menu-knappen (`button[aria-label="Toggle menu"]`) skubbes helt ud til **`left: 378, right: 442`** (52 px uden for den 390 px brede skærm!), og `ThemeToggle`-knappen overlapper dens klikflade, så Playwright ramte en 30-sekunders timeout med fejlen: `<button aria-label="Skift tema"> intercepts pointer events`.
     - Selv når menuen tvinges åben via JS, vokser headeren til `height: 103 px`, mens mobilskuffen (`Header.tsx:94`) har hårdkodet `top-[65px]` — så menuen **overlapper headeren med 38 px** (`headerBottom: 103, drawerTop: 65`) og skjuler luk-krydset!
   - **Rettelse:** Giv logoet `min-w-0 truncate` og en `clamp()`-størrelse (`text-[clamp(1.1rem,4vw,1.35rem)]`), fjern `top-[65px]` og placer i stedet mobilskuffen relativt/via `top-full` inde i den sticky `<header>` eller via CSS-variabel for header-højde.

3. **[P1] På en smal Android (360×800) klippes "Spørg om din økonomi"-panelet 24 px ud over venstre skærmkant**
   - **Bevis:** `src/components/BeregnerAssistent.tsx:157`: `fixed bottom-6 right-6 z-50 w-[360px] max-h-[500px]`. Live-test på `https://minberegner.dk/procent` ved 360×800 efter klik på den blå chat-boble: panelet måler `left: -24, right: 336, width: 360` (`clippedLeftPx: 25`). Venstre side af overskriften, spørgsmålene og tekstfeltet er skåret af skærmen!
   - **Rettelse:** Brug `inset-x-3 bottom-3 sm:left-auto sm:right-6 sm:w-[360px]` (eller `w-[min(360px,calc(100vw-1.5rem))]`), og luk med Escape samt klik udenfor.

4. **[P1] I mørk tilstand (som mange svagsynede bruger mod blænding) er overskrifter og formularfelter usynlige**
   - **Bevis:** Skærmbillederne `mobil-dark-barselsdagpenge.png` og `mobil-dark-forbrugslaan.png` + kodegennemgang:
     - På **7 sider** (`barselsdagpenge`, `rentefradrag`, `dagpenge`, `efterloen`, `aldersopsparing`, `renteprognose`, `boligsikring`) har `<h1>` klassen `text-gray-900` uden `dark:text-white` (fx `src/app/barselsdagpenge/page.tsx:65`, `src/app/efterloen/page.tsx:42`). Resultat: mørkegrå skrift (`#111827`) på næsten sort baggrund (`#030712`, kontrast ~1,08:1 — helt ulæseligt!).
     - På **11 sider** (`forbrugslaan/page.tsx:48`, `moms/page.tsx:147`, `laaneberegner/page.tsx:47`, `tidsberegner/page.tsx:243,258`, `kvadratmeter/page.tsx:76`, `alder/page.tsx:124`, `braendstof/page.tsx:122`, `husleje/page.tsx:54`, `tidszone/page.tsx:449`, `timepris/page.tsx:44`, `valuta/page.tsx:49`) mangler selve beregnerkortet `dark:bg-gray-800` og forbliver kridhvidt (`bg-white`), mens felt-etiketterne inde i kortet bliver lysegrå (`dark:text-gray-200`) **oven på hvid baggrund** (~1,2:1 kontrast — man kan ikke læse, hvad felterne hedder!).
   - **Rettelse:** Fjern alle side-specifikke `bg-white` og `text-gray-900` wrappers og brug én fælles `<CalculatorPageLayout>` med semantiske tokens (`bg-surface`, `text-foreground`).

5. **[P2] Tabeller løber ud over skærmen på 360 px mobil og ved 150 % tekstzoom — uden advarsel om at man kan scrolle sidelæns**
   - **Bevis:** Live-test ved 360×800 og 390×844 (150 % zoom):
     - `/tidsberegner`: Tabel 1 måler `408 px` bred (stikker ud over 360 px og 390 px viewport; ved 150 % zoom `right: 676 px`). Tabeller 2–6 har `scrollW` op til `803 px`.
     - `/boligstoette`: Formuetabellen måler `481 px` bred (ved 150 % zoom `right: 748 px`).
     - `/forbrugslaan`: Sammenlignings- og amortiseringstabellerne er `364–447 px` (ved 150 % zoom op til `735 px`).
     - `/barselsdagpenge`: Tre tabeller har `scrollW` på `765 px`, `772 px` og **`1.273 px`** (`parentOverflowX: visible`, kun `.prose table` scroller uden nogen visuel scroll-indikator).
   - **Rettelse:** Ombyg 2-3-kolonners nøgletabeller til stablede nøgle/værdi-kort på mobil (`< 640px`), og giv brede datatabeller en synlig wrapper med skygge-fade i højre kant og teksten *"Swipe til siden for flere kolonner →"*.

6. **[P2] Jeg kan ikke finde ud af, hvem der driver siden — og der står ikke engang en fysisk adresse eller et navn på `/om`**
   - **Bevis:** `src/app/om/page.tsx:39-170`: Siden indeholder kun e-mailen `kontakt@minberegner.dk` og en nørdet liste med "Next.js 15 med React 19 / TypeScript / Tailwind CSS". Der står **intet firmanavn, intet CVR-nummer, ingen redaktør, ingen telefon eller adresse**. Det får en skeptisk pensionist til at tænke, om siden er en udenlandsk svindelside.
   - **Rettelse:** Tilføj en tydelig kolofon på `/om` (og i footeren) med virksomhedsnavn, CVR-nummer, redaktørnavn, opdateringsproces og hvordan siden finansieres.

7. **[P2] Temaskift-knappen viser en computerskærm (Monitor-ikon) og kræver op til 3 tryk uden tekst — uforståeligt for mig**
   - **Bevis:** `src/components/ThemeToggle.tsx:19-40` + alle mobil-skærmbilleder. Ikonet ved siden af menuen er en lille computerskærm (`<Monitor />`, bredde kun `38 px`), som skifter cyklisk mellem `system -> light -> dark` uden tekstlabel. Som almindelig bruger på mobil aner jeg ikke, at en computerskærm betyder "Skift lys/mørk tilstand".
   - **Rettelse:** Brug et klart sol/måne-ikon med synlig tekst i mobilmenuen ("Mørk tilstand: Fra/Til") i stedet for et kryptisk skærm-ikon i headeren på mobil (hvilket også frigiver plads, så headeren ikke kolliderer ved 150 % zoom!).

8. **[P3] Skrivefejl, engelsk skærmlæser-tekst og amerikanske dato-/tidsformater forvirrer tilliden**
   - **Bevis:**
     - `mobil-light-dato.png`: Datoinput viser `11/28/2026` og `12/28/2026` (browserens native `<input type="date">` følger OS-locale, ikke dansk DD-MM-ÅÅÅÅ uden klar hjælpetekst).
     - `mobil-light-tidsberegner.png`: Tidspunkt viser `09:00 AM` og `mm/dd/yyyy`.
     - `Header.tsx:88`: `aria-label="Toggle menu"` (engelsk på dansk site).
     - `RentefradragBeregner.tsx:147`: `"Civil status"` i stedet for `"Civilstand"`.
     - `categories.ts:123` og `footer-data.ts:95`: `"Bil Værdtab"` (stavefejl for "Værditab").
     - `ejendomsvaerdiskat.ts:57`: `"Ballrup"` (stavefejl for "Ballerup").
   - **Rettelse:** Ret alle stavefejl og engelske labels (`aria-label="Åbn menu"`), og overvej danske dato-/tidsfelter med tydeligt format-hint på `/dato` og `/tidsberegner`.


---

## 3. Senior UX/UI-designer

*"Sitet ligner desværre klassisk 'Tailwind-standard + AI-genereret SaaS-skabelon', der har fået klistret 130+ beregnere på i tre forskellige designgenerationer uden et håndhævet designsystem. Flere sider er helt i stykker i dark mode, og den visuelle rytme på mobil er direkte udmattende."*

### Hvad der virker godt
1. **`LaaneplanBeregner` på `/forbrugslaan` (i light mode) er et stærkt layout-mønster:** `desktop-light-forbrugslaan.png` viser en ren 2-spaltet arkitektur med stram form-rytme til venstre, stort øjeblikkeligt nøgletal (`2.076 kr.`) og tydelig opgørelse til højre, plus en overskuelig sammenligningstabel mellem annuitets- og serielån.
2. **Genkendeligt ikon-sprog fra Lucide:** Konsistent `strokeWidth={1.75}` i `src/components/ui/icons.tsx:3` giver et pænt, afdæmpet stregudtryk i stedet for blandede emoji-ikoner.
3. **Fin brødkrummestruktur og klar kategori-farvekodning i `src/lib/icons.ts:110-136`:** Idéen om at give Økonomi, Bolig, Sundhed og Familie egne farveaccenter er fornuftig (den er bare ikke ført konsekvent igennem i kortene).

### Konkrete problemer

1. **[P1] Dark mode er systematisk ødelagt på tværs af centrale sider (ulæselige H1'er, kridhvide bokse og sort-på-sort tekst)**
   - **Bevis:**
     - **7 beregnersider** har `text-gray-900` på `<h1>` uden `dark:text-white` (`barselsdagpenge/page.tsx:65`, `rentefradrag/page.tsx:66`, `dagpenge/page.tsx:45`, `efterloen/page.tsx:42`, `aldersopsparing/page.tsx:46`, `renteprognose/page.tsx:59`, `boligsikring/page.tsx:42`). Se `mobil-dark-barselsdagpenge.png` — overskriften er næsten sort på `#030712`.
     - **11 beregnersider** har `bg-white` uden `dark:bg-gray-800` på selve beregnerkortet (`forbrugslaan/page.tsx:48`, `moms/page.tsx:147`, `laaneberegner/page.tsx:47`, `tidsberegner/page.tsx:243,258`, `kvadratmeter/page.tsx:76`, `alder/page.tsx:124`, `braendstof/page.tsx:122`, `husleje/page.tsx:54`, `tidszone/page.tsx:449`, `timepris/page.tsx:44`, `valuta/page.tsx:49`). Se `mobil-dark-forbrugslaan.png` — labels er lysegrå på hvidt kort!
     - **42 sider** (inkl. `/om/page.tsx:45`, `/forbrugslaan/page.tsx:42`, `/procent/page.tsx:81`) har `text-gray-600` på introteksten uden `dark:text-gray-300` -> ~2,6:1 kontrast i dark mode.
   - **Rettelse:** Definér semantiske Tailwind v4 `@theme` farver (`bg-surface`, `bg-canvas`, `text-ink`, `text-muted`, `border-subtle`) direkte bundet til `:root`/`.dark`-variablerne i `globals.css` (som allerede findes på linje 12-84, men **ikke bruges** i komponenterne!), og fjern alle rå `bg-white`/`text-gray-900`-klasser.

2. **[P1] Tailwind v4 `border`-faldgrube giver hårde sorte 1 px-kanter på inputs, cookiebanner og FAQ i light mode**
   - **Bevis:** I Tailwind CSS v4 er default `border-color` skiftet fra `gray-200` til `currentColor` (`#111827`). Steder med nøgen `border` uden eksplicit `border-gray-*` renderes med kridtsort kant i light mode — tydeligt synligt på:
     - `CookieConsent.tsx:80,96` (`border dark:border-gray-700`) — se den grimme sorte ramme om hele cookiebanneret og "Afvis"-knappen på `mobil-light-su.png`, `mobil-light-boligstoette.png` og `desktop-light-forside.png`.
     - `mobil-light-dato.png` og `mobil-light-tidsberegner.png` (dato-/tidsfelter med sort 1 px kant, mens `BarselBeregner` og `Forbrugslaan` har lys grå kant).
     - `FAQ.tsx:31` (`border dark:border-gray-700`), `RelatedCalculators.tsx:40` (`border dark:border-gray-700`), `MomsBeregner.tsx:263` og `BoligsikringBeregner.tsx:214-229`.
   - **Rettelse:** Tilføj `@layer base { *, ::before, ::after { border-color: var(--color-border); } }` i `globals.css` (Tailwind v4's officielle migrationsmønster) og gennemgå alle inputs for én ensartet border-styling.

3. **[P2] Ingen designsystem-disciplin — tre forskellige beregner-skabeloner lever side om side**
   - **Bevis:** Sammenligning af 5 nøglesider i `src/app/` og skærmbillederne:
     - **Justering:** `/boligstoette` centrerer H1 og introtekst (`mobil-light-boligstoette.png`), mens `/su`, `/barselsdagpenge`, `/forbrugslaan` og `/dato` venstrestiller.
     - **H1-størrelse:** Varierer vilkårligt mellem `31.875px` (`text-3xl` på `/dato`, `/bmi`, `/su`, `/brutto-netto`, `/procent`), `38.25px` (`text-4xl` på `/barselsdagpenge`, `/rentefradrag`, `/boligstoette`, `/forbrugslaan`, `/tidsberegner`) og **`18.0625px`** på `/cookiepolitik` (fordi `globals.css` mangler `.prose h1`, så H1 er *mindre* end H2 på 27,2 px!).
     - **Kort-indpakning:** Nogle sider lægger en ydre hvid boks i `page.tsx` (`forbrugslaan/page.tsx:48`, `kvadratmeter/page.tsx:76`), mens andre lægger kortet inde i beregneren (`RentefradragBeregner.tsx:141`, `BruttoNettoBeregner.tsx:192`), og andre igen har intet kort overhovedet (`SUBeregner.tsx:184`, `BoernepengBeregner.tsx:164`).
     - **Sidebar:** 132 sider har `<Sidebar />`, mens 32 sider (bl.a. `/forbrugslaan`) har ingen sidebar og bruger `max-w-4xl mx-auto` i stedet.
     - **Delte komponenter bliver ignoreret:** `src/components/InputField.tsx` bruges kun i 12 af 167 komponenter; `ScrollToResult.tsx` bruges i 0.
   - **Rettelse:** Byg én obligatorisk `<CalculatorShell>` (fast header-hierarki, fast kort-stil, valgfri sidebar, ensartet resultatzones design, ensartet padding på mobil `p-4 sm:p-6`).

4. **[P2] Stærkt "AI-skabelon-look" på forsiden og ekstrem vertikal træthed (31.204 px høj mobil-forside)**
   - **Bevis:** `src/app/page.tsx:92-144` + `desktop-light-forside.png` + `mobil-dark-forside.png` + Playwright-måling:
     - Forsidens hero bruger det mest klichéfyldte Tailwind-AI-look på nettet: `bg-gradient-to-br from-blue-50 via-white to-indigo-50` + `bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent` + engelsk Title Case (`"Gratis Online Beregnere"`).
     - Alle populære kort har identisk blå `bg-blue-50 text-blue-600` kategori-pille trods regnbuefarvede ikoner, og kortene er så høje i én kolonne på mobil, at forsiden bliver **31.204 px høj (37 iPhone-skærme!)** med 205 links i `<main>` + 66 links i `<footer>`.
   - **Rettelse:** Skift til et redaktionelt, skandinavisk "værktøjs-design" (ren baggrund uden blå/indigo-gradienter, skarp dansk typografi uden Title Case, en kompakt 2-kolonners mobil-grid for top-8 beregnere og foldbare/tab-opdelte kategorier i stedet for at dumpe 133 kort i én uendelig liste).

5. **[P2] Brødkrummen knækker akavet med en løs skråstreg i starten af linje 2 — og `/brutto-netto` putter hele `<title>` i både brødkrumme og H1**
   - **Bevis:** `mobil-dark-brutto-netto.png`, `mobil-light-barselsdagpenge.png`, `mobil-light-su.png`, `mobil-light-boligstoette.png` + `Breadcrumbs.tsx:58-63`: Når sidste element wrapper til ny linje, flytter `/` med ned i starten af linje 2 (`Forside / Familie` / `\n / Barselsdagpenge 2026...`). Og på `/brutto-netto` står der bogstaveligt talt `"Brutto/Netto Beregner 2026 - Fra netto til brutto | MinBeregner.dk"` i både brødkrummen og den 4-linjers H1!
   - **Rettelse:** Brug et kort side-navn (fx `"Brutto/Netto"`, `"Barselsdagpenge"`, `"Boligstøtte"`) i både brødkrumme og H1 — aldrig det fulde SEO `<title>`-tag. Lås brødkrummen til én linje med `truncate` på sidste led og `whitespace-nowrap`.

6. **[P2] Kontrastfejl i design-tokens og footer-tekst (WCAG AA-brud)**
   - **Bevis:**
     - `globals.css:23`: `--color-text-muted: #9ca3af` på hvid `#ffffff` giver kun **2,54:1** (krav: 4,5:1). Bruges bl.a. på input-suffixer (`kr.`, `%`) og hjælpetekst (`text-gray-400` på hvid i `RentefradragBeregner.tsx:197,231`, `BeregnerAssistent.tsx:176,191`).
     - `Footer.tsx:148`: `text-gray-500` (`#6b7280`) på `bg-gray-900` (`#111827`) giver kun **3,9:1** på 12 px tekst.
     - `globals.css:128-131`: `*:focus-visible { outline: 2px solid #2563eb }` bruger hård blå `#2563eb` også i dark mode (`#1f2937` baggrund -> **2,9:1**, under WCAG 2.2 kravet på 3:1).
   - **Rettelse:** Hæv `--color-text-muted` i light mode til `#525866` / `text-gray-600` (>= 5,7:1), skift footer-note til `text-gray-400`, og brug `outline: 2px solid var(--color-primary)` på `*:focus-visible`.

7. **[P3] Ujævn typografi i footer-overskrifter (ikon og tekst er ikke flex-justeret)**
   - **Bevis:** `Footer.tsx:47-49`: `<h4 className="text-white font-medium mb-2"><CategoryIcon name={cat.name} className="h-4 w-4 shrink-0" /> {cat.name}</h4>` — `<h4>` mangler `flex items-center gap-1.5`, så SVG-ikonet er block/inline-forskudt over kategori-navnet.
   - **Rettelse:** Tilføj `flex items-center gap-1.5` på `<h4>` i `Footer.tsx:47`.

8. **[P3] Kønnet farvekodning og inkonsekvent knapstil i beregnerne**
   - **Bevis:** `BarselBeregner.tsx` (se `mobil-light-barselsdagpenge.png`): "Mor"-knappen får pink kant (`border-pink-500`), mens aktive valg i `LaaneplanBeregner` bruger fyldt blå knap (`bg-blue-600 text-white`), og `SUBeregner`/`RentefradragBeregner` bruger lys blå boks med 2 px blå ramme (`border-blue-500 bg-blue-50`).
   - **Rettelse:** Indfør ét ensartet segmented-control / valg-kort-mønster i designsystemet med neutral primærfarve.


---

## 4. Frontend tech lead

*"Der er lagt imponerende meget arbejde i unit-tests i `src/lib/` og server-side rendering, men klient-arkitekturen lider af alvorlige strukturelle fejl: hele app-træet remountes ved hydrering i `ThemeProvider`, enhver simpel beregner loader >800 KB JS på grund af en global 101-ikoners lookup-tabel, og samme URL-state/tracking-boilerplate er copy-pastet over 100 gange."*

### Hvad der virker godt
1. **Stærk testkultur på forretningslogikken:** Co-located Vitest-tests i `src/lib/*.test.ts` og ren adskillelse mellem UI og beregningsfunktioner på nyere moduler (`skattefordeling.ts`, `boligstoette.ts`, `barsel/motor.ts`, `laaneplan.ts`).
2. **Ingen observerede JS-runtime-fejl på tværs af 18 testede live-sider:** 0 `pageerror` og `HTTP 200` på samtlige 18 testede URL'er i Playwright, og god sikkerhedsheader-opsætning i `next.config.ts:4-29` (`HSTS`, `nosniff`, `Permissions-Policy`, `no-referrer` på `/boligstoette`).
3. **Sikkerhedstænkning omkring URL-delestat på `/boligstoette`:** Brug af URL-fragment + `history.state` (`calculation-state-privacy.ts`) for ikke at lække husstandsindkomst i query-strenge til analytics/serverlogs er godt ingeniørarbejde.
4. **`next/font/google` med `display: "swap"` på `Inter`:** Ingen blokerende Google Fonts-CSS eller FOIT (`src/app/layout.tsx:19-23`).

### Konkrete problemer

1. **[P1] `ThemeProvider` afmonterer og genmonterer HELE applikationstræet efter hydrering — plus garanteret FOUC i dark mode**
   - **Bevis:** `src/components/ThemeProvider.tsx:88-101`:
     ```tsx
     if (!mounted) {
       return <div className="min-h-screen bg-gray-50" suppressHydrationWarning>{children}</div>;
     }
     return <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>{children}</ThemeContext.Provider>;
     ```
     Når `mounted` skifter fra `false` til `true` i `useEffect`, ændres rod-elementtypen fra `<div>` til `<ThemeContext.Provider>`. React er derfor **tvunget til at unmounte og remounte samtlige children** (`Header`, `main`, aktiv beregner, `CookieConsent`, `BeregnerAssistent`) på hver eneste sideload! Det forringer INP/TBT, nulstiller brugerinput tastet før hydrering, trigger effekter to gange og blinker hvidt (`bg-gray-50`) i dark mode før `document.documentElement.classList.add("dark")` kører på linje 63.
   - **Rettelse:** Returnér altid `<ThemeContext.Provider>` (uden `if (!mounted)`-branch!), sæt `.dark` med et lille blokerende inline `<script>` i `<head>` før første paint (samme mønster som `calculationStatePrivacyScript` i `layout.tsx:98`), og tilføj `suppressHydrationWarning` på `<html>` (`layout.tsx:96`).

2. **[P1] >800 KB klient-JavaScript på selv en simpel procentberegner på grund af global import af 101 Lucide-ikoner og fuldt beregnerkatalog**
   - **Bevis:** Live netværksmåling i Playwright (390×844):
     - `/`: **757 KB JS** (16 filer), 128 KB CSS, 1.472 KB i alt
     - `/procent`: **808 KB JS** (16 filer)
     - `/barselsdagpenge`: **826 KB JS** (17 filer)
     - `/su`: **823 KB JS** (17 filer)
     Rodårsagen i koden:
     - `src/lib/icons.ts:2-105` importerer statisk **101 ikoner fra `lucide-react`** i én gigantisk lookup-map (`calculatorIcons`), hvilket totalt neutraliserer `optimizePackageImports: ['lucide-react']` i `next.config.ts:43`!
     - Både `Header.tsx:9` (`"use client"`) og `BeregnerAssistent.tsx:7-9` (`"use client"`) ligger i `src/app/layout.tsx:135,147` og importerer `CalcIcon` (-> `src/lib/icons.ts`), `getCalculatorsByLocale` (`calculator-list.ts`, 446 linjer) og `getSearchContent` i **hver eneste sides globale klientbundle**.
   - **Rettelse:** Lazy-load `BeregnerAssistent` (eller fjern den og erstat med en on-demand søgemodal ved klik), brug én letvægts-kategoriikon-map (10 ikoner i stedet for 101) i klient-komponenter, og indlæs søgeindekset fra et statisk `/api/search-index` JSON-kald først når brugeren åbner søgningen.

3. **[P1] Alvorlige WCAG 2.2- og tastaturfejl i navigation, beregnere og modal-lignende overlays**
   - **Bevis:**
     - `Header.tsx:42-50`: Desktop `DropdownMenu` mangler `aria-expanded`, `aria-haspopup`, Escape-lukning og tastaturstyring.
     - `Header.tsx:85-91`: Mobilmenu-knap mangler `aria-expanded={isOpen}`, bruger engelsk `aria-label="Toggle menu"`, og fanger ikke fokus / lukker ikke på Escape.
     - `RentefradragBeregner.tsx:200-205`: Slet-lån-knap har **intet `aria-label`** (kun `<X aria-hidden="true" />` -> WCAG 4.1.2 Name, Role, Value-fejl). Og linje 146/174 bruger `<label>` på non-labelable `<div>` med `role="group"`, mens toggle-knapperne (linje 150-169) mangler `aria-pressed` (samme i `BruttoNettoBeregner.tsx:207-212`).
     - `BeregnerAssistent.tsx:157`: Mangler `role="dialog"`, `aria-modal` og Escape-lukning.
     - `CookieConsent.tsx:78`: Mangler `role="region"` + `aria-label` (eller `role="dialog"`).
     - `globals.css:88` låser `html { font-size: 17px }` (bryder WCAG 1.4.4 Resize Text ved browser-fontskalering), og linje 128-131 hardkoder `#2563eb` focus-ring (under 3:1 kontrast på `bg-gray-800` i dark mode -> WCAG 2.4.11/1.4.11).
   - **Rettelse:** Indfør en tilgængeligheds-tjekliste i tests (fx `vitest-axe`) og ret `Header`, `RentefradragBeregner`, `CookieConsent` og `globals.css`.

4. **[P2] Indbygget CLS-bombe i `AdBanner.tsx`, så snart AdSense slås til**
   - **Bevis:** `src/components/ads/AdBanner.tsx:51,101-104`:
     `const accepted = useSyncExternalStore(subscribeToCookieConsent, hasAdConsent, () => false);`
     `if (!accepted) return null;`
     `return <div className="mx-auto my-8 min-h-[280px] ...">`
     Under SSR returnerer server-snapshottet altid `false` (`null`, 0 px højde). Lige efter hydrering hos enhver tilbagevendende bruger, der har accepteret cookies, skifter `accepted` til `true` og indsætter pludselig en **`280 px + 64 px margin = 344 px`** høj blok midt på siden lige over indholdet! Det giver garanteret rød CLS (>0,25) på mobil.
   - **Rettelse:** Læs samtykke-status fra en letvægts-cookie server-side i `cookies()` (i stedet for kun `localStorage`), så SSR kan reservere `min-h-[280px]` fra første byte — eller placer annoncen i en container med stabil højde/under primær-interaktionen.

5. **[P2] Massiv kode-duplikering på tværs af 100–149 beregnerkomponenter + 3 separate skattemotorer**
   - **Bevis:** Kodebase-scan:
     - `getStateFromUrl` + `hasLoadedUrl` + `useEffect`-mønsteret er copy-pastet i **100** beregnerkomponenter.
     - `initScrollDepthTracking` + 2-sekunders `setTimeout(() => trackCalculation(...))` er copy-pastet i **149** komponenter.
     - Dansk skatteberegning er implementeret **3 forskellige steder** (`src/lib/skattefordeling.ts`, `src/components/LoenBeregner.tsx:96-140`, `src/app/api/v1/loen/route.ts:31-45`) med forskellige default-satser (`25.049` vs `24.94` vs `25.07`) og enslydende regnefejl.
     - `SygedagpengeBeregner.tsx:106-109` og `BoernepengBeregner.tsx:159` har React-fejl: hhv. side-effekt (`trackCalculation`) **inde i `useMemo`** (bryder React 19 purity/StrictMode) og ubrugt `enlig`-state i dependency-arrayet.
   - **Rettelse:** Udtræk et fælles hook `useCalculatorLifecycle(type, state, setState)` (URL-state, reset, scroll-tracking, beregningstracking) og saml al indkomstskat i én testet `src/lib/skattefordeling.ts` (brugt af både UI og `/api/v1/loen`).

6. **[P2] Global CSS-regel `p, li, dd, blockquote { max-width: 70ch }` skaber uforudsete layout-skævheder**
   - **Bevis:** `src/app/globals.css:101-103`. I stedet for kun at begrænse linjelængde inde i `.prose`, rammer reglen **alle** `p` og `li` globalt (inkl. centrerede kort-beskrivelser, `RelatedCalculators`, `Footer`, `AffiliateBox`, `CookieConsent`).
   - **Rettelse:** Flyt `max-width: 70ch` ind under `.prose :where(p, li, dd, blockquote)` så UI-komponenter ikke begrænses utilsigtet.

7. **[P2] `SearchBar` laver fuldt siderefresh (`window.location.href`) ved tastaturvalg i stedet for Next.js client-navigation**
   - **Bevis:** `src/components/SearchBar.tsx:68-70`: `window.location.href = results[activeIndex].href;` — ødelægger SPA-navigation og tvinger en fuld 800 KB JS-genindlæsning ved Enter-tryk.
   - **Rettelse:** Brug `useRouter().push(results[activeIndex].href)` fra `next/navigation`.

8. **[P3] `<Footer />` ligger uden for `<ThemeProvider>` og `<LocaleProvider>` i `layout.tsx`, og to parallelle analytics-scripts kører på hver side**
   - **Bevis:** `src/app/layout.tsx:100-116,132-151`: Både Plausible (`analytics.holstjensen.eu`) og Umami (`stats.mahoje.dk`) indlæses samtidigt på alle sider (dobbelt netværks-overhead + DNS/TLS til to separate domæner). Samtidig er `<Footer />` placeret uden for `<ThemeProvider>`/`<LocaleProvider>`, hvilket gør det skrøbeligt, hvis client-komponenter i footeren (`CookieSettingsButton` m.fl.) nogensinde læser context.
   - **Rettelse:** Beslut dig for ét analytics-værktøj (Plausible *eller* Umami) og flyt `<Footer />` ind i provider-træet.


---

## 5. Statsautoriseret revisor / skatterådgiver

*"Jeg bliver nødt til at være helt kontant: Der er flere direkte lovstridige regnefejl i kerneberegnerne — bl.a. i lønberegningen (beskæftigelsesfradrag trækkes i bundskatten!), sygedagpenge (forkert sats OG forkert 90 %-formel!), børnepenge (aftrapper på husstandsindkomst) og rentefradrag (påstår at kommuneskat ikke påvirker satsen). Derudover er vi 28. november 2026 — 33 dage før 1. januar 2027, hvor Forskudsopgørelsen 2027 allerede er åbnet, og sitet har nul 2027-satser klar, mens footeren automatisk vil lyve 'Opdaterede 2027-satser' ved midnat nytårsaften."*

### Hvad der virker godt
1. **Stærkt forsøg på centralisering og kildehenvisninger i `src/lib/satser-2026.ts`:** På bl.a. `BARSEL_2026`, `SU_2026`, `BOLIGSTOETTE_2026` og `DAGPENGE_2026` er officielle myndigheds-URL'er (`borger.dk`, `su.dk`, `bm.dk`, `retsinformation.dk`) og `verifiedAt`-datoer dokumenteret direkte i koden — det er sjældent godt håndværk for en privat beregnerside.
2. **Korrekte 2026-reformsatser for personskat:** 2026-skattereformens nye fire statsskatte-trin (`bundskat 12,01 %`, `mellemskat 7,5 % over 641.200 kr.`, `topskat 7,5 % over 777.900 kr.`, `toptopskat 5 % over 2.592.700 kr.`) er korrekt indført i `SATSER_2026` (`src/lib/satser-2026.ts:19-25`).
3. **Ærlig afgrænsning på `/boligstoette`:** I stedet for at love en "eksakt" boligstøtte uden at kende boligens eksakte beregningsregler, afgrænser siden sig til standardmaksima og formuegrænser med direkte henvisning til Udbetaling Danmark (`BOLIGSTOETTE_2026`).
4. **Korrekt 2026-sats for det midlertidigt forhøjede kørselsfradrag:** `3,17 kr./km` (25–120 km), `1,59 kr./km` (>120 km) og `3,51 kr./km` (yderkommuner) i `satser-2026.ts:57-59` stemmer for 2026 (men **falder drastisk i 2027**, se punkt 5 nedenfor!).

### Konkrete problemer

1. **[P1] Systematisk fejl i dansk indkomstskat på `/loen-efter-skat`, `/brutto-netto`, `/skatteprocent` og `/api/v1/loen` — giver op til 7.602 kr./år for lav skat!**
   - **Bevis:**
     - `src/lib/skattefordeling.ts:63-65`:
       ```ts
       const beskFradrag = Math.min(indkomstEfterAm * BESK_FRADRAG_PCT, BESK_FRADRAG_MAX);
       const skattepligtig = Math.max(0, indkomstEfterAm - PERSONFRADRAG - beskFradrag);
       const bundSkat = skattepligtig * BUNDSKAT;
       ```
     - Identisk fejl duplikeret i `src/components/LoenBeregner.tsx:108-118` og `src/app/api/v1/loen/route.ts:34-37`!
     - **Fejl A (Personskatteloven § 6):** Beskæftigelsesfradraget er et **ligningsmæssigt fradrag**, som *udelukkende* giver fradrag i kommuneskat (og kirkeskat) — **aldrig i bundskatten**! Ved fuldt beskæftigelsesfradrag (63.300 kr. i 2026) overvurderer beregneren skatteværdien med `63.300 × 12,01 % = 7.602 kr./år` (~**634 kr./md for meget udbetalt**)!
     - **Fejl B (Ligningsloven § 9 J):** Beskæftigelsesfradrag beregnes af **AM-bidragspligtig indkomst (FØR 8 % AM-bidrag)** — ikke af `indkomstEfterAm`! Ved 40.000 kr./md (480.000 kr./år) er det rigtige beskæftigelsesfradrag `480.000 × 12,75 % = 61.200 kr.`, men beregneren regner `441.600 × 12,75 % = 56.304 kr.` (4.896 kr. for lavt fradrag).
     - **Fejl C:** `LoenBeregner.tsx:46,80` har hårdkodet forældet kommuneskat `24,94 %` som default (selvom `SATSER_2026.kommuneskatSnit = 25,049 %` er importeret på linje 19!), mens `/api/v1/loen/route.ts:6` har hårdkodet `25,07 %` og mangler `topTopskat`. Desuden mangler **jobfradrag** (4,5 % over 235.200 kr., maks. 3.100 kr. i 2026) og **ATP-bidrag** (99 kr./md = 1.188 kr./år).
   - **Rettelse:** Ret `skattefordeling.ts` til: (1) `beskFradrag = Math.min(amPligtigIndkomst * pct, max)` (plus jobfradrag), (2) `bundSkat = Math.max(0, indkomstEfterAm - PERSONFRADRAG) * BUNDSKAT`, (3) `kommuneSkat = Math.max(0, indkomstEfterAm - PERSONFRADRAG - ligningsmaessigeFradrag) * komPct`. Lad både `LoenBeregner.tsx` og `/api/v1/loen` kalde samme funktion og opdatér tests.

2. **[P1] `/sygedagpenge` beregner helt forkerte tal: både forældet maks-sats (4.750 kr.) OG forkert 90 %-formel**
   - **Bevis:** `src/components/SygedagpengeBeregner.tsx:15-21, 78-80`:
     - Linje 16: `maxUgeSats: 4750, // Max sygedagpenge pr. uge (2026 estimat)`. **Forkert!** Den officielle maks-sats for sygedagpenge i 2026 er **5.085 kr./uge** (137,43 kr./time) — identisk med `BARSEL_2026.maxWeeklyRate`! En bruger får altså et resultat der er **335 kr./uge (1.450 kr./md!) for lavt**.
     - Linje 18 & 78: `beregningsProcent: 90` — `timeloen * timer * 0.9`. **Forkert lovregel!** Sygedagpenge til lønmodtagere er **ikke** 90 % som a-kasse dagpenge; de udgør **100 % af timelønnen (efter 8 % AM-bidrag)** op til timemaksimum på 137,43 kr./time (Sygedagpengeloven § 47).
     - Desuden gør valget `"selvstaendig"` (linje 27) slet ingenting ved beregningen (beregner stadig 30 dages arbejdsgiverperiode i stedet for 2 ugers egenperiode for selvstændige!).
   - **Rettelse:** Importér maks-satsen fra fælles satsmodul (`5.085 kr./uge` / 2027-sats), ret lønmodtagerformlen til `timeloenEfterAm` op til `maxHourlyRate`, og håndtér selvstændige korrekt (2 ugers egenperiode + årsoverskudskrav).

3. **[P1] `/boernepenge` aftrapper på "Husstandens samlede indkomst" i strid med loven siden 2022 — og "Enlig forsørger"-afkrydsningen virker slet ikke**
   - **Bevis:**
     - `src/components/BoernepengBeregner.tsx:140-142, 210-211`: Koden har selv en kommentar på linje 140 om, at nedsættelsen siden 1. januar 2022 udelukkende beregnes ud fra **egen individuel indkomst** (topskattegrundlag > 961.100 kr. i 2026) — men feltet på linje 211 hedder stadig **`"Husstandens samlede indkomst (årlig)"`**! Et par, der tjener 550.000 kr. hver (1,1 mio. samlet), får fejlagtigt beregnet en aftrapning på **2.778 kr./år**, selvom deres reelle aftrapning er **0 kr.**!
     - `BoernepengBeregner.tsx:35, 159, 231-241`: Checkboxen `Enlig forsørger` (`enlig`) er koblet på `useMemo`'s dependency-array på linje 159, men **bruges aldrig i beregningen eller resultatet** (det er en død knap!).
     - `src/lib/categories.ts:244`: FAQ'en på `/kategori/familie` skriver: `"I 2026 er satserne ca. 4.596 kr/kvartal for 0-2 år, 3.636 kr/kvartal for 3-6 år og 2.862 kr/kvartal for 7-14 år"` — det er **forældede ca. 2022-tal**, næsten 800 kr./kvartal for lavt i forhold til 2026-satserne (`5.370 / 4.248 / 3.342 kr./kvartal`)!
   - **Rettelse:** Omdøb inputfeltet på `/boernepenge` til *"Din egen årlige indkomst (topskattegrundlag)"*, kobl `enlig` til enten fuld andel + evt. ordinært/ekstra børnetilskud (fra `src/lib/barnetilskud.ts`), og lad `categories.ts:244` importere direkte fra `borneungeydelse.ts`.

4. **[P1] `/rentefradrag` påstår direkte usandt, at fradragsværdien ikke afhænger af kommunen — og bruger en uofficiel blog som kilde**
   - **Bevis:**
     - `src/app/rentefradrag/page.tsx:113`: `Fradragsværdien afhænger af beløbsgrænsen — <strong>ikke af din kommune</strong>` (gentaget i `RentefradragBeregner.tsx:344` og `satser-2026.ts:278`).
     - **Juridisk forkert (Personskatteloven § 11):** Negativ nettokapitalindkomst giver skatteværdi svarende til **kommuneskat (+ kirkeskat for medlemmer)** samt et **8 % ekstra nedslag** for de første 50.000 kr. (100.000 kr. for ægtepar). De ~33,6 % og ~25,6 % er altså **landsgennemsnit** (ca. 25,05 % kommuneskat + 0,64 % kirkeskat + evt. 8 %), som i virkeligheden varierer med ~2,6–3,5 pct.-point mellem kommuner (fx Frederiksberg vs. Langeland) og med kirkeskat!
     - Desuden bruger både `RENTEFRADRAG_2026` (`satser-2026.ts:291`) og `SKATTEFRADRAG_2026` (`satser-2026.ts:331-334`) den sekundære hjemmeside `borgerhaandbog.dk` som kilde i stedet for `skm.dk` / `skat.dk` / `retsinformation.dk`.
   - **Rettelse:** Ret teksten på `/rentefradrag` til at forklare, at ~33,6 % / ~25,6 % er landsgennemsnit (kommuneskat + evt. kirkeskat + 8 % kompenserende nedslag), tilbyd valg af kommune fra `kommuner.ts`, og udskift `borgerhaandbog.dk` med primærkilder (`skm.dk` / `skat.dk`).

5. **[P1] Sitet er IKKE klar til 2027 — komplet oversigt over satser og filer der skal opdateres inden 1. januar 2027 (plus automatisk footer-løgn!)**
   - **Bevis:** I dag er det 28. november 2026 (Forskudsopgørelsen 2027 er allerede åben hos Skattestyrelsen).
     - `Footer.tsx:18,31` bruger `const year = new Date().getFullYear()` til teksten `"Opdaterede {year}-satser"`. **Kl. 00:00 den 1. januar 2027 vil footeren automatisk påstå "Opdaterede 2027-satser" på alle 239 sider, mens samtlige beregnere stadig regner med 2026-satser!**
     - **Konkrete offentliggjorte 2027-ændringer, der mangler i koden (særligt kritisk: kørselsfradraget falder kraftigt!):**
       - **Kørselsfradrag (`satser-2026.ts:57-59`):** Falder fra 2026's midlertidige forhøjelse `3,17 / 1,59 / 3,51 kr./km` til **`2,44 / 1,22 / 2,70 kr./km`** i 2027 (en fejl på **+30 %**, hvis den ikke rettes!).
       - **Personskat (`satser-2026.ts:21-30`):** Personfradrag `54.100 -> 55.700 kr.`; beskæftigelsesfradrag maks. `63.300 -> 65.200 kr.`; mellemskat-grænse `641.200 -> 659.900 kr.`; topskat-grænse `777.900 -> 800.500 kr.`; toptopskat-grænse `2.592.700 -> 2.668.200 kr.`.
       - **Aktieskat & ASK (`satser-2026.ts:37,40`):** Progressionsgrænse `79.400 -> 89.600 kr.`; aktiesparekonto-loft `174.200 -> 179.300 kr.`.
       - **Aldersopsparing (`satser-2026.ts:77` & `src/lib/aldersopsparing.ts`):** `9.900 -> 10.200 kr.` (>7 år) og `64.200 -> 66.000 kr.` (≤7 år).
       - **SU (`satser-2026.ts:166,190-191`):** Udeboende `7.426 -> 7.608 kr./md`; fribeløb videregående `20.749 -> 21.351 kr./md`, ungdom `15.297 -> 15.741 kr./md`; forældreindkomstår `2024 -> 2025`.
       - **Folkepension (`src/lib/folkepension.ts:15-23`):** Grundbeløb `7.544 -> 7.729 kr.`, tillæg enlig `8.729 -> 8.943 kr.`, samlevende `4.467 -> 4.576 kr.`.
       - **Øvrige moduler der skal verificeres og opdateres til 2027:** `src/lib/satser-2026.ts` (barselsdagpenge, dagpenge, boligstøtte, arve-/gaveafgift, ratepension, service-/håndværkerfradrag), `src/lib/borneungeydelse.ts`, `src/lib/boernebidrag.ts`, `src/lib/barnetilskud.ts`, `src/lib/boligsikring.ts`, `src/lib/efterloen.ts`, `src/lib/kommuner.ts` (98 kommuners 2027-udskrivningsprocenter), `src/lib/dagpenge-satser.ts`, `src/components/SygedagpengeBeregner.tsx`, `src/lib/brokost.ts` / `oresundsbroen.ts` / `porto.ts`, samt **315 hårdkodede årstal i `src/lib/page-data.ts`**, `src/lib/home-data.ts` (21 forekomster), `src/lib/categories.ts` (16 forekomster), `src/app/brutto-netto/page.tsx:57-58` og **15 blog-indlæg med `-2026-` i slug og titel**.
   - **Rettelse:** Omdøb satslaget til en versionsstyret struktur (`SATSER_AAR = 2027` med evt. årsvælger `2026 / 2027` i hele december–marts pga. årsopgørelse 2026 vs. forskudsopgørelse 2027!), bind footerens årstal til den faktiske `ACTIVE_RATE_YEAR`-konstant i stedet for `new Date().getFullYear()`, og udled alle beløb i `page-data.ts`, `categories.ts` og brødtekst fra satsmodulet.

6. **[P2] Manglende synlig opdateringsdato og kildeliste direkte i toppen/bunden af de fleste skatteberegnere**
   - **Bevis:** `/brutto-netto`, `/loen-efter-skat` og `/rentefradrag` angiver ikke en synlig "Satser verificeret dd.mm.åååå mod skat.dk"-linje i beregnerkortet. På `/om/page.tsx:153` står der globalt `"Seneste danske satser kontrolleret: 24. september 2026"`, hvilket er misvisende når flere moduler har forskellige verificeringsdatoer (og `/sygedagpenge` bygger på et gammelt estimat).
   - **Rettelse:** Vis en standardiseret metadata-fod i bunden af hvert økonomisk beregnerkort: `"Satser: 2027 • Kilde: skat.dk • Kontrolleret: dd.mm.2026"`.


---

## 6. SEO-specialist

*"1,2 millioner visninger og kun 6.163 klik (0,5 % CTR) samt 1,22 sidevisninger/besøg er ikke et trafikproblem — det er et klassisk CTR-, kannibaliserings- og intern-link-problem. I giver bogstaveligt talt svaret væk i `<title>` på jeres største visningssider, I blokerer `/_next/` i `robots.txt`, og I gemmer relaterede beregnere 16.000 px nede i bunden på mobil."*

### Hvad der virker godt
1. **Stærk teknisk grund-SEO på canonical og hreflang:** `src/lib/page-helpers.ts:41-88` udsender rene canonicals og tvær-domæne `hreflang` (`da`, `sv`, `nb`, `x-default`), og `sitemap.ts` har fornuftig `lastmod`-disciplin (kun `lastmod` på sider der faktisk skifter dagligt).
2. **Bred struktureret data-dækning:** Beregnersider udsender `WebApplication`, `FAQPage` og `BreadcrumbList` via `StructuredData.tsx`.
3. **Bred søgeordsmatching med faktiske danske søgeintentioner:** Sitet har ramt en enorm efterspørgsel på dag-til-dag værktøjer (`/dato`, `/tidsberegner`, `/dage-til/*`, `/kvadratmeter`, `/procent`, `/bmi`, `/barselsdagpenge`, `/boligstoette`).

### Konkrete problemer

1. **[P1] `robots.txt` blokerer `/_next/` — Googlebot og AdSense-crawleren afskæres fra CSS og JS!**
   - **Bevis:** `src/app/robots.ts:11` (bekræftet live på `https://minberegner.dk/robots.txt`):
     `Disallow: /_next/`
     Next.js serverer samtlige stylesheets (`/_next/static/css/...`) og JS-chunks (`/_next/static/chunks/...`) under `/_next/static/`. Når `/_next/` er blokeret, kan Googlebot ikke indlæse CSS/JS fuldt ud ved rendering, hvilket skader mobilvenlighedsvurdering, layout-forståelse, og AdSense-godkendelse.
   - **Rettelse:** Fjern `/_next/` fra `disallow` (eller tillad eksplicit `allow: "/_next/static/"` og bloker kun evt. `/_next/data/` hvis relevant — Google anbefaler at lade hele `/_next/static/` være åben).

2. **[P1] Zero-click-selvsabotage og robotagtige regnestykker i `<title>` forklarer den elendige CTR på 0,5 %**
   - **Bevis:** Live `<title>`- og `<meta description>`-udtræk fra Playwright:
     - `/dage-til/1-december` (og hele klyngen af **57 `/dage-til/*`-sider**): `<title>Hvor mange dage er der til 1. december? 3 dage</title>` og meta: `"Der er 3 dage til 1. december. 1. december 2026 er en tirsdag."` — **Svaret står direkte i titlen!** Brugeren får sit svar i SERP på 0,5 sekund og har 0 % grund til at klikke.
     - `/procent` (151.008 visninger, **0,1 % CTR** ifølge kommentar i `calculator-list.ts:423-424`!): `<title>Procentberegner: 10 % af 1.600 kr. = 160 kr.</title>` — ser ud som en tilfældig opgave fra en skolebog i stedet for et hurtigt værktøj.
     - `/dato`: `<title>Beregn dage mellem to datoer: 15. mar–25. sep = 194 dage</title>` + **stavefejl i meta description**: **`"Tæll antal dage mellem to datoer"`** (`"Tæll"` med to l'er!).
     - `/tidsberegner`: `<title>Tidsberegner: 08:30 til 16:45 = 8 t 15 min. Mellem datoer</title>` — klodset, afbrudt telegramstil.
     - `/bmi`: `<title>BMI-beregner for voksne: 75 kg / 1,75² = 24,5</title>` — skræmmer brugere der søger "beregn bmi" med en brøk-formel i stedet for en klar fordel.
     - `/kvadratmeter`: `<title>Kvadratmeterberegner: 5 x 4 m = 20 m²</title>` (kun 37 tegn).
     - `/blog`: `<title>Blog - Guides og tips</title>` (kun 21 tegn, intet domænenavn, ingen søgeord!).
     - `/om`: `<title>Om MinBeregner.dk | MinBeregner.dk</title>` — **dobbelt brandnavn**!
     - `/barselsdagpenge`: Meta description har grammatikfejl: `"Beregn din barselsdagpenge"` ("din" -> "dine").
   - **Rettelse:** A/B-omskriv `<title>` og `<meta description>` på de 20 sider med flest visninger (start med `/procent`, `/moms`, `/dato`, `/tidsberegner`, `/bmi`, `/kvadratmeter`, `/barselsdagpenge`, `/dage-til/*`) til handlingsorienterede, klik-værdige danske titler uden robot-regnestykker (fx `"Procentberegner – Udregn procent, rabat og stigning på 2 sek."` og på `/dage-til/*`: flyt nedtællings-CTA som *"Se uger, arbejdsdage & live nedtælling"* ind i titlen i stedet for bare svaret, hvis målet er klik!).

3. **[P1] Intern linking er næsten usynlig på mobil — direkte årsag til 1,22 sidevisninger/besøg**
   - **Bevis:**
     - `Sidebar.tsx:21`: `<aside className="hidden lg:block ...">` — sidebaren med de 14 populære beregnere er **100 % skjult på mobil** (<1024 px).
     - `RelatedCalculators.tsx:33` placeres **aller-nederst** på sider, der på mobil er **10.072–24.572 px høje** (`/bmi`: 10.072 px, `/kvadratmeter`: 14.260 px, `/su`: 15.958 px, `/barselsdagpenge`: 16.356 px, `/procent`: 16.660 px, `/dato`: 19.114 px, `/tidsberegner`: 24.572 px)! Ingen mobilbruger scroller forbi 2.000 ord tekst og FAQ for at finde 3 relaterede links.
     - Samtidig indeholder `Footer.tsx:44-65` **66 links** på *samtlige* 239 sider, hvilket udvander intern PageRank-styring — og på forsiden er der **205 links i `<main>` + 66 i `<footer>` = 271 links**.
   - **Rettelse:** Indsæt en kompakt **"Næste beregning"-stribe** (3 kontekstuelle chips/kort, fx `/barselsdagpenge` -> `Barselsplanlægger`, `Børnepenge`, `Boligstøtte`) **lige under resultatet** (over SEO-teksten!), og skær footeren ned til 10–15 kategorihubs og nøglesider i stedet for 52 tilfældige beregnere.

4. **[P2] 15 blog-URL'er har `-2026-` bagt ind i selve URL-sluggen — årlig SEO-gæld og redirect-mareridt i 2027**
   - **Bevis:** `src/app/blog/page.tsx:47-215`: Bl.a. `/blog/skat-2026-alt-du-skal-vide`, `/blog/su-2026-satser-og-regler`, `/blog/barsel-2026-regler-og-satser`, `/blog/boernepenge-2026-satser-og-regler`, `/blog/boligstoette-2026-nye-regler`, `/blog/rentefradrag-2026-satser-og-regler`, `/blog/fradrag-2026-komplet-guide`, `/blog/boliglaan-2026-renter-og-afdrag`, `/blog/koeb-af-bolig-2026-omkostninger`, `/blog/boligsalg-2026-guide-til-omkostninger-og-provenu`, `/blog/boernebidrag-2026-satser-og-regler`, `/blog/elpriser-2026-beregn-dit-forbrug`, `/blog/biloekonomi-2026-hvad-koster-det-at-eje-bil`, `/blog/leasing-af-bil-2026-pris-og-guide`, `/blog/maanedsbudget-2026-komplet-guide`. Om 33 dage ser de alle forældede ud i Google-resultaterne.
   - **Rettelse:** Migrér til evergreen URL'er uden årstal (fx `/blog/skat-satser-og-regler`) med permanente `301`-redirects i `next.config.ts`, og behold kun årstallet (`2027`) i `<title>`, H1 og brødtekst, som kan opdateres hvert år uden at tabe link-autoritet.

5. **[P2] Kæmpelange "SEO-tekstvægge" og lækket SEO-metasprog i brødteksten**
   - **Bevis:**
     - `/tidsberegner` har **2.769 ord** (24.572 px høj på mobil), `/dato` har **2.027 ord** (19.114 px), `/procent` har **1.884 ord** (16.660 px).
     - `src/app/procent/page.tsx:118-119`: Teksten siger ordret til læseren: **`"… er et af de største spørgsmål, Google har registreret på denne side."`**! Det er et tydeligt signal om "content written for search engines first" (Googles Helpful Content / Spam-retningslinjer).
     - `/brutto-netto/page.tsx:32` rendrer hele `<title>` inkl. `| MinBeregner.dk` som `<h1>`!
     - `/forbrugslaan/page.tsx:114-144` har tydelig AI-fyldtekst med sprogfejl (`"en specifik aktiv"`, `"Creditforeninger"`, `"din rådighedsbeløb"`, `"renovation af bolig"`).
   - **Rettelse:** Barber brødteksten på simple værktøjssider (`/dato`, `/tidsberegner`, `/procent`, `/kvadratmeter`) ned til 400–700 stramme, nyttige ord (eller fold lange reference-tabeller ind i `<details>`), fjern al "Google har registreret"-metasnak, og ret H1 på `/brutto-netto`.

6. **[P2] Tyndt/programmatisk indhold og potentiel intern kannibalisering i flere klynger**
   - **Bevis:** `sitemap.ts` udsender **239 URL'er**, herunder:
     - **57 `/dage-til/*`-sider** (fx `/dage-til/1-december`: kun 317 ord, næsten identisk skabelon), PLUS `/dato`, `/dage-mellem-datoer`, `/dage-i-aaret`, `/dage-i-maaneden`, `/dage-tilbage-i-aaret`, `/nedtaelling` (overlappende dato-intentioner!).
     - **13 næringsstof-tabeller (`*-i-madvarer`)** der ligger som "beregnere" på et finans-/beregnersite.
     - **Overlappende finans-sider:** `/boligstoette` vs. `/boligsikring`; `/loen-efter-skat` vs. `/brutto-netto` vs. `/skatteprocent`; `/laaneberegner` vs. `/forbrugslaan` vs. `/renteberegner` vs. `/laantype`; `/areal` vs. `/kvadratmeter`.
   - **Rettelse:** Definér én klar primær-intention pr. URL, krydslink tydeligt mellem søstersider ("Søger du X? Brug i stedet Y"), og overvej at samle eller konsolidere de tyndeste ikke-performende sider, så crawl-budget og topical authority koncentreres om kerneberegnerne.

7. **[P3] Svage E-E-A-T-signaler i Schema.org og manglende `SearchAction` på `WebSiteSchema`**
   - **Bevis:** `src/components/StructuredData.tsx:105-120,184-188`: `ArticleSchema` angiver `author: { "@type": "Organization", name: "MinBeregner.dk" }` (ingen navngiven person/redaktør på YMYL-artikler om skat, lån, pension og sundhed), `WebSiteSchema` mangler `SearchAction`, og `/blog` (indekssiden) har hverken `BreadcrumbList` eller `CollectionPage`-schema.
   - **Rettelse:** Tilføj navngiven `Person`-forfatter/faglig reviewer med link til `/om` på YMYL-indlæg og `CollectionPage` + `BreadcrumbList` på `/blog`.


---

## 7. Annonce- / monetiseringsrådgiver

*"I har faktisk lagt et gennemtænkt teknisk fundament med `ads.txt` og en ren samtykkestyring i `AdBanner.tsx` — men strategisk skyder I jer selv i foden på tre fronter: jeres hjemmelavede cookiebanner opfylder IKKE Googles krav om en certificeret CMP (TCF v2.2) i EØS, jeres planlagte 250×250-annonce på kun 4 sider vil give tæt på nul omsætning og rød CLS, og på affiliatesiden smider I forsikringer og pantelån ind de forkerte steder."*

### Hvad der virker godt
1. **`public/ads.txt` er allerede på plads og live (`HTTP 200`):** Indeholder korrekt linje `google.com, pub-1902871361369866, DIRECT, f08c47fec0942fa0`, som matcher `AD_CLIENT` i `AdBanner.tsx:8`.
2. **God adskillelse mellem AdSense-sider og affiliate-sider:** Idéen i `docs/annoncer.md:6` om at køre AdSense på højt-trafikerede utility-sider uden affiliate-intention (`/dato`, `/afstand-mellem-adresser`, `/tidsberegner`, `/kvadratmeter`) og holde højværdi-affiliate på finans-/boligsider er grundlæggende rigtig.
3. **Sub-id-sporing (`withSubid`) på affiliate-links:** `AffiliateBox.tsx:90` vedhæfter side- og boks-id (`placement`), så ejeren kan måle konvertering pr. side og boks hos Partner-ads og Adtraction.
4. **Fornuftig beslutning om at undgå Auto Ads-vignetter og ankerannoncer over inputs:** `docs/annoncer.md:27-28` beskytter mod de mest ødelæggende AdSense Auto Ads-formater.

### Konkrete problemer

1. **[P1] Hjemmelavet cookiebanner opfylder IKKE Googles obligatoriske krav om certificeret CMP (IAB TCF v2.2) i EØS/Danmark!**
   - **Bevis:** `src/components/CookieConsent.tsx` + `src/lib/cookie-consent.ts` (`mb_cookie_consent_v2`) + `docs/annoncer.md:22`. Siden **16. januar 2024** kræver Google AdSense for *alle* udgivere med trafik fra EØS/UK (inkl. Danmark) en **Google-certificeret CMP**, der integrerer med **IAB TCF v2.2** — også selvom I kun beder om ikke-personaliserede annoncer (`requestNonPersonalizedAds = 1` i `AdBanner.tsx:46`)! Uden en certificeret CMP (fx Googles egen gratis Funding Choices / Privacy & Messaging i AdSense, Cookiebot eller Usercentrics) begrænser eller afviser Google annoncevisning i Danmark.
   - **Rettelse:** Erstat det hjemmelavede `CookieConsent.tsx` med Googles indbyggede (gratis) AdSense CMP (Privacy & Messaging med TCF v2.2) — og lad banneret kun indlæses på sider/builds, hvor AdSense faktisk er aktivt.

2. **[P1] `robots.txt` blokerer `/_next/` — risiko for afvisning i AdSense-gennemgang og dårlig kontekstuel matchning**
   - **Bevis:** `src/app/robots.ts:11`: `disallow: ["/api/", "/_next/", ...]`. AdSense's crawler (`Mediapartners-Google`) og Googlebot skal kunne hente CSS/JS for at verificere, at annoncer ikke overlapper knapper/navigationsfelter og at siden lever op til AdSense's layoutpolitik.
   - **Rettelse:** Fjern `/_next/` fra `disallow` i `src/app/robots.ts` før der ansøges om / aktiveres AdSense.

3. **[P1] 250×250-formatet er forældet lav-RPM-inventar — og `AdBanner.tsx` vil udløse CLS ved aktivering**
   - **Bevis:** `src/components/ads/AdBanner.tsx:104-112` + `docs/annoncer.md:3`:
     - En fast `250 × 250 px` annonce er et dødt format med lav budkonkurrence (de fleste annoncører køber `300×250` Medium Rectangle eller `336×280` Large Rectangle). På en 390 px mobilskærm passer en **`300×250`** (eller responsive display-slot med fast `min-h-[250px]` / `min-h-[280px]`) perfekt og giver typisk **2–4× højere eCPM og fill rate**.
     - Samtidig returnerer `AdUnit` (`AdBanner.tsx:51,101`) `null` under SSR og indsætter først en `280 px` høj boks *efter* hydrering, når `localStorage` læses — det skubber al tekst under resultatet ned og ødelægger CLS!
     - På `/afstand-mellem-adresser` (`AfstandsBeregner.tsx:43`) monteres `<ResultAd>` først dynamisk, når brugeren får et resultat (`kmEnVej !== null`), og på `/tidsberegner/page.tsx:1095` ligger `<ResultAd>` **efter 2.700 ord tekst helt nede i bunden**, hvor næsten ingen brugere når ned (elendig viewability -> elendig RPM!).
   - **Rettelse:** Skift til `300×250` (mobil) / `728×90` eller `336×280` (desktop) placeret i en reserveret container lige *under* resultatblokken (med mindst 24 px luft til knapper/links for at overholde Googles politik mod utilsigtede klik), og placer også ét `300×250`-slot i den sticky desktop-`Sidebar.tsx` (der i dag er 300 px bred, men helt uudnyttet under listen af populære beregnere!).

4. **[P2] Kun 4 sider i `ADSENSE_PAGES` spilder størstedelen af det annoncerbare utility-inventar**
   - **Bevis:** `src/lib/ads.ts:1-6` tillader kun `/dato`, `/afstand-mellem-adresser`, `/tidsberegner` og `/kvadratmeter`. Med 10.000 besøgende/md på hele sitet vil 4 sider (og med 40–60 % samtykke-afvisning + 1,22 sider/besøg) give måske 1.500–2.500 annoncevisninger/md = **~30–100 kr./måned i AdSense** — dårligt nok værd besværet med et cookiebanner! Samtidig har `/procent`, `/bmi`, `/dage-til/*`, `/ugenummer`, `/alder`, `/temperatur`, `/enheder`, `/kalorier`, `/promille`, `/tidszone` og `*-i-madvarer` nul (eller helt malplacerede) affiliate-muligheder.
   - **Rettelse:** Udvid `ADSENSE_PAGES` til **alle** ikke-kommercielle utility-, sundheds-, dato- og matematik-beregnere (og blogartikler uden affiliate), mens høj-EPC finanssider (`/boliglaan`, `/billaan`, `/forbrugslaan`, `/moms`, `/arveafgift`, `/barselsdagpenge`) holdes rene for AdSense eller kører kontekstuel affiliate.

5. **[P2] AdSense-politik-risiko ved tynde/automatiske sider og manglende udgiver-transparens**
   - **Bevis:** Google AdSense afviser rutinemæssigt sites under *"Low value content"* eller manglende tillidssignaler, når:
     - `/om` mangler afsender/CVR/redaktør (`src/app/om/page.tsx`),
     - `/cookiepolitik` og `/privatlivspolitik` pt. **ikke nævner Google AdSense**, selvom cookiebanneret gør det (fordi `isAdSenseEnabled()` er `false`),
     - **57 `/dage-til/*`-sider** kun har 317 ord template-tekst og **13 `*-i-madvarer`-tabeller** ligner tyndt genereret indhold.
   - **Rettelse:** Få afsender/CVR/redaktør på `/om`, synkronisér cookiepolitik + privatlivspolitik med banneret *før* AdSense-ansøgning, og sørg for at AdSense-ansøgningen vurderes på et rent, konsistent design uden ødelagt dark mode.

6. **[P2] Misvisende eller ineffektiv affiliate-matchning — bl.a. forsikring + pantelån på `/forbrugslaan` og 3 bokse på `/barselsdagpenge`**
   - **Bevis:**
     - `src/app/forbrugslaan/page.tsx:52-61`: En bruger der regner på et forbrugslån på 100.000 kr. mødes først af **Findforsikring.dk** (forsikring — helt skævt match!) og derefter af **Pantsat.dk** (pantelån — meget smalt og risikabelt produkt). Og på `BillaanBeregner.tsx:377` vises **Pantsat.dk** også til folk der vil købe bil!
     - `BarselBeregner.tsx:657-679`: **Tre** fulde affiliate-bokse i streg (ASE, Babysam, Findforsikring) skaber bannerblindhed og sænker klikraten på den mest relevante (A-kasse / forsikring).
     - `AffiliateBox.tsx:166` vs `:156`: Samme partner (`Findforsikring.dk`) bruger to forskellige netværk (Adtraction på linje 166 vs. Partner-ads 60 kr./lead på linje 156) — tjek hvilken der har højeste EPC og godkendelsesrate!
   - **Rettelse:** Skift til højst **1** skarp, intention-matchet partner pr. side (fx sammenligningstjeneste/bank/budget på lån hvis godkendt, Dinero på `/moms` & `/timepris`, Cover/Findforsikring kun på bil/bolig/flytning, testamente på `/arveafgift`), og mål CTR pr. `placement` via sub-id.

7. **[P3] "Næste beregning"-flowet er uforløst for både sidevisninger og annonceomsætning**
   - **Bevis:** 1,22 sidevisninger/besøg betyder, at 8 ud af 10 besøgende forlader sitet efter én beregning. Løftes sidevisninger pr. besøg fra 1,22 til 1,80 via kontekstuelle genveje under resultatet, stiger annoncevisningerne med **+48 % uden én eneste ekstra Google-besøgende**.
   - **Rettelse:** Placér 3 kontekstuelle "Relateret næste beregning"-links lige over eller ved siden af resultatets del-knapper, ikke 15.000 px længere nede.


---

## 8. Skeptisk forbrugerjournalist

*"Hvis jeg skulle lave et forbrugerprogram om 'hvem står bag de danske gratis-beregnere?', ville minberegner.dk desværre give mig både gode og meget kradse overskrifter: Sitet er teknisk ordentligt om brugernes privatliv, men afsenderen er anonym på Om-siden (med to forskellige firmanavne i koden!), footeren lover automatisk opdaterede satser ud fra uret, cookiebanneret henviser til en politik der intet siger om Google, og pantelån markedsføres på forbrugslåns- og billånssider."*

### Hvad der virker godt
1. **Tydeligt `"Annonce"`-mærkat og `rel="sponsored nofollow"` på `AffiliateBox`:** `AffiliateBox.tsx:81-83,96` mærker kommercielle partnerbokse synligt i toppen med `"Annonce"`, hvilket lever op til grundkravet i Markedsføringsloven § 6.
2. **Lovpligtig kreditadvarsel indbygget i `AffiliateBox` (`credit`-prop):** `AffiliateBox.tsx:39-53,125-129` viser `"Det koster penge at låne penge"` og et regnet ÅOP-eksempel ved kreditproduktet (`Pantsat.dk`).
3. **Stærk privatlivshygiejne på selve beregningerne:** Det er reelt og dokumenterbart i koden, at beregninger afvikles lokalt i browseren uden at brugerens løn, vægt eller adresser lagres i en database (og `/boligstoette` beskytter endda delestate via URL-fragment + `Referrer-Policy: no-referrer` i `next.config.ts:51-59`).
4. **Ærlig tone i flere nye moduler:** Bl.a. `/boligstoette` gør eksplicit opmærksom på, at værktøjet kun er vejledende og ikke erstatter Udbetaling Danmark.

### Konkrete problemer

1. **[P1] Anonym afsender på `/om` og to modstridende virksomhedsnavne (`Mahope` vs. `Mahoje`) i koden**
   - **Bevis:**
     - `src/app/om/page.tsx:39-170`: Siden mangler fuldstændig **virksomhedsnavn, CVR-nummer, fysisk adresse og navngiven ansvarlig redaktør**. Kun `kontakt@minberegner.dk` oplyses. For et site der rådgiver danskere om skat, barsel, pension og lån (YMYL) er anonymitet et rødt flag.
     - Samtidig står der to forskellige firmanavne gemt andre steder på sitet: `src/app/privatlivspolitik/page.tsx:53` (kun synligt når `isMomsCvrEnabled()` er slået til!) og `AffiliateBox.tsx:141` skriver **`Mahope (CVR 39413892)`**, mens `Footer.tsx:149` skriver **`"Flere værktøjer fra Mahoje"`** (og `layout.tsx:110` bruger `stats.mahoje.dk`).
     - Desuden overtræder `/privatlivspolitik` GDPR art. 13(1)(a) og art. 13(2)(d): Den dataansvarliges juridiske identitet, CVR og adresse mangler i standardversionen af siden, og **klageadgangen til Datatilsynet** er slet ikke nævnt!
   - **Rettelse:** Sæt ét korrekt, juridisk firmanavn, CVR-nummer, adresse og ansvarlig person synligt på `/om`, i `/privatlivspolitik` (inkl. klagevejledning til Datatilsynet) og i footeren — og ret `Mahope`/`Mahoje`-uoverensstemmelsen.

2. **[P1] Direkte modstrid mellem cookiebanneret og `/cookiepolitik` + `/privatlivspolitik` på live-sitet**
   - **Bevis:** Live tjek 28. november 2026:
     - På samtlige sider mødes brugeren af `CookieConsent.tsx` (`locales/da/common.json:51`): *"Siden er cookiefri. Hvis du accepterer, kan Google sætte annoncecookies på nogle få beregnersider. Læs mere i cookiepolitikken og privatlivspolitikken."*
     - Klikker man ind på `https://minberegner.dk/cookiepolitik` eller `https://minberegner.dk/privatlivspolitik`, står der **ikke ét eneste ord om Google eller annoncecookies**! Årsag: `cookiepolitik/page.tsx:87` og `privatlivspolitik/page.tsx:219` gemmer hele AdSense-afsnittet bag `{isAdSenseEnabled() && ...}`, mens `CookieConsent.tsx` vises ubetinget!
   - **Rettelse:** `CookieConsent` og politik-siderne skal styres af **præcis samme flag**: enten er AdSense slukket (så skal banneret slet ikke bede om samtykke til Google-cookies!), eller også er AdSense tændt og fuldt beskrevet på begge politiksider.

3. **[P1] Automatisk "Opdaterede {år}-satser"-påstand i footeren + selvmodsigende tal på sitet undergraver troværdigheden**
   - **Bevis:**
     - `Footer.tsx:18,31`: `const year = new Date().getFullYear()` -> skriver automatisk `"Opdaterede 2027-satser"` fra 1. januar 2027, uanset om satserne reelt er opdateret — præcis den slags automatiserede "friskheds-pynt", der ødelægger troværdigheden når tal i virkeligheden er forældede (som fx `/sygedagpenge` med 4.750 kr./uge og `categories.ts:244` med gamle børnepenge-tal!).
     - Modstridende antal beregnere overalt: Forsiden (`home-data.ts:82,103`) siger **`133+` beregnere**, footeren (`Footer.tsx:20,28`) siger **`52` gratis beregnere** på *samme side* (fordi den tæller `footerData.da`-links!), og `categories.ts:160` siger `"Vi har 12 økonomiberegnere"`, selvom kategorien indeholder over 25.
     - `/om/page.tsx:162` påstår `"Next.js 15"` selvom `package.json:21` kører `16.4.5`, og `/om` har ingen oplysning om, at sitet tjener penge på affiliate-kommission og planlægger annoncer.
   - **Rettelse:** Kobl både beregner-antal og sats-år til de faktiske datakilder (`ACTIVE_RATE_YEAR` og beregnerlisten), og tilføj et ærligt afsnit *"Sådan finansieres MinBeregner.dk"* på `/om`.

4. **[P2] Vildledende `"Populær"`-badges og dobbeltmoralsk ansvarsfraskrivelse i `AffiliateBox`**
   - **Bevis:**
     - `AffiliateBox.tsx:108-112`: Alle enkelt-partner-bokse har sat `highlight: true` — bl.a. alle **tre** bokse på `/barselsdagpenge` (`BarselBeregner.tsx:661,669,677`), `Findforsikring.dk` på `/forbrugslaan/page.tsx:57`, `Dinero` på `AffiliateBox.tsx:194`, `Cover` på `:178`. Resultatet er et grønt **`"Populær"`**-mærkat på det *eneste* link i boksen! Det er falsk social proof uden dokumenteret grundlag (i strid med Markedsføringslovens forbud mod vildledende salgsargumenter).
     - `AffiliateBox.tsx:132-134`: Nederst i boksen står der: *"Vi kan modtage kommission fra vores partnere. **Dette påvirker ikke vores anbefalinger.**"* — men boksen viser *udelukkende* betalte affiliate-partnere (hvilket kodekommentaren på linje 141-144 endda indrømmer: *"Kun programmer Mahope er godkendt til hos Partner-ads ... Tilføj ALDRIG links med en hjemmelavet ?ref= — de giver ingen kommission"*). Det er direkte utroværdigt at kalde en ren annonceboks for uafhængige anbefalinger!
   - **Rettelse:** Fjern `"Populær"`-badget helt fra affiliate-bokse, og skriv ærligt: *"Annonce / kommercielt samarbejde: Vi modtager kommission, hvis du klikker og bestiller hos vores partnere."*

5. **[P2] Markedsføring af pantelån (`Pantsat.dk`) på `/forbrugslaan` og `/billaan` — forbrugerpolitisk minefelt**
   - **Bevis:** `src/app/forbrugslaan/page.tsx:61` og `src/components/BillaanBeregner.tsx:377` viser `<PantelaanAffiliate />` (`Pantsat.dk`), hvor `AffiliateBox.tsx:39-53` viser et generisk hjemmelavet regneeksempel på `20 %` rente og `0 kr.` i gebyrer. Pantelån har i praksis ofte højere omkostninger/risiko for at miste pantsatte værdigenstande, og Forbrugerombudsmanden håndhæver Markedsføringsloven § 18 (repræsentativt standardeksempel) samt forbuddet mod markedsføring af højomkostningslån meget strengt.
   - **Rettelse:** Fjern `PantelaanAffiliate` fra `/billaan` og overvej kraftigt at fjerne det helt fra `/forbrugslaan` (eller indhent et reelt, repræsentativt eksempel direkte fra partneren i overensstemmelse med Kreditaftaleloven § 7a / Markedsføringsloven § 18).

6. **[P2] Chat-boblen "Spørg om din økonomi" foregiver at være rådgivning/chatbot, men er en simpel søgeboks**
   - **Bevis:** `src/components/BeregnerAssistent.tsx:144-152` + live `aria-label="Spørg om din økonomi"`. Ikonet er en klassisk chat-taleboble med tre prikker (`...`), som brugere forventer er live support eller en AI-rådgiver. I virkeligheden er det en lokal keyword-søgning over 33 udvalgte stier (`keywordsMap:42-78`).
   - **Rettelse:** Udskift chat-boblen med et ærligt forstørrelsesglas-ikon (`"Find beregner"`) integreret i headeren.

7. **[P3] Umærket egenpromovering af `TimeTrack` + udokumenteret Sentry-brug**
   - **Bevis:**
     - `src/components/TimeTrackTipBox.tsx:14-22` promoverer ejerens eget produkt `timetrack.dk` i en redaktionelt udseende `<aside>`-boks **uden** mærkning om, at det er fra samme udgiver / reklame (hvorimod `Footer.tsx:149` pænt skriver `"Flere værktøjer fra Mahoje"`).
     - `package.json:19` inkluderer `@sentry/nextjs` (`^11.1.0`) og `next.config.ts:96` wrapper med `withSentryConfig`, men `/privatlivspolitik` nævner slet ikke fejllogning via Sentry (hvis DSN aktiveres, skal databehandleren oplyses).
   - **Rettelse:** Mærk `TimeTrackTipBox` tydeligt med *"Annonce / eget værktøj fra [firmanavn]"*, og opdatér privatlivspolitikken hvis Sentry-fejlrapportering er aktiv i produktion.


---

## Hvor personaerne er uenige

Et ærligt panel er ikke enigt om alt. Her er de 5 vigtigste målkonflikter i gennemgangen — og hvordan ejeren bør skære igennem:

1. **Annoncerådgiver vs. Sara, Bent og Senior UX/UI-designer — Antal AdSense-sider og placering under resultatet**
   - *Annoncerådgiveren* vil udvide AdSense fra 4 til alle ikke-kommercielle utility-sider og opgradere fra 250×250 til `300×250` lige under resultatet (plus desktop-sidebar) for overhovedet at tjene penge.
   - *Sara, Bent og UX/UI-designeren* frygter, at en 250–280 px annonce lige under resultatet + et Google-CMP-banner æder det bedste mobil-areal, skubber "Del/Kopiér"-knapperne væk og skaber fejltryk for ældre fingre.
   - **Kompromis:** Brug *kun* AdSense på utility-sider uden affiliate, sæt en ren Google TCF v2.2 CMP op, placér **én** `300×250` *under* både resultat og handlinger (Del/Kopiér + 3 "Næste beregning"-links) med 32 px luft, og hold altid input+resultat-zonen 100 % reklamefri.

2. **SEO-specialist vs. Sara og Senior UX/UI-designer — Tekstmængde på beregnersiderne**
   - *SEO-specialisten* vil bevare tilstrækkelig semantisk dybde, tabeller og FAQ til at rangere på long-tail-søgninger (som faktisk leverer de 1,2 mio. visninger).
   - *Sara og designeren* raser over 16.000–24.500 px høje mobilsider, hvor brugeren drukner i tekst.
   - **Kompromis:** Behold den faglige dybde på komplekse YMYL-sider (`/barselsdagpenge`, `/su`, `/boligstoette`), men skær fyldtekst på simple værktøjer (`/dato`, `/tidsberegner`, `/procent`) ned med 50–60 %, og pak lange opslagstabeller ind i sammenklappelige `<details>`-sektioner, mens `RelatedCalculators` rykkes op lige under resultatet.

3. **SEO-specialist vs. Sara/Bent — "Zero-click"-titler på `/dage-til/*` og regnestykker i `<title>`**
   - *SEO-specialisten* peger på, at svaret i `<title>` (`"Hvor mange dage er der til 1. december? 3 dage"`) dræber CTR (0,5 %).
   - *Sara og Bent* sætter faktisk pris på at få et hurtigt svar på simple spørgsmål, og Google elsker direkte relevans for click-through-satisfaction.
   - **Kompromis:** Fjern kunstige regnestykker fra **beregner**-titlerne (`/procent`, `/bmi`, `/kvadratmeter`, `/dato`, `/tidsberegner`), hvor brugeren *har brug for* værktøjet med egne tal — og test på `/dage-til/*` om en titel med merværdi (*"Hvor mange dage til 1. december? Se nedtælling, uger & arbejdsdage"*) løfter CTR uden at tabe placeringer.

4. **Annoncerådgiver vs. Skeptisk forbrugerjournalist — Affiliate på låne- og barselssider**
   - *Annoncerådgiveren* vil optimere affiliate-omsætningen på højværdi-sider (`/forbrugslaan`, `/billaan`, `/barselsdagpenge`, `/boliglaan`), da affiliate giver markant højere EPC end display-annoncer.
   - *Forbrugerjournalisten* vil have fjernet `Pantsat.dk` (pantelån), fjernet `"Populær"`-badges og strammet disclaimer-sproget, selv hvis det koster klik på kort sigt.
   - **Kompromis:** Journalisten bør vinde på troværdighed og jura (ud med pantelån på `/billaan`, ud med falske `"Populær"`-mærkater, maks. 1 boks pr. side, ærlig annonce-tekst), mens annoncerådgiveren vinder på *match* (erstat skæve partnere som `Findforsikring` på `/forbrugslaan` med reelt relevante partnere).

5. **Statsautoriseret revisor vs. Sara — Præcision vs. enkelhed i beregner-inputs**
   - *Revisoren* vil have kommuneskat på `/rentefradrag`, jobfradrag + ATP + korrekt ligningsmæssigt fradrag på `/loen-efter-skat` og `2026 / 2027`-årsvælger.
   - *Sara* vil have så få felter som muligt på sin iPhone.
   - **Kompromis:** Ret al *bagvedliggende* skattematematik med det samme (0 ekstra felter for brugeren!), brug landsgennemsnit som default, og gem avancerede valg (kommune, år `2026/2027`, pension) bag en enkel, sammenklappelig `"Tilpas (kommune / 2026–2027)"`-knap.

---

## Samlet Top 20 — prioriteret efter effekt pr. indsats (mobil først)

| # | Indsats | Alvor | Primær effekt | Indsats | Konkret sted / bevis |
|---|---|---|---|---|---|
| **1** | **Ret `robots.txt` så `/_next/` ikke blokeres** | P1 | SEO + AdSense-godkendelse (Googlebot/Mediapartners kan se CSS/JS) | 5 min | `src/app/robots.ts:11` |
| **2** | **Sluk cookiebanneret indtil AdSense faktisk er aktivt (og skift til Google-certificeret TCF v2.2 CMP ved lancering)** | P1 | Mobil UX (+26 % mere skærm over folden!) + fjerner live politik-modstrid + lovkrav til AdSense | Lav–Middel | `src/components/CookieConsent.tsx`, `src/lib/ads.ts`, `locales/da/common.json:51` |
| **3** | **Ret P1-regnefejlene i indkomstskat (`beskæftigelsesfradrag` i bundskat + beregningsgrundlag før AM + default kommuneskat `24,94`)** | P1 | Troværdighed & korrekte løntal (op til 7.602 kr./år fejl!) | Lav | `src/lib/skattefordeling.ts:63-67`, `src/components/LoenBeregner.tsx:46,108-118`, `src/app/api/v1/loen/route.ts:34-37` |
| **4** | **Ret P1-fejlene på `/sygedagpenge` (5.085 kr. i stedet for 4.750 kr., 100 % efter AM i stedet for 90 %) og `/boernepenge` (egen indkomst + død `enlig`-checkbox + `categories.ts:244`)** | P1 | Korrekte ydelsestal for syge og børnefamilier | Lav | `src/components/SygedagpengeBeregner.tsx:15-21,78`, `src/components/BoernepengBeregner.tsx:140-159,211`, `src/lib/categories.ts:244` |
| **5** | **Fix ødelagt dark mode på 7 ulæselige H1'er, 11 kridhvide beregnerkort og 42 introtekster + Tailwind v4 sorte `border`-kanter** | P1 | Gør mobil dark mode brugbar + fjerner grimme sorte rammer i light mode | Lav | `globals.css` (`@layer base` border-color), 7 `page.tsx` med `text-gray-900`, 11 `page.tsx` med `bg-white` (`forbrugslaan`, `moms`, `tidsberegner` m.fl.) |
| **6** | **Ret `ThemeProvider` så den ikke unmounter hele app-træet ved hydrering + tilføj inline dark-mode init-script** | P1 | Hurtigere mobil INP/hydrering, ingen dark-mode-blink, ingen nulstillede inputs | Lav | `src/components/ThemeProvider.tsx:88-95`, `src/app/layout.tsx:96` |
| **7** | **Opdatér satser til 2027 (især kørselsfradrag `3,17 -> 2,44 kr./km`, personfradrag, topskat/mellemskat, SU, aktieskat, folkepension) + stop footerens `new Date().getFullYear()`-løgn** | P1 | Klar til 1. januar 2027 uden fejlagtige satser på årets travleste skattedage | Middel | `src/lib/satser-2026.ts`, `folkepension.ts`, `borneungeydelse.ts`, `kommuner.ts`, `Footer.tsx:18,31`, `page-data.ts` |
| **8** | **Ret `html { font-size: 17px }` -> `106.25%` + fix mobilheader ved 150 % tekstzoom (`top-[65px]` og menu-kollision)** | P1 | Tilgængelighed for svagsynede/Android stor skrift (WCAG 1.4.4) | Lav | `src/app/globals.css:88`, `src/components/Header.tsx:85-95,170-196` |
| **9** | **Omskriv `<title>` og `<meta description>` på de 20 største visningssider (fjern zero-click svar/regnestykker, stavefejl `"Tæll"` og `"din barselsdagpenge"`, samt `/brutto-netto` H1)** | P1 | Direkte løft af 0,5 % CTR -> potentiel fordobling af klik fra eksisterende 1,2 mio. visninger! | Lav | `src/lib/page-data.ts`, `src/app/blog/page.tsx:13`, `src/app/om/page.tsx:13` |
| **10** | **Fjern `BeregnerAssistent` (der klipper 24 px på 360 px mobil, støder ind i cookiebanneret og loader 101 ikoner + hele beregnerlisten globalt) — sæt i stedet letvægts-søgning i headeren** | P1 | Skærer flere hundrede KB af mobil-JS på *alle* sider + fjerner 360 px overflow + løser navigation fra Google-landinger | Middel | `src/components/BeregnerAssistent.tsx`, `src/components/Header.tsx`, `src/lib/icons.ts` |
| **11** | **Få første input + live resultat synligt på mobil (kompakt top, forudfyld `/barselsdagpenge` & `/rentefradrag`, aktivér/forbedr sticky resultatbjælke `ScrollToResult`)** | P1 | Markant bedre mobil-oplevelse på `/boligstoette`, `/su`, `/barselsdagpenge`, `/rentefradrag`, `/brutto-netto` | Middel | `src/components/ui/ScrollToResult.tsx`, `BarselBeregner.tsx:182`, `RentefradragBeregner.tsx:24`, `boligstoette/page.tsx` |
| **12** | **Indsæt "Næste beregning"-stribe (3 kontekstuelle links) lige under resultatet på mobil** | P1 | Løfter 1,22 sidevisninger/besøg -> højere brugerværdi + markant flere annonce-/affiliatevisninger | Lav | Ny kompakt komponent i beregner-skabelonen (over SEO-teksten) |
| **13** | **Ret `inputMode="decimal"` / `numeric` på fælles `NumberInput` og udrul på de 211 talfelter uden `inputMode` + forstør slidere/checkboxes til min. 44 px** | P2 | Enorm hverdagsforbedring på iPhone/Android-tastatur og tommelfingerbetjening | Middel | `src/components/InputField.tsx:149,182` + beregnerkomponenter, `globals.css:111-125` |
| **14** | **Tilføj afsender/CVR/redaktør og finansierings-oplysning på `/om` + ret GDPR-mangler på `/privatlivspolitik` (dataansvarlig + Datatilsynet) og `Mahope`/`Mahoje`-forvirring** | P1 | Troværdighed, lovkrav (GDPR art. 13) og AdSense/E-E-A-T-godkendelse | Lav | `src/app/om/page.tsx`, `src/app/privatlivspolitik/page.tsx`, `src/components/Footer.tsx:149` |
| **15** | **Ret `/rentefradrag`-påstanden om at kommuneskat er ligegyldig + udskift sekundære `borgerhaandbog.dk`-kilder med `skm.dk`/`skat.dk`** | P1 | Faglig korrekthed og kildeintegritet | Lav | `src/app/rentefradrag/page.tsx:113`, `src/components/RentefradragBeregner.tsx:344`, `src/lib/satser-2026.ts:278-336` |
| **16** | **Ryd op i affiliate-bokse: fjern `"Populær"`-badges, ret "påvirker ikke vores anbefalinger", skær `/barselsdagpenge` fra 3 -> 1 boks, fjern `Pantsat.dk` fra `/billaan` og mærk `TimeTrackTipBox`** | P2 | Overholdelse af Markedsføringsloven + mindre bannerblindhed på mobil | Lav | `src/components/AffiliateBox.tsx:108-134`, `BarselBeregner.tsx:657-679`, `BillaanBeregner.tsx:377`, `TimeTrackTipBox.tsx` |
| **17** | **Opgradér AdSense-strategien: skift fra 250×250 til `300×250` (med SSR-reserveret højde mod CLS), tilføj sticky desktop-sidebar-slot og udvid `ADSENSE_PAGES` til utility-sider** | P2 | Gør AdSense reelt indtægtsgivende (3–5× højere RPM og 5–10× mere inventar) uden CLS | Middel | `src/components/ads/AdBanner.tsx:104-112`, `src/lib/ads.ts`, `src/components/Sidebar.tsx` |
| **18** | **Byg én fælles `<CalculatorShell>` + `useCalculatorLifecycle`-hook og opgradér designsystemet (væk fra AI-gradient-forside og 31.204 px mobil-scroll)** | P2 | Konsistent designsystem, halveret kodevedligeholdelse, stærkere brandidentitet | Høj | `src/app/page.tsx`, `src/components/*Beregner.tsx`, `src/app/*/page.tsx` |
| **19** | **Fix mobil-tabeller på 360 px / 150 % zoom (stabl nøgletabeller som kort, tilføj scroll-indikator på datatabeller) + WCAG-fixes i `Header`, `RentefradragBeregner` og fokus-kontrast** | P2 | Tilgængelighed og mobil-læsbarhed på `/tidsberegner`, `/boligstoette`, `/forbrugslaan`, `/barselsdagpenge` | Middel | `globals.css:128-131,325-346`, `Header.tsx:42-91`, `RentefradragBeregner.tsx:146-205` |
| **20** | **Migrér de 15 `-2026-` blog-URL'er til evergreen slugs med 301-redirects + beskær unødige SEO-tekstvægge (`/dato`, `/tidsberegner`, `/procent`) og fjern `"Google har registreret"`-metasnak** | P2 | Fremtidssikret SEO i 2027+ og halveret mobil-sidehøjde | Middel | `src/app/blog/*2026*`, `next.config.ts`, `src/app/procent/page.tsx:118`, `src/app/tidsberegner/page.tsx` |

---

## Hvad ville vi IKKE røre (det der virker)

1. **Privatliv-først-arkitekturen på beregningerne:** Ingen login, ingen database-lagring af brugerens løn/helbred/adresser, og fragment-baseret URL-state + `Referrer-Policy: no-referrer` på `/boligstoette` (`next.config.ts:51-59`, `calculation-state-privacy.ts`). Det er en ægte konkurrencefordel — behold den og fremhæv den endnu tydeligere.
2. **Enhedstest-disciplinen i `src/lib/*.test.ts` og ren adskillelse mellem matematik og UI i de nyere moduler:** Det giver et stærkt sikkerhedsnet, når skatteformlerne rettes og 2027-satserne rulles ind.
3. **`LaaneplanBeregner`-komponenten på `/forbrugslaan` (i light mode):** Øjeblikkelig forudfyldt beregning, klar 2-spaltet desktop-oversigt, og direkte sammenligning mellem annuitetslån og serielån — brug dette layout som reference-skabelon for resten af beregnerne (når dark mode på wrapperen er rettet).
4. **Den strukturerede kilde- og verificeringsmetode i `src/lib/satser-2026.ts` (for `BARSEL_2026`, `SU_2026`, `BOLIGSTOETTE_2026`, `DAGPENGE_2026`):** At lagre primære myndigheds-URL'er (`borger.dk`, `su.dk`, `bm.dk`, `retsinformation.dk`) og `verifiedAt` i sats-objekterne er forbilledligt — udvid blot mønstret til *alle* satser og eksponér det synligt i UI'et.
5. **Multidomæne-canonical, `hreflang` og disciplineret `sitemap.ts`-`lastmod`:** `src/lib/page-helpers.ts` og `src/app/sitemap.ts` er gennemtænkte og undgår falske "opdateret i dag"-stempler på statiske sider.
6. **Print-stylesheetet i `globals.css:349-502` og `Del beregning`/`Kopiér resultat`-funktionerne:** Nyttige funktioner til bl.a. bankmøder og ægtefæller, som konkurrenterne ofte mangler.
7. **`public/ads.txt` og princippet om manuel placering uden Auto Ads-vignetter:** Et sundt udgangspunkt for en brugervenlig annonceopsætning, når CMP'en og formaterne er bragt i orden.
