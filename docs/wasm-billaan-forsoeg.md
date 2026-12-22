# Forsøg: billånsberegneren i WASM (Blood)

Målt 22. december 2026 på `/billaan`.

## Konklusion

**Nej, WASM er ikke bedre her, og siden er ikke ændret.** Udregningen giver de
samme viste tal, men siden bliver 6,9 KB tungere (brotli), henter én fil mere,
og intet hastighedstal blev målbart bedre. Selve udregningen tager under et
titusindedel millisekund pr. tastetryk. Der er ikke noget at vinde ved at gøre
den hurtigere, og i WASM blev den tilmed langsommere.

Det gælder også den tungeste beregner på sitet, `/renteberegner`. Dens tid går
til at formatere tal, ikke til at regne. Dér kan JavaScript gøres markant
hurtigere uden WASM (se "Den tungeste beregner").

Beslutningsreglen var: vægten må ikke stige, intet hastighedstal må blive
værre, og mindst ét skal blive mærkbart bedre. Det første og det sidste krav er
ikke opfyldt.

## Målinger

"Kontrol" er det samme build som "TypeScript", målt en gang til. Forskellen
mellem de to er støj.

| `/billaan`, danske domæne | TypeScript | WASM | Kontrol |
|---|---|---|---|
| JavaScript i HTML'en, rå | 767.285 B | 780.247 B (+12.962) | |
| JavaScript i HTML'en, brotli 11 | 209.121 B | 216.049 B (+6.928) | |
| Overført i alt, gzip | 306,2 KB | 315,2 KB | 306,2 KB |
| Requests (heraf JavaScript) | 27 (19) | 28 (20) | 27 (19) |
| LCP | 784 ms (428-1568) | 704 ms (480-2108) | 736 ms (572-968) |
| TBT | 477 ms (302-966) | 471 ms (288-799) | 479 ms (311-664) |
| Script ved indlæsning, CPU-tid | 705 ms (499-831) | 744 ms (562-874) | 674 ms (535-851) |
| Script pr. tastetryk, CPU-tid | 35,5 ms (30,9-43,6) | 34,2 ms (30,7-43,9) | 37,5 ms (28,0-39,2) |
| Svartid pr. tastetryk, median | 80 ms (64-120) | 72 ms (56-128) | 72 ms (56-120) |
| Svartid pr. tastetryk, værste | 136 ms (104-376) | 136 ms (88-320) | 128 ms (112-400) |

Median af 11 kørsler (mindste-største), mobilskærm og 4 gange langsommere CPU.

| Lighthouse 13.8, mobil, 7 kørsler | TypeScript | WASM |
|---|---|---|
| Score | 90 (76-97) | 92 (84-96) |
| LCP | 925 ms (917-2872) | 923 ms (916-2314) |
| TBT | 395 ms (182-827) | 336 ms (240-619) |
| CLS | 0 | 0 |
| Overført | 329,3 KB | 338,3 KB |

TBT i Lighthouse ser lavere ud med WASM, men de to spænd overlapper næsten
helt, og de 11 kørsler ovenfor viser ingen forskel (477 mod 471 ms). Det er støj,
ikke en gevinst.

| Selve udregningen | TypeScript | WASM |
|---|---|---|
| Størrelse | 283 B minificeret, 78 B brotli i bundtet | 9.306 B modul, 5.458 B brotli |
| Ét kald, Chrome 159 | 59 ns | 99 ns |
| Ét kald, Node 26 | 69 ns | 126 ns |
| Opstart i Chrome, inkl. første kald | ingen | 1,6-4,2 ms (median 3,2) |

Funktionen fylder altså 78 bytes. Selv et WASM-modul uden overhead kan ikke
gøre siden lettere. Halvdelen af modulet er data, næsten kun tabeller til `pow`.
TypeScript-versionen skal desuden blive i bundtet, fordi de andre landes sider
bruger den, og fordi nogle browsere har WASM slået fra.

## Er tallene ens?

Ja, alt det, siden viser, er ens i alle 257.130 sammenligninger i Node: fire
beløb i hele kroner, ÅOP og pris pr. km med to decimaler.

| Input | Antal | Ens på hver bit | Ens som vist |
|---|---|---|---|
| Fast gitter i felternes område | 79.050 | 78.999 | 79.050 |
| Tilfældige i felternes område, fast seed | 100.000 | 99.835 | 100.000 |
| Tilfældige uden for området, også negative | 50.000 | 49.914 | 50.000 |
| Kanttilfælde: 0, -0, NaN, uendelig, 1e300, udbetaling lig med eller over prisen, 0 måneder, 0 % | 28.080 | 28.080 | 28.080 |

I Chrome 159 var 99.801 af 100.000 andre tilfældige input ens på hver bit, og
alle havde samme afrundede tal.

Afvigelserne har to årsager:

