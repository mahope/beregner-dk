# Beregner.dk

Next.js-beregnere til minberegner.dk, beraknare.se og beregner.no.

## Udvikling

Projektet bruger Node.js 26 LTS, Next.js 16.5, React 19.3, TypeScript 7 og
Tailwind CSS 4.3. Kør `nvm use`, installér pnpm-versionen fra `package.json`,
og kør `pnpm install --frozen-lockfile` efterfulgt af `pnpm run dev`.
pnpm bruger den låste Node 26-runtime til projektscripts, også hvis
værtsmaskinen starter pnpm med en anden Node-version.

Kør `pnpm run lint`, `pnpm run typecheck`, `pnpm test` og `pnpm run build` før
en pull request. Typecheck genererer Next.js-rutetyper. Vitest kører almindelige
tests i Node og komponenttests med browser-DOM i jsdom. Browser- og
tidszoneundtagelser står i `vitest.config.ts`. Docker-buildet kræver desuden
`pnpm run typecheck:app`, som tjekker appen og de genererede rutetyper.
Locale-scannerens fixtures bruger sidernes fulde importgraf og scanner kun
den ændrede fil. CLI-testene kører den fulde scanning på arbejdsområdet og på
en midlertidig kopi med en indsat lækage.

## Docker-build og cache

Dockerfilen gemmer Turbopacks cache i et cache-mount (`beregner-dk-next`), så et
build efter en kodeændring kun kompilerer det ændrede. Datacachen
(`.next/cache/fetch-cache`) slettes før hvert build, så kurser og priser altid
hentes på ny. `.dockerignore` udelader docs, tests, fixtures og scripts.

Commits, der kun ændrer de udeladte filer, genbruger derfor det cachede build og
får ikke ny byggedato. Det samme gælder et redeploy af samme commit. Skal sitet
bygges om uden en kodeændring, så giv build-argumentet `CACHE_BUST` en ny værdi,
fx dagens dato. Brug ikke `SATS_DATO` til det: bliver den stående, låser den
byggedatoen for alle senere deploys. Datoerne står i `docs/satser-aarsskifte.md`.

## Nyt byg ved satsskifte (automatisk)

`scripts/minb-aarsskifte.py` bygger sitet om, når en skiftedato er passeret, og
det kørende build er ældre end den: 1. januar, første mandag i januar,
16. januar, 1. september og 1. december, hvert år. Datoerne regnes i dansk tid.

- **Hvor:** brugeren `orca`s crontab på web-4, hver time:
  `5 * * * * $HOME/bin/minb-aarsskifte.py >/dev/null 2>&1`. Kopien i `~/bin`
  opdateres i hånden, når scriptet her ændres. Den erstatter de fire gamle
  `minb-redeploy.sh`-linjer, som skal fjernes, når denne sættes ind.
- **Hvad:** sætter `CACHE_BUST` i Dokploys build-args (og fjerner en fastlåst
  `SATS_DATO`), udgiver `master`, hvis CI er grøn på den, og venter, til
  `/api/health` viser dagens byggedato.
- **Fejl:** varsel gennem notify-relæet (kilde `web4-aarsskifte`), højst tre
  forsøg i timen og derefter ét om dagen. Log: `~/.local/state/minb-aarsskifte/run.log`.
- **Prøv:** `--toer` viser, hvad der ville ske. `--nu` bygger om med det samme.
  `--test-varsel` sender en prøvebesked.

## Rendering og caching

Siderne er statiske. `src/proxy.ts` omskriver værten og stien til et internt
segment, så `minberegner.dk/bmi` renderes fra `src/app/[domain]/bmi` med
`domain = "minberegner.dk"`. Root-layoutet ligger i `src/app/[domain]/`, og
siderne læser domænet med `getLocale()` og `getCurrentDomainConfig()` fra
`src/lib/get-locale.ts`. De læser root-parametret (`next/root-params`) og
ikke request-headers, og derfor kan Next prerendere hver side én gang pr.
domæne. Segmentet har kun fire værdier: `minberegner.dk`, `beraknare.se`,
`beregner.no` og `localhost` (alle andre værter, som før). Layoutet sætter
`dynamicParams = false`, så andre værdier giver 404 uden render.

Det betyder for nye sider:

- En ny side lægges under `src/app/[domain]/`. Ligger den direkte i `src/app/`,
  har den intet root-layout, og buildet fejler.
- Stier i tests og scripts skal have `[domain]` med. I globs i
  `vitest.config.ts` skal klammerne escapes (`\\[domain\\]`).
- Route handlers på app-roden (`sitemap.ts`, `robots.ts`, `manifest.ts`,
  `opengraph-image.tsx`) og `/api` læser stadig værten fra headers via
  `src/lib/request-domain.ts`. De ligger uden for segmentet, og proxyen
  præfikser dem ikke (`src/lib/domain-segment.ts`). Det samme gælder filer i
  `public/`, som kendes på et punktum i sidste del af stien. Undtagelsen er
  stier, hvis første del er en domæneværdi (`/beregner.no`): de præfikses
  altid og giver 404, så ét domæne aldrig viser et andet domænes sider.
  Tjekket sker på den afkodede stidel, fordi routeren afkoder stien
  (`/%62eregner.no` er også `/beregner.no`).
- Hver side har sit eget delebillede (`og:image`). Sæt
  `images: shareImage(titel, sti)` i sidens `openGraph`. Titlen ligger i
  billedets adresse (`/og/<tegning>-<kontrolsum>/<titel>.png`), så en ny titel
  giver en ny adresse, og hvert billede caches i et år. Tegningen vælges efter
  stien i `src/lib/share-image/motif.ts`.
