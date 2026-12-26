# Annoncer på MinBeregner.dk

Google AdSense kører kun på det danske domæne. Samtykket styres af Googles
egen samtykkeløsning (AdSense, Privacy & messaging, GDPR-meddelelsen, TCF
v2.3). Vi har ikke længere vores eget annoncesamtykke. Baggrunden står i
[cmp-research.md](audit-2026-11/cmp-research.md).

## Samtykke

- AdSense-tagget (`adsbygoogle.js?client=…`) viser selv den udgivne
  GDPR-meddelelse og holder annonceforespørgsler tilbage, indtil den besøgende
  har valgt. Google afgør derefter, om annoncen bliver personaliseret,
  ikke-personaliseret eller begrænset, eller om der slet ingen annonce kommer.
  Der kræves ingen ekstra Funding Choices-tag ("your existing tag deploys user
  messages once the message is published", Googles
  [Privacy & messaging JavaScript API](https://developers.google.com/funding-choices/fc-api-docs)).
- Vi sætter ikke `requestNonPersonalizedAds`. Valget ligger i TC-strengen fra
  Googles CMP.
- **Annonceindstillinger** i sidefoden åbner Googles meddelelse igen via
  `googlefc.callbackQueue.push({ CONSENT_API_READY: … })` og
  `googlefc.showRevocationMessage()`. På sider uden annonceplads indlæser
  klikket selv tagget, så meddelelsen kan åbne.
- Det danske site har intet eget cookiebanner, fordi analytics er cookiefri.
  Den frosne svenske locale beholder sit banner (`mb_cookie_consent_v2`), men
  den viser aldrig annoncer.

## Placering

- `CalculatorShell` renderer `AdSlot` selv. Alle danske sider i skallen får
  højst to pladser: én efter resultatet og "Næste beregning" og én efter det
  lange indhold med FAQ, før kilderne. Uden `content` er der kun den første.
  Sider, der flyttes ind i skallen, får dermed annoncer automatisk.
- I dag (29/11-2026) bruger kun seks danske beregnere skallen: `/bmi`, `/su`,
  `/barselsdagpenge`, `/dato`, `/tidsberegner` og `/afstand-mellem-adresser`.
- Disse danske sider er endnu ikke i skallen, men har `AdSlot` sat direkte i
  siden (22/12-2026):
  - Én plads efter værktøj og resultat: `/kvadratmeter`, `/alkoholenheder`,
    `/loen-konverter`, `/rabat`, `/dage-til/*`, `/porto`, `/omkreds`,
    `/rumfang`, `/budget`, `/arbejdsdage`, `/gennemsnit` og `/ugenummer`.
  - To pladser, den anden (`position="bottom"`) efter FAQ: `/rentefradrag`,
    `/boligstoette`, `/promille`, `/elberegner`, `/brok`, `/procent`,
    `/braendstof`, `/opsparing`, `/fart`, `/tidszone`, `/renteberegner`,
    `/alder`, `/boernepenge` og `/tv-storrelse`.
  - Når en side flyttes ind i skallen, skal dens egne `AdSlot` fjernes.
- De øvrige beregnere (fx `/boliglaan`) har ingen plads endnu.
- En annonceplads står aldrig lige op ad en affiliate-boks. Derfor ligger den
  første plads på `/boligstoette` efter det første tekstafsnit, for beregneren
  slutter med en affiliate-boks. `src/components/ads/pladser.test.tsx` dækker
  listen, begge locales og afstanden.
- Aldrig mellem indtastningsfelter og resultat, ingen sticky-, anker- eller
  vignetannoncer. Indholdssider og blog må højst have tre pladser. I dag har
  de ingen. Grænsen på to pr. beregnerside er `MAX_ADS_PER_CALCULATOR_PAGE`
  i `src/lib/ads.ts`, og testen af skallen fejler, hvis den får flere.
- `AD_FREE_PATHS` i `src/lib/ads.ts` slår sider fra (`/privatlivspolitik`,
  `/cookiepolitik`, `/om`, `/design-system`). `/embed` og alt under den viser
  aldrig annoncer, heller ikke linket til annonceindstillinger.
- Hver plads er markeret med "Annonce" og har fast højde i serverens HTML:
  18 rem på mobil og 19 rem fra `md`. Annonceenheden er fast 250 × 250 px.
  Derfor flytter en sen eller udeblevet annonce intet (CLS 0). Et større
  format kræver en ny annonceenhed i AdSense og en ny højde her.

## Skjul annoncer

Annoncer er frivillige. Den besøgende kan skjule dem i 30 dage på enheden
(29/11-2026).

Mads bestilte funktionen 29/11-2026: "Jeg kunne godt tænke mig at der er en
knap i menu eller andet sted, hvor man kan skjule alle reklamer, så det ikke
er tvang, og den huskes i 30 dage eller sådan noget." Den skal blive.

- **Hvor:** "Skjul annoncer" / "Vis annoncer igen" står i mobilmenuen og i
  sidefoden under Annonceindstillinger (`AdPreferenceToggle`). Hver
  annonceplads har desuden et lille "Skjul annoncer" ved mærket "Annonce"
  (`HideAdsButton`). Under knappen står én neutral sætning: "Annoncerne
  betaler for de gratis beregnere, og valget huskes i 30 dage på denne enhed."
  Kun på det danske site med AdSense tændt (`showsAdSettings`), aldrig på
  `/embed/*`.
- **Lagring:** `localStorage`-nøglen `mb_skjul_annoncer` med
  `{"until": <epoch ms>}`, ingen cookie (`src/lib/ad-preference.ts`). Den
  skrives kun ved klik og kræver derfor ikke samtykke. Cookiepolitikken nævner
  den som nødvendig lagring. Udløbet tjekkes ved hver læsning. En udløbet,
  ugyldig eller mere end 30 dage fremtidig værdi slettes, og annoncer vises som
  normalt. Blokeret lager giver ingen fejl: annoncer vises, og et klik skjuler
  dem kun resten af sidevisningen.
- **Når skjult:** AdSense-tagget indsættes slet ikke (`insertScript` og
  `scheduleAdSenseScript` tjekker valget, også når en indlæsning allerede var
  planlagt), så hverken annoncer eller Googles CMP vises. `AdSlot` renderer
  intet, og Annonceindstillinger skjules, fordi der ikke er nogen CMP at åbne.
  Er tagget allerede indlæst på siden, fjernes pladserne, men tagget bliver
  til næste sideindlæsning.
- **Uden flash:** serveren kender ikke valget og renderer pladsen. Et lille
  inline-script i `<head>` (`adPreferenceInitScript`, kun på det danske site
  med AdSense) sætter `data-ads-hidden` på `<html>` før første paint, og
  `globals.css` skjuler `[data-ad-slot-reserved]` med `display: none`. Pladsen
  reserverer derfor aldrig højde. Efter hydrering fjerner `AdSlot` den helt,
  og `AdUnit` bestiller ingen annonce. Målt 29/11-2026 på `/dato`
  (standalone-build med flag og dummy-slot, Playwright, 390 × 844 og
  1440 × 900, lys og mørk): CLS 0 før og efter, både med viste og skjulte
  annoncer. Med skjulte annoncer var der 0 forespørgsler til Google, også
  efter scroll, og pladserne var 0 px høje allerede før Next.js' JavaScript
  kørte (mod 306 px, når de vises).
- **Statistik:** Umami-eventene `annoncer_skjult` og `annoncer_vist` med
  `kilde` (`menu`, `sidefod`, `annonceplads`), uden id'er
  ([analytics.md](analytics.md)).

## Ydelse

Tagget indsættes aldrig i `<head>` ved render. `AdSlot` lægger annoncen i
køen, og `scheduleAdSenseScript` indsætter scriptet én gang. Det sker efter
sidens `load`-hændelse, når browseren er ledig (`requestIdleCallback`,
timeout 4 sekunder), eller ved første scroll, pointerdown, keydown eller
touchstart, hvis det kommer før. Browsere uden `requestIdleCallback` venter
4 sekunder efter `load`.

Lighthouse mobil 28/11-2026 (median af 3, Docker-image, dummy-slot, ingen
udfyldt annonce): master uden flag gav 100/100/100/100 på `/`, `/bmi`,
`/dato` og `/barselsdagpenge`. Med flaget gav denne gren 100/98/97/97. Prisen
er AdSense-scriptets egen kørsel (TBT cirka +130 ms) og Speed Index. CLS er 0
på alle sider.

## Aktivering og slukning

1. GDPR-meddelelsen skal være udgivet i AdSense under Privacy & messaging.
   Auto ads skal være slået fra for sitet, inklusive anker- og vignetannoncer.
   Det styres kun i AdSense-kontoen, for koden aktiverer ikke Auto ads.
2. Sæt build-argumenterne `NEXT_PUBLIC_ADSENSE_ENABLED=1` (eller `true`) og
   `NEXT_PUBLIC_ADSENSE_SLOT_RESULT` til den numeriske slot-id på den manuelle
   enhed. `NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM` er valgfri og giver pladsen nederst
   sin egen enhed. Uden den genbruges resultatenheden. Next.js indlejrer
   værdierne ved build, så en ændring af runtime-miljøet alene gør intet.
3. `NEXT_PUBLIC_ADSENSE_ENABLED=0` (standard i Dockerfile) eller en manglende
   eller ikke-numerisk slot-id fjerner alt: pladser, script, linket i
   sidefoden og AdSense-afsnittene i politikkerne.