- **Sidste bit i `pow`.** Blood og V8 afrunder af og til forskelligt.
  Ved meget lav rente ligger `(1 + r)^n` tæt på 1. Når 1 trækkes fra, bliver
  den lille forskel forstørret. Den største relative forskel på et tal var
  3 · 10⁻¹¹ i felternes område og 2 · 10⁻⁹ uden for. Resten af udregningen er de
  samme operationer i samme rækkefølge.
- **`pow(1, NaN)` og `pow(±1, ±uendelig)`.** JavaScript giver NaN, mens Blood
  følger C og giver 1. Første udgave afveg derfor i 528 kanttilfælde. Det blev
  rettet med en særregel, og tabellen viser tallene bagefter. Felterne på siden
  kan ikke nå de input.

## Den tungeste beregner

138 danske beregnersider blev målt ved at ændre op til otte felter på hver og
aflæse CPU-tiden pr. opdatering (uden kunstigt langsom CPU). Otte sider har
ingen felter, der kunne styres på den måde. De seks tungeste blev målt igen én
ad gangen:

| Side | Script pr. opdatering |
|---|---|
| `/renteberegner` | 76 ms |
| `/skatteprocent` | 24 ms |
| `/barselsplanlaegger` | 22 ms |
| `/opsparing` | 18 ms |
| `/dato` | 17 ms |
| `/loen-efter-skat` | 10 ms |

På `/renteberegner` går cirka 61 af de 76 ms til `formatNumber` i
`src/lib/format.ts`. Kun cirka 5 ms er beregning, nemlig ÅOP, som findes ved at
prøve sig frem med mange potenser. Potenser var ikke hurtigere i WASM
ovenfor, og selv en gratis beregning ville kun fjerne 5 af 76 ms. **WASM ville
ikke kunne mærkes.**

Årsagen til de 61 ms er, at `formatNumber` opretter en ny `Intl.NumberFormat`
for hvert tal i afdragstabellen. Det koster 47,8 µs pr. tal mod 0,8 µs, hvis den
samme bruges igen (målt i Node 26). Genbrug i `format.ts` vil derfor kunne
fjerne det meste af ventetiden og hjælpe alle sider, der bruger filen. Det er
ikke gjort her, fordi filen også bruges af de frosne sites.

## Metode

- Før: `master` 16ccec5b. Efter: samme kode med prototypen slået til.
  Begge er produktions-builds kørt som standalone-server lokalt. Kald til
  andre domæner var blokeret, så annoncer og statistik indgår ikke.
- Målingerne skiftede mellem builds i samme kørsel. Serveren havde meget andet
  arbejde (load 35-50 på 16 kerner), så de absolutte tider er for høje, og
  små forskelle kan ikke ses. Vægt, requests og antal ens tal påvirkes ikke.
- "Svartid" er browserens Event Timing for tastetryk i feltet "Bilens pris".
  Den måles i trin på 8 ms og er ikke Googles INP fra rigtige besøgende.
- WASM fik gunstige vilkår: mindste build (`--opt z`), lagt i JavaScript som
  base64 og startet synkront, så der ikke skulle ventes på en ekstra fil.
- Kun Chrome og Node er målt. Safari og Firefox er ikke afprøvet.

Gentag sidemålingen med `scripts/maal-side.mjs`. Prototypen, Blood-koden med
property-tests og sammenligningen ligger i commit `d6419dc4` på grenen
`feat/wasm-billaan-forsoeg`. Compileren var Blood 0.0.19 med SHA-256
`1ed9c1a2…b9c8` og Clang 19.1.1.

## De andre landes sider

Prototypen er fjernet, så hverken `src/`, `locales/`, `public/` eller
build-opsætningen er ændret i forhold til `master`. Et nyt build fra denne gren
gav nøjagtig de samme JavaScript-filer som `master` (199 filer, byte for byte).
De færdige HTML-sider for `beregner.no` og `beraknare.se` er ens i 257 af 258
filer pr. domæne. Den sidste er `tidszone.html`, som viser klokken på
byggetidspunktet.

## Fund i Blood

Ingen fejl i compileren og ingen mulige sikkerhedshuller. To observationer:

1. **`blood lint` melder om kode i afhængigheder.** En pakke med
   `test_deps: [Dep { name: "verify", source: .Blood, caps: [] }]` og én test,
   der bruger `verify.property`. Kommando: `blood pkg fetch && blood lint`.
   Forventet: kun råd om egen kode. Faktisk: 12 af 13 linjer handler om pakken
   `verify` under `.blood/pkgs/`, som man ikke kan rette. Exitkode 0. Eksempel:

   ```text
   .blood/pkgs/bb86ae2a…/run.blood:47:5: advice lint[reverse_pop_drain] (verify.push_unique_ids): `s.reverse()` followed by popping in a loop reverses the buffer in place to consume elements in order
   ```

2. **`std.f64.pow` følger C, ikke JavaScript**, ved `pow(1, NaN)` og
   `pow(±1, ±inf)`. Det er dokumenteret og ikke en fejl, men en fælde, når
   JavaScript oversættes. `pow` gør også et lille modul på et par KB til godt
   9 KB, også med `--opt z`.