- Offentlige URL'er, canonicals, hreflang, sitemap, robots, redirects og
  `/api/v1` er uændrede. `src/app/sitemap-urls.test.ts` sammenligner sitemap
  med listen fra før omlægningen og tjekker, at en side svarer på hver URL.

Revalidering (ISR) og cache-headers:

| Sider | `revalidate` | `Cache-Control` |
|---|---|---|
| Alle sider (layoutets standard) | 3600 s | `s-maxage=3600, stale-while-revalidate=3600` |
| Dansk forside og dagssider (`/dato`, `/alder`, `/dage-til/*`, `/ugenummer`, `/helligdage`, `/kalender` osv.) | 300 s | `s-maxage=300, stale-while-revalidate=6900` |
| `/elpris-i-dag` (spotpriser og prisen lige nu) | 300 s, uden priser 20 s | `s-maxage=300, stale-while-revalidate=6900` |
| `/elberegner`, `/elbil` (spotpriser) | 900 s | `s-maxage=900, stale-while-revalidate=6300` |
| `/klokken-i/*` (klokken lige nu) og de frosne svenske dagssider | dynamisk | `private, no-cache, no-store` |

`expireTime: 7200` i `next.config.ts` begrænser `stale-while-revalidate`, så
en cachet dagsside højst serveres et par timer for gammel, mens den
genopbygges. Next skriver ikke `public` i headeren og overskriver en header,
der er sat i `next.config.ts` eller proxyen, for disse sider. `s-maxage` er
direktivet for delte caches, og Cloudflare respekterer det, når HTML er
"eligible for cache" (en Cache Rule). Cloudflare cacher ikke HTML uden en
sådan regel, uanset headeren.

Ved deploy skal Cloudflares cache tømmes. Ellers kan en cachet side pege på
JavaScript-chunks fra det forrige build, som ikke findes længere.

Klientkomponenter, der viser "i dag" (`DatoBeregner`, `UgenummerBeregner`,
`TidszoneBeregner`), starter fra servertidspunktet i `RenderTidProvider`
(sat i layoutet). Første render matcher dermed den cachede HTML, og efter
mount skifter de til læserens ur. `src/components/RenderTidProvider.test.tsx`
hydrerer HTML fra en anden dag uden fejl.

Forsidens lister bruger `IntentLink` (`src/components/IntentLink.tsx`) i stedet
for `Link`. Den henter først målsiden på forhånd, når den besøgende peger på,
rører ved eller fokuserer linket. Et almindeligt `Link` henter data og
JavaScript til alle synlige links med det samme. Brug `IntentLink` i lange
linklister.

Kendt begrænsning: Next 16.4 renderer ikke `[domain]/not-found.tsx` på
serveren, når root-layoutet ligger i et dynamisk segment. 404-svar har
korrekt status, `noindex` og titel, men HTML'en er Next's fejlskal, og
browseren tegner 404-siden med header og footer, når JavaScript kører.

Lokalt: start `next start` med `-H localhost`, ikke `-H 127.0.0.1`. Ellers ser
Next proxyens rewrite som ekstern og sender den rundt i ring.

## Teknisk SEO-tjek

`scripts/seo-crawl.mjs` crawler begge live-domæner på et lokalt produktionsbuild
og tæller tekniske SEO-fejl: døde links og links gennem redirects, forældreløse
sider, title/description, canonical, hreflang, Open Graph, JSON-LD, overskrifter,
billed-alt, sitemap og robots. Det tager ca. 15 sekunder efter buildet.

```bash
pnpm run build
cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
node scripts/seo-crawl.mjs
```

`make seo` kører de samme tre trin.

Scriptet slutter med antallet af fund og exitkode 1, hvis der er nogen. Linjer
med `info_` er valg eller tekstspørgsmål og tæller ikke med. `IMAGES=1` henter
også alle delebilleder. En side med live-data kan give ét fund til eller fra: blokken
med nattens billigste elpriser på `/elbil` vises kun, når priserne er hentet.

## Fejlrapportering

Produktionsbuilds sender JavaScript-fejl til fejlspor. De bruger projekt 22 som
standard. Sæt build-variablen eller Docker-argumentet
`NEXT_PUBLIC_FEJLSPOR_DSN=""` for at slå rapportering fra, eller giv det et
testprojekts DSN ved lokal afprøvning. Udvikling, Vitest og CI-builds har
rapportering slået fra.

Giv `NEXT_PUBLIC_FEJLSPOR_RELEASE` commitens git-SHA ved build for at knytte fejl
fra både browser og server til en udgivelse. Serveren kan også læse
`FEJLSPOR_RELEASE` ved kørsel. Fejlhændelser indeholder fejltype, tekniske
stackframes, sidesti og sprog. Fejlbeskrivelsen er fast, så fritekst fra
undtagelser og afviste promises ikke kan sende beregningsdata videre.
Cachede V8-stacks udelades, når deres overskrift afviger fra fejlens aktuelle
navn og besked.

Appen fjerner alt, der ikke står på en fast liste, før en fejl sendes. På
serveren kører hver fejl gennem Fejlspors fælles filter (`vendor/fejlspor-filter`,
WebAssembly), som kun beholder kendte felter og kendte ord. Browseren bygger
fejlen fra den faste liste i `buildEvent` og henter ikke filteret, som fylder
1 MB. Kan en fejl ikke bygges eller renses, sendes kun fejltype, app og
tidspunkt. Det samme gælder på serveren efter 30 fejl på et minut, for en
rensning tager ca. 13 ms og optager tråden. `src/lib/fejlspor/persondata.test.ts` prøver begge veje med opdigtede
navne, mails, numre, adresser, cookies, tokens og fritekst.

