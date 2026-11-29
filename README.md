# Beregner.dk

Next.js-beregnere til minberegner.dk, beraknare.se og beregner.no.

## Udvikling

Projektet bruger Node.js 26 LTS, Next.js 16.4, React 19.3, TypeScript 7 og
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
Sidestien kommer fra en publiceret side eller en rutedefinition. Query,
fragment, cookies, request-body og traces indsamles ikke. Browseren sender højst
ti forskellige fejl pr. sidesti ved navigation, også ved tilbage og frem.
Serveren sender fejl asynkront, så et forsinket svar fra fejlspor ikke
forsinker brugerens fejlsvar.

Browseren bruger `fetch` med `keepalive` og uden cookies. Ved lukning kan
`NEXT_PUBLIC_FEJLSPOR_COOKIE_FREE_INGEST=1` aktivere `sendBeacon` for ventende
events, hvis ingest-værten med sikkerhed er cookiefri.

## Designsystem

Farver, typografi og komponenter er beskrevet i `docs/design-system.md` og vist
live på `/design-system`. Alle farver er tokens i `@theme` i
`src/app/globals.css`. Nye beregnersider bygges i `CalculatorShell`
(`src/components/shell/`) med `NumberInput`, `ResultCard` og kontrollerne i
`src/components/ui/`. Dokumentet slutter med en guide til at flytte en
beregner over i skallen. Talfelter parser dansk komma og tusindtalspunktum med
`src/lib/parse-number.ts`.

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
statistik pr. sub-id står i [docs/affiliate-subid.md](docs/affiliate-subid.md).

## AdSense

Annoncer er slået fra som standard. Ved build tænder
`NEXT_PUBLIC_ADSENSE_ENABLED=1` eller `true` for den manuelle annonceenhed,
hvis `NEXT_PUBLIC_ADSENSE_SLOT_RESULT` indeholder dens numeriske slot-id.
Det danske samtykkebanner og Cookieindstillinger i sidefoden vises kun, når
både flaget og det numeriske slot-id er sat. Brugere kan ændre deres gemte valg
under Cookieindstillinger. Sæt flaget til `0` og byg igen for at slå annoncerne
fra og skjule banneret og linket.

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
- Satser og kilder med dato: `BARSEL_2026` i `src/lib/satser-2026.ts`
  (Borger.dk, barselsloven). Regelgrundlag: [docs/barsel/regler-2026.md](docs/barsel/regler-2026.md).
- Tests: `src/lib/barselsdagpenge.test.ts` (kendte eksempler) og `src/app/barselsdagpenge/page.test.tsx`.
- Annoncer: kun godkendte programmer, mærket "Annonce". A-kasse-boksen bruger ASE
  (Adtraction, `src/lib/adtraction.ts`). Det Faglige Hus er ikke godkendt til denne side.
- Skærmbilleder (desktop, mobil, mørk): [docs/screenshots/barselsdagpenge/](docs/screenshots/barselsdagpenge/).

## Skatteberegning (én fælles motor)

Al indkomstskat regnes af `beregnSkat(input, satser)` i
[`src/lib/skattefordeling.ts`](src/lib/skattefordeling.ts). Løn efter skat,
brutto/netto, skatteprocent, topskat, barsel/dagpenge-estimaterne og
`/api/v1/loen` kalder den, så sitet kun viser én nettoløn for samme input.

- Bundskat af personlig indkomst minus personfradrag. Beskæftigelses- og
  jobfradrag regnes af lønnen før AM-bidrag og sænker kun kommune- og kirkeskat.
- Skatteloftet (44,57 %) giver nedslag i mellemskatten i de dyreste kommuner.
- Satser: `SATSER_2026` med kilder i `SATSER_2026_KILDER`
  (`src/lib/satser-2026.ts`). Kommune- og kirkeskat for alle 98 kommuner står i
  `src/lib/kommuner.ts`, indlæst fra svmn.dk's regneark for 2026.
- `/api/v1/loen` har samme svarform som før. `skat.topskat` indeholder også
  toptopskatten, så delbeløbene summerer til `skat.total`.
- Tests: `src/lib/skattefordeling.test.ts` (håndregnede eksempler),
  `src/lib/kommuner.test.ts` og `src/app/api/v1/loen/route.test.ts`.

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
  serveren eller med i Referer. Plausibles script læser `location.href` med
  fragment, så et inline-script i `<head>`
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
  `src/components/TilfaeldigeVaerktoejer.test.tsx` og `src/app/tilfaeldige-sider.test.tsx`.
- Skærmbilleder: [docs/screenshots/tilfaeldige-vaerktoejer/](docs/screenshots/tilfaeldige-vaerktoejer/).

## Titler og direkte svar (GSC-løft, 21/11-2026)

Sider med høj placering og lav CTR har fået en titel, der matcher søgningen, og et
direkte svar øverst (kun minberegner.dk; beraknare.se er urørt):

- `/tidszone`: titel og svarblok "Hvilken tidszone er Danmark i?" (CET/CEST).
- `/dato`: titel dækker "dage mellem to datoer"; sæsonlinket til 1. december står i brødteksten.
- `/ugenummer`: titel "Hvilken uge er vi i?" og dagens ugenummer øverst (regnet pr. kald).
- `/boligstoette` ("uden login") og `/promille` ("promille beregner"): kun titel/beskrivelse.
- `/dage-til/1-advent`: fik oprindeligt en titel med år, ugedag og dato. Se CTR-opdateringen nedenfor.

Tests: `src/lib/gsc-titler.test.ts`, `src/app/ugenummer/page.test.tsx`, `src/app/tidszone/page.test.tsx`.

## Danske CTR-titler (28/11-2026)

20 prioriterede beregnersider har nye sidetitler og metabeskrivelser. Titlerne
på `/dage-til/*` ligger fast, mens nedtællingen opdateres på siden. Satsåret i
beregnermetadata styres via `AKTIVT_AAR` i `src/lib/aktivt-aar.ts`. Skift først
året, når beregnerne har satserne for det nye år.

[Se titelændringer og måleplan for Search Console](docs/audit-2026-11/ctr-titler.md).