Filteret opdateres ved at hente artefaktet `filter` fra en grøn kørsel af
`blood` på main i `mahope/fejlspor` og skrive commit og summer i `SHA256SUMS`.
Alle fejl har mærket `fejlspor_filter: "1"`, som Fejlspor i Blood kræver. På
serveren sætter filteret det, og i browseren sættes det, når fejlen er bygget
fra den faste liste. Det er altid den samme tekst. En serverklient uden filteret
får det ikke. Får `buildEvent` et nyt felt, skal det også være tilladt i det
fælles filter; en prøve sammenligner de to. Kun klientens navn og sidens adresse
eller rutedefinition (også i `tags.page`) må afvige, for de er faste tekster, som
filteret ikke kender.

Sidestien kommer fra en publiceret side eller en rutedefinition. Query,
fragment, cookies, request-body og traces indsamles ikke. Browseren sender højst
ti forskellige fejl pr. sidesti ved navigation, også ved tilbage og frem.
Serveren sender fejl asynkront, så et forsinket svar fra fejlspor ikke
forsinker brugerens fejlsvar.

Browseren bruger `fetch` med `keepalive` og uden cookies. Ved lukning kan
`NEXT_PUBLIC_FEJLSPOR_COOKIE_FREE_INGEST=1` aktivere `sendBeacon` for ventende
events, hvis ingest-værten med sikkerhed er cookiefri.

## Statistik (Umami)

Det danske site måles kun med Umami på `stats.mahoje.dk`, uden cookies,
storage og id'er. Det svenske site bruger samme Umami-script, men med den lille
before-send-hook i `src/lib/umami-scrub.ts` (kun sti plus utm_* og ref, gentagne
sidevisninger droppes). Plausible er helt væk. `beregner.no` har endnu intet
Umami-website-id og måles derfor ikke.
På det danske site går alle events gennem taksonomien i `src/lib/analytics-taxonomy.ts`, som
smider rå tal og fritekst væk; tal sendes kun som intervaller. Den centrale
tracker (`src/lib/analytics-tracker.ts`) startes fra
`src/instrumentation-client.ts` som en lazy chunk, når browseren er ledig, og
dækker alle sider. Intervalhjælperne ligger i `src/lib/analytics-buckets.ts`.
Eventlisten, script-opsætningen og de rapporter, der skal oprettes i Umami, står i
[`docs/analytics.md`](docs/analytics.md). Et nyt event skal erklæres i
`EVENT_SCHEMA`, ellers bliver det droppet.

## Designsystem

Farver, typografi og komponenter er beskrevet i `docs/design-system.md` og vist
live på `/design-system`. Alle farver er tokens i `@theme` i
`src/app/globals.css`. Nye beregnersider bygges i `CalculatorShell`
(`src/components/shell/`) med `NumberInput`, `ResultCard` og kontrollerne i
`src/components/ui/`. Dokumentet slutter med en guide til at flytte en
beregner over i skallen. Talfelter parser dansk komma og tusindtalspunktum med
`src/lib/parse-number.ts`.

## Tilgængelighed (WCAG 2.2 AA)

`scripts/axe-scan.mjs` kører axe-core mod et produktionsbuild i en rigtig browser: de vigtigste sider i
lys/mørk og mobil/desktop, plus åben menu, søgning og feltfejl. Med `--all` tager den hele sitemappet og
tjekker også, at ingen side er bredere end 320 px. Sådan kører du den, og hvad koden selv sørger for:
[docs/tilgaengelighed.md](docs/tilgaengelighed.md).

## Tidsværktøjer og enhedsomregnere (28/11-2026)

`/stopur`, `/timer`, `/pomodoro` og den danske `/nedtaelling` er bygget i
`CalculatorShell`. Logikken ligger i `src/lib/tidsvaerktoej.ts`: alle ure
regnes ud fra tidsstempler (`Date.now()` ind som argument), aldrig ved at
tælle tik, så de går rigtigt i en baggrundsfane. Browserdelen ligger i
`src/components/tid/hooks.ts`: Wake Lock, mellemrum/O/N som genveje (ikke i
felter, og mellemrum ikke på knapper), alarmlyd med Web Audio og
notifikation, når brugeren har givet lov. Første render læser aldrig uret, så
server- og klient-HTML er ens (testet i `tidsvaerktoejer.test.tsx`).
Pomodoro-tiderne står i `POMODORO_STANDARD` med kilde og `verifiedAt`.
`/nedtaelling` regner i Europe/Copenhagen-tid (`kbhTidspunkt`, også ved skift
til og fra sommertid). Dato og klokkeslæt står i adressen; navnet på
nedtællingen ligger kun i `#`, så det aldrig når serveren eller Umami. Den
svenske `/nedrakning` er uændret.

Enhedsomregnerne er par-sider på `/omregn/<fra>-til-<til>` (18 sider, ni par
og deres omvendte). Én tabel i `src/lib/omregn.ts` holder enhederne med deres
eksakte definitioner (NIST SP 811, BIPM) og pr. par: tabelværdier, typisk
brug, faldgruber og FAQ. Alle tal i teksterne regnes fra definitionerne. Én
skabelon, `src/app/[domain]/omregn/[par]/page.tsx`, bygger siderne; hver side er sin
egen canonical. `/omregn` er dansk-only (`danishOnlySections` i
`routing.ts`), siderne står i sitemap og søgning fra samme tabel, og
`/enheder` er hub. `/gram-til-dl` er sin egen side og linkes fra rumfangs-
parrene. Linkene går begge veje: `RelatedCalculators` viser under
"Omregn direkte" de par, hvis `relaterede` peger på den aktuelle side
(`parSomLinkerTil`), kun på dansk. Nyt par: tilføj det og dets omvendte i `PAR`, og testene i
`omregn.test.ts` tjekker titellængde, unikt indhold og links.

## Låneplan (annuitetslån og forbrugslån)

`src/components/LaaneplanBeregner.tsx` er den fælles låneberegner på
`/renteberegner` (variant `annuitet`) og `/forbrugslaan` (variant
`forbrugslaan`, kun dansk). Den regner ydelse, samlede renter, gebyrer og ÅOP,
viser annuitetslån og serielån side om side, en restgældsgraf, søjler med rente
og afdrag og en amortiseringsplan pr. år og måned. Matematikken ligger i
`src/lib/laaneplan.ts` (ÅOP løses med bisektion) og bygger på
`laanebeloeb.ts`; testene står i `laaneplan.test.ts`. Del-link bruger læsbare
parametre: `?beloeb=500000&rente=5&aar=30&stiftelse=1500&gebyr=25&type=annuitet`.
Skærmbilleder ligger i `docs/screenshots/annuitetslaan/`.

`/renteberegner` har kun denne ene beregner på dansk (den gamle `RenteBeregner`
bruges stadig på beraknare.se). Siden sætter `foldGebyrer`, så gebyrfelterne
ligger under "Gebyrer og ÅOP" (åbnes af et del-link med gebyr), og
`medBeloebTabel`, så tabellen "Hvor meget koster det at låne?"
(`LaanebeloebTabel`) følger de samme felter. Gamle del-links i formen
`?s=<base64>` (type `rente`) læses af `fraGammeltDelLink` og mappes til de nye
felter. Grafernes akser bruger `kortBeloeb` ("1 mio.", "500 t."), så øverste
tick ikke skæres af, også på mobil.

## Affiliate-links og sub-id

Alle affiliate-links går gennem `withSubid` (`src/lib/affiliate.ts`) via `AffiliateBox`, som
tilføjer et sub-id `mb.<side>.<placering>` (Adtraction `epi`, Partner-ads `uid`).
Hver `AffiliateBox` kræver et `placement`-prop. Format, kilder og hentning af
statistik pr. sub-id står i [docs/affiliate-subid.md](docs/affiliate-subid.md). Samme dokument beskriver
aktivering, klikbaseline og live-tjek for Lifesum på kalorieberegneren og Solvari på solcelleberegneren.

## AdSense

Annoncer er slået fra som standard. Ved build tænder
`NEXT_PUBLIC_ADSENSE_ENABLED=1` eller `true` for den manuelle annonceenhed,
hvis `NEXT_PUBLIC_ADSENSE_SLOT_RESULT` indeholder dens numeriske slot-id
(`NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM` er valgfri). Annoncer vises kun på det
danske domæne, højst én pr. beregnerside, og aldrig på
`/embed/*` eller siderne i `AD_FREE_PATHS`. Samtykket styres af Googles egen
CMP fra AdSense, og **Annonceindstillinger** i sidefoden åbner den igen.
Scriptet indlæses først, når browseren er ledig eller ved første interaktion.
**Skjul annoncer** (mobilmenu, sidefod og ved hver plads) slår annoncer og
Googles CMP fra i 30 dage på enheden (`localStorage`, ingen cookie).
Sæt flaget til `0` og byg igen for at fjerne pladser, script og link.

Se [.env.example](.env.example) og [annonceopsætningen](docs/annoncer.md)
for placering, samtykke og Docker-build.

## CVR-felt på /moms ("Din virksomhed")

Et valgfrit CVR-felt under momsberegneren på minberegner.dk viser momsstatus,
momsperiode og de næste momsfrister (med .ics-download) via cvrradar.dk. Et
afkrydsningsfelt uden flueben giver samtykke til, at virksomhedens netværk
(kun /24 eller /48 af IP-adressen) genkendes. Kun dansk, aldrig i `/embed`,
ingen cookies og intet om personer.

Slået fra som standard. `NEXT_PUBLIC_MOMS_CVR=1` ved build tænder feltet,
privatlivsafsnittet `#cvr` og ruten `/api/cvr`. Ruten kræver
`CVRRADAR_BEREGNER_NOEGLE` (hemmelig, kun på serveren). Momsperiode og frister kommer
fra cvrradar, som kun svarer for selskaber. IP-adressen læses fra `CF-Connecting-IP`
(Cloudflare), aldrig fra `X-Forwarded-For`. Kontrakt, regler og
miljøvariabler står i [docs/moms-cvr.md](docs/moms-cvr.md).

## Barselsdagpenge

`/barselsdagpenge` er sitets eneste barselsberegner (én beregner pr. side).
Den regner for lønmodtagere (fuldtid/deltid), selvstændige og ledige, med løn
under barsel fra arbejdsgiveren, fordeling af ugerne mellem mor og far/medmor
(11 øremærkede uger pr. forælder, op til 13 uger kan overdrages) og et skøn over
beløbet efter skat.

- Beregning og regler: [`src/lib/barselsdagpenge.ts`](src/lib/barselsdagpenge.ts)
  (genbruger `ugesats()` og skatteestimatet fra barselsplanlæggeren).
- Satser og kilder med dato: `barsel` i `src/lib/satser/<år>.ts` (aliaset
  `BARSEL_2026` findes stadig). 2027-maksimum er endeligt (VEJ 10379 af 11/12-2026) og gælder fra 4. januar 2027; barselsplanlæggeren bruger satsen for det år, hver uge begynder i. Regelgrundlag: [docs/barsel/regler-2026.md](docs/barsel/regler-2026.md).
- Tests: `src/lib/barselsdagpenge.test.ts` (kendte eksempler) og `src/app/[domain]/barselsdagpenge/page.test.tsx`.
- Annoncer: kun godkendte programmer, mærket "Annonce". A-kasse-boksen bruger ASE
  (Adtraction, `src/lib/adtraction.ts`). Det Faglige Hus er ikke godkendt til denne side.
- Skærmbilleder (desktop, mobil, mørk): [docs/screenshots/barselsdagpenge/](docs/screenshots/barselsdagpenge/).
  Med 2027-satserne, sammen med aldersopsparing, graviditetsuge, påskeferie og bilartiklen:
  [docs/screenshots/barsel-pension-2027/](docs/screenshots/barsel-pension-2027/).

## Valutaomregner og par-sider

`/valuta` (dansk) er bygget i `CalculatorShell` med `ValutaOmregner`. Kurserne
hentes på serveren i rækkefølgen Danmarks Nationalbank → ECB (frankfurter.dev)
→ de faste `VEJLEDENDE_KURSER`, så siden aldrig er tom, og kilden og kursdatoen
står altid ved resultatet. Alle kald har `next.revalidate` på en time.
Kurserne regnes ikke om i browseren, og der hentes intet fra browseren.

- Ren logik: [`src/lib/valuta.ts`](src/lib/valuta.ts) (omregning, rækkefølge med de mest brugte først,
  par-sider, beløbstabel, kurshistorik), tekster i `src/lib/valuta-indhold.ts`, hentning i
  `src/lib/valutakurser-server.ts`.
- Par-sider: `/valuta/<fra>-til-<til>` for de otte par i `VALUTA_PAR`, med kursdato, tabel over
  typiske beløb og 30 dages historik fra ECB. Kun på dansk. Andre domæner giver 404.
- Den svenske `/valuta` er frosset og bruger stadig `ValutaBeregner`.
- Tests: `src/lib/valuta.test.ts`, `src/components/ValutaOmregner.test.tsx`.

## Kørselsgodtgørelse

`/koerselsgodtgoerelse` regner skattefri kørselsgodtgørelse pr. tur, måned og år
for bil/MC (høj sats til 20.000 km pr. arbejdsgiver pr. år, lav sats derover) og
cykel/knallert. Satserne for 2026 og 2027 ligger i
[`src/lib/satser-koerselsgodtgoerelse.ts`](src/lib/satser-koerselsgodtgoerelse.ts) med kilde
(skat.dk, Skatterådet 17/11-2026) og `verifiedAt`. Beregneren starter på `AKTIVT_AAR`.
Tests: `src/lib/koerselsgodtgoerelse.test.ts`, `src/components/KoerselsgodtgoerelseBeregner.test.tsx`.

Skærmbilleder (390×844 lys og mørk, 1440×900, før og efter for `/valuta`):
[docs/screenshots/valuta-koersel/](docs/screenshots/valuta-koersel/).

## Elpris i dag

`/elpris-i-dag` viser dagens og morgendagens spotpris for DK1 og DK2 pr. time og
pr. kvarter, prisen med og uden afgifter og de billigste sammenhængende 1, 2 og 3
timer fra nu. Prisområdet står i URL'en (`?omraade=DK1`), ikke i en cookie. Siden er
statisk med `revalidate = 300`, så browseren læser området og skifter til sit eget ur
efter mount.

- Kilde: Energi Data Service, datasættet `DayAheadPrices` (15-minutters priser fra
  1/10-2025; `Elspotprices` slutter 30/9-2025). `start`/`end` i API'et er dansk
  dato. Tider regnes på `TimeUTC`, så 23- og 25-timersdøgn ved sommertid/vintertid
  bliver rigtige.
- Hentes kun på serveren: [`src/lib/energi/elpris-i-dag-server.ts`](src/lib/energi/elpris-i-dag-server.ts)
  (`unstable_cache`, 15 min, og 5-minutters nøgler kl. 12:45-15:00). Fejler kilden,
  vises sidste gode hentning med tidsstempel; uden den en tom tilstand, aldrig 500.
  En tom side gemmes kun i 20 sekunder, og browseren henter den selv igen op til
  fire gange på to minutter. Så varer en tom side fra et build kun kort.
- Satser med kilde og `verifiedAt`: `ELPRIS_SATSER` i
  [`src/lib/energi/elpris-satser.ts`](src/lib/energi/elpris-satser.ts) (elafgift, moms,
  Energinets tariffer og en typisk C-kundes nettarif som fallback, med sommer- og vintertarif pr. periode). Nettarif og
  Energinets tariffer hentes live fra `DatahubPricelist`, elafgiften altid fra satsfilen.
- Logik og tests: `src/lib/energi/elpris-i-dag.ts`, `elpris-i-dag-hent.ts` med fixtures
  i `src/lib/energi/__fixtures__/`.

## Skatteberegning (én fælles motor)

Al indkomstskat regnes af `beregnSkat(input, satser)` i
[`src/lib/skattefordeling.ts`](src/lib/skattefordeling.ts). Løn efter skat,
brutto/netto, skatteprocent, topskat, barsel/dagpenge-estimaterne og
`/api/v1/loen` kalder den, så sitet kun viser én nettoløn for samme input.

- Bundskat af personlig indkomst minus personfradrag. Beskæftigelses- og
  jobfradrag regnes af lønnen før AM-bidrag og sænker kun kommune- og kirkeskat.
- Skatteloftet (44,57 %) giver nedslag i mellemskatten i de dyreste kommuner.
- Satser: `satserFor(aar).skat` med kilder i `skatKilder` (`src/lib/satser/`).
  Kommune- og kirkeskat for alle 98 kommuner står i `src/lib/kommuner.ts`
  (svmn.dk's regneark for 2026), og `kommunerFor(aar)` lægger hvert års
  ændringsliste oveni.
- `/api/v1/loen` har samme svarform som før. `skat.topskat` indeholder også
  toptopskatten, så delbeløbene summerer til `skat.total`.
- Tests: `src/lib/skattefordeling.test.ts` (håndregnede eksempler),
  `src/lib/kommuner.test.ts` og `src/app/api/v1/loen/route.test.ts`.

## Satser pr. år

Alle årsafhængige satser står i én fil pr. år: `src/lib/satser/2026.ts` og
`src/lib/satser/2027.ts`. Begge har typen `DanskeSatser` (`types.ts`), så
compileren afviser en årsfil, der mangler et felt. `src/lib/satser/index.ts`
har `satserFor(aar)` og vælger året ud fra datoen:

- `AKTIVE_SATSER`: satserne i kraft (skat og SU fra 1. januar, barsels- og
  sygedagpenge fra første mandag i januar, ferieåret fra 1. september).
- `AKTIVT_AAR` / `VIST_SATS_AAR`: året, sitet viser i titler, FAQ og som
  standard i årsvælgeren. Det skifter allerede 1. december.
- Datoen er `SATS_DATO` (ISO-dato). `next.config.ts` sætter den til byggedatoen,
  så server og browser er enige. Statiske sider skifter derfor år, når sitet
  bygges på eller efter skiftedatoen. Byg med `SATS_DATO=2026-12-01` for at se
  sitet, som det ser ud 1. december.
- Testene kører med dagens dato og skal være grønne på enhver dato. En test,
  der dømmer et beløb, låser sit år (`satserFor(2026)` eller en mock af
  `@/lib/aktivt-aar`) eller regner forventningen ud fra `satserFor(AKTIVT_AAR)`.
  CI kører hele suiten med dagens dato og med de kommende skiftedatoer, 1/12 og
  første mandag i januar (jobbet `test` i `.github/workflows/ci.yml`). Lige nu er
  det kun satsskiftet for barsel og sygedagpenge, `2027-01-04`; 1/1 og 16/1 er
  ikke dækket. Lokalt: `SATS_DATO=2027-01-04 pnpm test`.
- `/api/health` viser `satser.foraeldet: true`, når bygget er ældre end et
  årsskifte (1/12, 1/1 og 16/1, hvor titlerne slipper det gamle år), så overvågningen kan bede
  om et nyt deploy. Se `docs/satser-aarsskifte.md`.

Satser, som ministeriet ikke har offentliggjort endnu, står med sidste års værdi
i `foreloebige`, og beregneren viser "Foreløbig sats, opdateres når ministeriet
offentliggør 2027-satsen" (`ForeloebigSats`). Titler, FAQ og schema skriver
"(foreløbig sats)" efter et foreløbigt beløb (`foreloebigMarkering`). Skat-, løn-,
fradrags-, arve-, gave-, pensions- og ydelsesberegnerne har en årsvælger (`AarVaelger`).
Vælger den besøgende et andet år, står det i adressen (`?aar=2026`), og al tekst på
siden følger med (`AarIndhold`, `src/lib/valgt-aar.ts`). Standardåret har ingen
parameter, canonical er altid adressen uden, og kun standardåret er i HTML'en, så der
ikke opstår dobbelte sider. Et år uden satsfil ignoreres (`src/lib/aar-fra-url.ts`).
Fra 2027 hører søskende til den nærmeste familie ved arv og gave.
De gamle `*_2026`-navne i `src/lib/satser-2026.ts` er tynde aliaser.

Tjeklisten til næste årsskifte: [docs/satser-aarsskifte.md](docs/satser-aarsskifte.md).
Tests: `src/lib/satser/satser.test.ts` (felter, foreløbige satser, officielle
eksempler for begge år) og `src/lib/satser/visning-2027.test.ts` (ingen
2026-beløb på satssiderne, når året er 2027).

### Adresseopslag (BBR og matrikel)

`/api/bbr` slår areal, byggeår og grundareal op hos Datafordeleren med
`DATAFORDELER_API_KEY`. Fejler opslaget, svarer ruten 200 med `tilgaengelig: false`, og
beregneren virker uden. Derfor ses en afvist nøgle ikke på siden.
`scripts/minb-bbr-tjek.py` slår et hus op på minberegner.dk og minboligskat.dk hver time
fra cron på web-4 og sender en alarm efter to fejl i træk:
`20 * * * * $HOME/bin/minb-bbr-tjek.py >> $HOME/.local/state/minb-bbr-tjek/run.log 2>&1`. Kopien i `~/bin` skal lægges
ud igen, når scriptet ændres. Alarmen gentages efter 24 timer, og der kommer én besked, når
opslaget virker igen. Tilstanden ligger i `~/.local/state/minb-bbr-tjek/state.json`, og
nøglen til alarmen læses fra `~/.config/mahope/relay-token`.

### Blogindlæg om næste års satser

De otte 2027-indlæg (alle `/blog/`-slugs med `2027`) bygges af `src/lib/blog-2027.ts`
(satser, formattering, eksempelinput og kalenderhjælpere) og
`src/lib/blog-2027-meta.ts` (titel, beskrivelse, beregner, relaterede indlæg og
det 2026-indlæg, der linker videre). Siderne bruger rammen i
`src/components/blog/Artikel2027.tsx` på designsystemets tokens. Ingen tal må
skrives i hånden i indlæggene: `src/lib/blog-2027.test.ts` scanner kilden for
cifre og låser titel (under 60 tegn), beskrivelse (under 155), links begge veje
(`blog-kobling.ts`), sitemap og blogoversigt. Knappen til beregneren sender
`?aar=2027` med. 2026-indlæg om samme emne viser `<NyereUdgave />` øverst.

## Job og ydelser (opsigelse, fratrædelse, fleksjob, førtidspension, tidlig pension)

Fem sider i `CalculatorShell`: `/opsigelsesvarsel`, `/fratraedelsesgodtgoerelse`,
`/fleksjob`, `/foertidspension` og `/tidlig-pension`. Titler, beskrivelser og FAQ
står i `src/lib/job-ydelser-sider.ts` (spredt ind i `page-data.ts`), så alle
beløb læses fra satsfilen for det viste år.

- Logik med tests: `opsigelse.ts` (funktionærloven § 2, § 2 a og § 5, stk. 2;
  prøvetidens 14 dage gælder, når opsigelsen gives inden prøvetidens udløb; datoer som ISO-tekst i UTC, så server og browser er enige), `fratraedelse.ts`
  (LL § 7 U, skat via den fælles motor; den gamle pensionsundtagelse i
  § 2 a, stk. 3 er ophævet og indgår ikke), `fleksjob.ts` (§ 123 og
  vejledningens eksempler), `foertidspension.ts` (§§ 32 a og 32 c) og
  `tidlig-pension.ts` (§§ 26 h, 32 e og 32 h; genbruger `pensionsalder.ts`).
- Satser: `foertidspension`, `tidligPension`, `fleksjob` og `fratraedelse` i
  `src/lib/satser/<år>.ts`. Tidlig pension følger reglerne fra 1/1-2027:
  højere månedsbeløb for alle og op til 4 år for årgang 1963-1965.
- Standarddatoer i formularerne kommer fra `SATS_DATO` (`standardDatoIso()`),
  aldrig fra `new Date()` under render.

## Lommeregner og tilfældige værktøjer (29/11-2026)

Seks danske sider (daOnly) i `CalculatorShell`: `/lommeregner`, hubben
`/tilfaeldig`, `/lykkehjul`, `/plat-eller-krone`, `/terning` og
`/lodtraekning` (inkl. tilfældigt tal i et interval, ankeret `#tal`).

- Udtryk regnes af `evaluateExpression` i
  [`src/lib/lommeregner.ts`](src/lib/lommeregner.ts): rekursiv nedstigning,
  aldrig `eval`/`Function`, og fejlinput giver `{ ok: false }` i stedet for en
  exception. Procent følger lommeregner-reglen (`200+10%` = 220), og visningen
  rundes til 12 betydende cifre (`0,1+0,2` = 0,3). Historikken ligger kun i
  komponentens state.
- Tilfældighed kommer fra `crypto.getRandomValues` via
  [`src/lib/tilfaeldig.ts`](src/lib/tilfaeldig.ts) med rejection sampling
  (`randomInt`), Fisher-Yates til vindere og Floyds algoritme til tal uden
  gentagelser. Der trækkes kun ved klik, så server-HTML'en er deterministisk.
  Testene injicerer en seedet kilde (`seededSource`) og kører chi-i-anden.
- Lykkehjulet deler felterne i URL-fragmentet (`#n=…`), som hverken sendes til
  serveren eller med i Referer. Et analytics-script kan læse `location.href` med
  fragment, så et inline-script (kun på det danske site) i `<head>`
  ([`src/lib/lykkehjul-fragment-privacy.ts`](src/lib/lykkehjul-fragment-privacy.ts))
  flytter fragmentet ud af adressen, før analytics indlæses. "Del hjulet"
  kopierer linket uden at lægge det i adresselinjen.
  Animationen springes over ved `prefers-reduced-motion`, og vinderen står i
  `ResultCard`s `aria-live`-region.
- Metadata og FAQ står i `src/lib/page-data-tilfaeldig.ts`, og alle tal i
  teksten regnes af de samme funktioner (`regn()`, `diceSumTable`,
  `TILFAELDIG_FAKTA` med kilde og `verifiedAt`).
- Tests: `src/lib/lommeregner.test.ts`, `src/lib/tilfaeldig.test.ts`,
  `src/lib/page-data-tilfaeldig.test.ts`, `src/components/LommeregnerBeregner.test.tsx`,
  `src/components/TilfaeldigeVaerktoejer.test.tsx` og `src/app/[domain]/tilfaeldige-sider.test.tsx`.

## Titler og direkte svar (GSC-løft, 21/11-2026)

Sider med høj placering og lav CTR har fået en titel, der matcher søgningen, og et
direkte svar øverst (kun minberegner.dk; beraknare.se er urørt):

- `/tidszone`: titel og svarblok "Hvilken tidszone er Danmark i?" (CET/CEST).
- `/dato`: titel dækker "dage mellem to datoer"; sæsonlinket til 1. december står i brødteksten.
- `/ugenummer`: dagens ugenummer øverst og, fra 22/12-2026, i titel og metabeskrivelse ("Uge 52: hvilken uge er vi i? Ugenummer 2026", med ISO-året ved årsskiftet). Begge følger sidens `revalidate` på 300 s.
- `/boligstoette` ("uden login") og `/promille` ("promille beregner"): kun titel/beskrivelse.
- `/dage-til/1-advent`: fik oprindeligt en titel med år, ugedag og dato. Se CTR-opdateringen nedenfor.

Tests: `src/lib/gsc-titler.test.ts`, `src/app/[domain]/ugenummer/page.test.tsx`, `src/app/[domain]/tidszone/page.test.tsx`.

## Årstal i titler i overgangen (issue #92)

Titlerne på `/su`, `/barselsdagpenge` og `/rentefradrag` nævner både det gamle og det nye år ("2026 og 2027") til og med 15. januar, derefter kun det nye. Logikken ligger i `src/lib/aarstal-overgang.ts` og afgøres ved byggetidspunktet: sitet skal bygges om efter 15. januar, ellers står begge år til næste deploy. Første afsnit på de tre sider bruger samme årstal. `/api/health` viser `satser.foraeldet: true`, når bygget stadig har begge år efter 15. januar.

## Titler og interne links, runde 2 (22/12-2026)

Kun minberegner.dk. Tallene i titler, beskrivelser og tabeller regnes af sidens egen logik:

- `/elberegner`: apparatliste, formel og eksempelpris ligger i `src/lib/elforbrug.ts` og bruges af både beregneren og teksten.
- `/opsparing`: tabellen «1.000 kr. om måneden» kommer fra `maanedsopsparingTabel()` i `src/lib/opsparing.ts`.
- `/arbejdsdage`: titlen har årets antal arbejdsdage. Fra 1. december svarer siden for næste år (`arbejdsdageVist()`).
- `/boernepenge`: `Boernepenge2027` viser udbetalingsdatoer og ændringer fra 2026. Den vises kun, når `AKTIVT_AAR` er 2027. Ret eller fjern den ved næste årsskifte.
- `RegnVidere` på `/afstand-mellem-adresser`, `/dato`, `/tidsberegner` og `/bmi`: links i `src/lib/regn-videre.ts`, målt som `intern_link` med zonen `regn-videre`.

Tests: `src/lib/seo-titler-runde2.test.ts`, `src/components/RegnVidere.test.tsx`, `src/components/Boernepenge2027.test.tsx`.

## Danske CTR-titler (28/11-2026)

20 prioriterede beregnersider har nye sidetitler og metabeskrivelser. Titlerne
på `/dage-til/*` ligger fast, mens nedtællingen opdateres på siden. Satsåret i
beregnermetadata er `AKTIVT_AAR` i `src/lib/aktivt-aar.ts`. Det følger datoen
(se Satser pr. år nedenfor).

[Se titelændringer og måleplan for Search Console](docs/audit-2026-11/ctr-titler.md).

Undtagelse: påske, påskeferie, vinterferie, sommerferie og efterårsferie har
`metaTitle` i `src/lib/dage-til.ts` med `{aar}`, så titlen nævner det år,
nedtællingen går til («Påske 2027: …»). Siderne viser også en årstabel for
2026-2028 fra `dageTilAarsTabel()` i `src/lib/kalender.ts`.

`/dage-til/1-december` har en fast titel uden dagtal («Hvor mange dage er der til
1. december? Dagens tal») og et valgfrit `links`-felt i `DageTilCopy`, som
`DageTilPage` viser som «Se også». `/gaeldsfri` regner med `simulerAfvikling()` i
`src/lib/gaeldsfri.ts`, og `/aegloesning` og `/brok` regner deres eksempeltabeller
med beregnernes egne funktioner (`aegloesning.ts`, `decimalTilBrok()` i `brok.ts`).

## Kalender og helligdage (28/11-2026)

- `/kalender/[aar]` viser 2026, 2027 og 2028 (`KALENDER_AAR` i
  `src/lib/kalender.ts`; udvid listen for flere år, så følger sitemap og links
  med). `/kalender` viser indeværende år og fra 1. december det næste, og dens
  canonical er årssiden. Siden findes kun på dansk.
- Ugenumre følger ISO 8601, helligdage kommer fra `src/lib/helligdage.ts`, og
  påsken regnes af `easterSunday()` i `src/lib/dage-til.ts`.
- Flagdage står i `FLAGDAGE_SATS` med kilde (Justitsministeriet) og
  `verifiedAt`. Tjek listen hvert år, for ministeriet kan tilføje dage.
- Skoleferier står i `src/lib/skoleferie-sats.ts`. Kun sommerferiens start er
  lov; resten er den typiske uge, og siderne siger, at kommunerne bestemmer.
- Print: `src/components/kalender/kalender-print.css` sætter A4 liggende. «Print
  året» giver én side, «Print måned» én side for den valgte måned.
- `/helligdage` (dansk) ligger i `CalculatorShell` med næste år øverst fra
  1. oktober (`helligdagePrimaertAar`) og det andet år som egen sektion. Den
  svenske `/helgdagar` er uændret.
- Skærmbilleder: `docs/audit-2026-11/kalender-shots/`.
- Nedtællingen til påskeferien går til mandagen før påskedag. Eksemplet fra
  København på `/dage-til/paaskeferien` følger [kommunens ferieplaner](https://www.kk.dk/borger/dagtilbud-og-skole/skole-og-fritid/vejledende-ferieplan-for-skoleaaret-i-koebenhavns-kommune)
  for 2026/27 og 2027/28. Opdatér det, når den næste plan er offentliggjort.

## Bilberegner og bilartikel

Bilartiklen i `src/app/[domain]/blog/` bruger [FDM's bilbudget for 2026](https://fdm.dk/nyheder/nyt-om-trafik-og-biler/hvad-koster-det-at-holde-bil-i-2026-faa-svaret-her)
for tre købspriser. Ret årsbeløbene og den synlige kildedato samtidig. Artiklen
regner selv månedsbeløbene ud fra årsbeløbene.
