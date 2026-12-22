# SEO-research: minberegner.dk

Dato: 28/11-2026. Marked: Danmark, dansk (DataForSEO-lokation 2208). Kun læsning: ingen ændringer i repoet `/home/orca/repos/beregner-dk`.

## 0. Resumé

1. **Tre tidskritiske 2027-emner skal bygges nu, ikke i december.** Folk søger allerede 2027-udgaverne: "kalender 2027" 90.500 pr. måned i oktober (toppede 246.000 i jan. 2026 for 2026-udgaven), "påske 2027" 49.500, "folkepension 2027" 18.100, "ældrecheck 2027" 14.800, "helligdage 2027" 12.100. Sitet har ingen kalender-, folkepension- eller ældrecheck-side, og påske- og helligdagssiderne siger stadig 2026.
2. **Største enkeltmulighed er valuta.** "valutaomregner" 246.000 pr. måned (KD 29), klyngen omkring 450.000. `/valuta` findes, men hedder "Valutaberegner" i title/H1 og ranker ikke (DataForSEO: plads 86). Top-3 i SERP er udenlandske sider (finsk, hollandsk) og en lille dansk. Der findes ingen undersider som `sek-til-dkk` (9.900), `usd-til-dkk` (8.100) eller `nok-til-dkk` (6.600).
3. **Den lave CTR (0,5 %) er mest zero-click, ikke dårlige titler.** I SERP'erne for "procent beregner", "dage mellem to datoer" og "tidsberegner" ligger der en AI-oversigt på plads 1-2 og en "Andre spørger om"-boks. Topsiden `/tidsberegner` har kun 1 % af sine impressions på sit eget top-søgeord, så de ca. 100.000 visninger kommer fra en lang hale, som jeg ikke kan se uden GSC-adgang (se afsnit 2.4).
4. **Hypotese værd at teste:** de fire sider med lavest CTR (`/procent`, `/tidsberegner`, `/dato`, `/afstand-mellem-adresser`) har alle svaret eller et regnet eksempel i titlen. Siderne med flest klik pr. visning (`/rentefradrag` 4,6 %, `/barselsdagpenge` 4,1 %, `/su` 2,6 %) har fordelsorienterede titler. `/procent` fik ny titel 10/10 (baseline før: 0,1 % CTR på 141.167 visninger pr. 28 d, målt 8/10), og 90-dages-CTR er nu 0,06 %. Vinduet blander før og efter, så effekten kan ikke aflæses sikkert, men der er intet tegn på en forbedring. Forslag: test fordelstitler på `/procent` og `/tidsberegner` i 14 dage og mål på 28-dages-vinduet efter ændringen. Sitets egen plan (`IMPLEMENTATION_PLAN.md`, 11/10) konkluderede, at "ingen titel-fejl er tilbage", og at CTR ikke følger position (`/boligstoette` 2,4 % mod `/procent` 0,1 % på samme placering). Mit synspunkt er, at titeltest stadig er billigt og værd at prøve, men at SERP-features (AI-oversigt, svarbokse) sandsynligvis er den største enkeltårsag.
5. **Hygiejnefund i koden:** 11 sider har "| MinBeregner.dk" i selve H1 (liste i afsnit 2.3).
6. **Værktøjer uden dybde har AdSense-risiko.** Stopur, lommeregner, lykkehjul og romertal giver trafik, men skal have 300+ ord nyttig tekst og FAQ, ellers er de "thin content" ved AdSense-ansøgningen.

## 1. Kilder og begrænsninger (læs før tallene)

| Emne | Status |
|---|---|
| GSC | OpenSEO-projektet har ingen koblet Google-konto (`list_search_console_sites` giver tom liste), så `get_search_console_performance` og `get_search_opportunities` kunne ikke bruges. Jeg brugte `mcp__mahope__search_console`, der kun returnerer top 8 søgeord og top 8 sider pr. kald (28, 90 og 7 dage). Query-niveau CTR findes derfor kun for 8 søgeord. |
| DataForSEO-positioner | `get_ranked_keywords` giver andre positioner end GSC (fx `/valuta` på 86 mod en samlet GSC-position på 7,7). Brug dem til volumen og "findes siden i top 100", ikke som præcis position. |
| KD | Mange søgeord har KD 0. Det betyder ofte "ingen data", ikke "let". Jeg har tjekket SERP for de vigtigste (kolonnen "Top 3"). |
| CPC | USD ifølge DataForSEO, kun som relativt indikator for AdSense. Tomme felter betyder ingen annoncører, ikke nul. |
| Volumen | Månedlig DK-volumen fra Google Ads-data (afrundet i trin). Månedsserier slutter oktober 2026. Intet for november endnu. |
| Credits | Self-hosted OpenSEO viser ikke saldo (`creditsRemaining: null`). Brugt (talt i transskriptionen): 8 `get_keyword_metrics`-kald (840 søgeord), 2 `get_ranked_keywords`, 1 `research_keywords` (2 seeds, resultLimit 300, 579 rækker) og 3 SERP-kald med 18 søgeord (depth 10). Dokumenterede enhedspriser dækker kun research og SERP (ca. 260-310 credits); metrics og ranked har ingen angiven pris. Mit pessimistiske skøn for totalen er 600-1.280 credits, under loftet på 1.500, men det er ikke målt, fordi saldoen ikke kan læses. Jeg har ikke lavet betalte kald efter det sidste SERP-opslag. |
| Projekt | Jeg oprettede OpenSEO-projektet "minberegner.dk" (id `80a368ad-7db3-4105-97c3-68c0ed33b31c`, DK/da, ingen credits). Intet er gemt, og ingen rank trackers eller betalte opsætninger er oprettet. |
| Arbejdsfiler | Rå tal i `seo-noter.tsv`, live title/description for 140 sider i `meta-live.tsv`, scripts `hent-live-meta.mjs` og `forslag.mjs` i samme mappe. |

GSC-tal (egne, via Mahope-MCP):

| Vindue | Klik | Visninger | CTR | Pos. |
|---|---|---|---|---|
| 28 d (29/10-26/11) | 6.163 | 1.205.533 | 0,5 % | 7,7 |
| 90 d (28/8-26/11) | 14.483 | 2.731.593 | 0,5 % | 7,7 |
| 7 d (19-26/11) | 1.753 | 366.914 | 0,5 % | 7,7 |

## 2. Opgave 2 først: CTR-quick wins

(Opgave 2 står før opgave 1, fordi den kan laves på en dag uden ny kode.)

### 2.1 Diagnose: sider med mange visninger og lav CTR

Kilde: GSC. "90 d" er 28/8-26/11.

| Side | Klik / visninger (90 d) | CTR | Pos. | Nuværende title (live) | Vurdering |
|---|---|---|---|---|---|
| `/tidsberegner` | 563 / 288.825 | 0,19 % | 6 | Tidsberegner: 08:30 til 16:45 = 8 t 15 min. Mellem datoer | Største hul. Top-søgeordet "tidsberegner" (70/3.320, pos. 4) er kun 1 % af sidens visninger. SERP har AI-oversigt på plads 2. |
| `/dato` | 2.391 / 482.160 | 0,50 % | 5 | Beregn dage mellem to datoer: 15. mar–25. sep = 194 dage | Flest absolutte klik, men 99,5 % af visningerne giver ikke klik. "Hvor mange dage er der til den 1 december" (28 d: 34/2.407, pos. 2) har 1,4 % CTR på plads 2, altså sandsynligvis Googles eget svar. |
| `/procent` | ca. 210 / 351.000 (90 d, tal fra opgaven; ikke i Mahope-MCP'ens top 8) | 0,06 % | 7,5 | Procentberegner: 10 % af 1.600 kr. = 160 kr. | Titel rettet 10/10 (baseline før 0,1 %). Intet tegn på forbedring, men 90-dages-vinduet blander før og efter. SERP for "procent beregner" har AI-oversigt på plads 2, PAA på 3 og app-butikker (play.google.com, apps.apple.com) i top 9. |
| `/afstand-mellem-adresser` | 874 / 125.387 | 0,70 % | 7 | Afstandsberegner: beregn kørselsafstand mellem to adresser | "Beregn afstand mellem to adresser" har høj CTR (28 d: 351/1.642 = 21 % på plads 1; 90 d: 481/3.250 = 15 % på plads 2). Hullet kommer fra brede søgninger (afstand, ruteplan, krak), hvor Google viser sit eget kort. |
| `/kvadratmeter` | 675 / 61.810 | 1,1 % | 5 | Kvadratmeterberegner: 5 x 4 m = 20 m² | Middel. "kvadratmeter" 2.400 pr. måned, plads 3 hos DataForSEO. |
| `/boligstoette` | 382 / 20.218 | 1,9 % | 9 | Beregn boligstøtte 2026 uden login: maksima og formue | Position er problemet. `/boligsikring` ranker på "beregne boligstøtte" (33.100) i stedet, så siderne konkurrerer indbyrdes. |
| `/su` | 420 / 16.357 | 2,6 % | 8 | SU Beregner 2026 - Beregn din SU og fribeløb | Position 8. "su beregner 2026" har høj CTR på plads 3 (28 d: 129/309 = 42 %; 90 d: 213/659 = 32 %), så titlen virker. |
| `/barselsdagpenge` | 688 / 16.906 | 4,1 % | 7 | Barselsdagpenge 2026: sats pr. uge + beregner | Sund. "barselsdagpenge sats 2027" giver allerede klik (28 d: 37/639, pos. 4). |
| `/rentefradrag` | 1.020 / 22.277 | 4,6 % | 5 | Rentefradrag beregner 2026 - Se din skattebesparelse | Sund. Referencen for, hvad en fordelstitel kan. |

Sider med position 4-15, der kan løftes af ord i titlen (volumen fra DataForSEO, rank fra DataForSEO og derfor vejledende):

| Side | Søgeord, der mangler i title | Volumen | DataForSEO-rank |
|---|---|---|---|
| `/valuta` | "valutaomregner" (246.000), "valuta omregner", "valutakurser" (74.000) | 246.000 | 86 |
| `/termin` | "terminsberegner" (8.100), "beregn termin" (1.600) | 8.100 | 67 |
| `/studielaan` | "su gæld" / "su-gæld" (12.100), "su lån" (14.800) | 14.800 | 29-40 |
| `/loen-efter-skat` | "lønberegner" (5.400), "beregn løn efter skat" (3.600) | 5.400 | 19 |
| `/loen-konverter` | titlen siger "Lønberegner", men siden omregner timeløn. Det er en intent-konflikt med `/loen-efter-skat`. | 5.400 | 31 |
| `/befordringsfradrag` | "kørselsfradrag" (12.100 mod "befordringsfradrag" 5.400), "kørselsfradrag beregner" (3.600) | 12.100 | 32-43 |
| `/nutidskroner` | "inflationsberegner" (2.900) | 2.900 | ikke i top 100 |
| `/pace` | "pace beregner" (2.900) | 2.900 | - |
| `/dage-til/grundlovsdag` | "er grundlovsdag en helligdag" (9.900), "grundlovsdag" (27.100) | 27.100 | 19 |
| `/dage-til/nytaarsdag` | "nytårsdag" (22.200) | 22.200 | 14 |
| `/dage-til/paskedag` | "påske 2027" (49.500 i okt.), "hvornår er påske" (3.600) | 49.500 | - |
| `/afstand-mellem-adresser` | "ruteplan" (22.000), "krak ruteplan" (40.500) | 62.500 | 21 på "krak ruteplan afstand" |
| `/klokken-i/thailand` | "tidsforskel thailand" (1.000), "tidsforskel" (1.600) | 2.600 | 5-7 på "klokken i thailand" |

### 2.2 Forslag: ny title (maks. 60 tegn) og description (maks. 155 tegn)

Alle længder er talt med script (`forslag.mjs`), ingen overskridelser. Tegnantal står i parentes. "2027" bruges kun, hvor siden faktisk regner med 2027-satser. Verificér satserne først (se afsnit 4).

| Side | Ny title | Ny description | Hvorfor |
|---|---|---|---|
| `/tidsberegner` | Tidsberegner: timer og minutter mellem to klokkeslæt (52) | Hvor lang tid er der mellem to klokkeslæt? Beregn timer og minutter, læg tid sammen, og se resultatet som decimaltimer. Virker også mellem to datoer. (149) | Fjerner svaret fra titlen, bruger "timer og minutter" og "klokkeslæt" som i søgningen, og nævner decimaltimer (efterspurgt til timesedler). |
| `/dato` | Datoberegner: dage mellem to datoer og arbejdsdage (50) | Hvor mange dage er der mellem to datoer? Tæl dage, uger, måneder og arbejdsdage, læg dage til en dato og se, hvor længe der er til jul og ferie. (144) | "datoberegner", "dage mellem datoer" og "arbejdsdage" som løfte, som Google ikke svarer på i boksen. |
| `/procent` | Procentregner: procent af, stigning og fald (43) | Beregn procent nemt: hvor mange procent er x af y, hvad er 15 % af et tal, og hvor stor er en stigning eller et fald i procent? Gratis procentregner. (149) | Matcher "procent beregner", "procentregner" (720), "procentvis stigning" (1.300), "procent af et tal" (1.000). Test mod nuværende titel i 14 dage. |
| `/afstand-mellem-adresser` | Afstand mellem to adresser: km, køretid og ruteplan (51) | Beregn afstanden mellem to adresser i Danmark. Se kørselsafstand i km og køretid, færge og betalingsbro, tur/retur og årlig kørsel. Gratis og uden login. (153) | Tilføjer "ruteplan" (22.000 pr. måned), "køretid" og "km" (de ord, der følger søgningen). Færge, bro og tur/retur står allerede i den nuværende beskrivelse. |
| `/valuta` | Valutaomregner: omregn DKK, EUR, USD, SEK og NOK (48) | Gratis valutaomregner med vejledende kurser. Omregn danske kroner til euro, dollar, svenske og norske kroner og mange andre valutaer. (133) | "valutaomregner" (246.000) står ikke i dag i title/H1. Ret også H1. |
| `/termin` | Terminsberegner: find din terminsdato og graviditetsuge (55) | Terminsberegner: find din terminsdato ud fra sidste menstruation, og se hvilken graviditetsuge du er i. Gratis og uden login. (125) | "terminsberegner" er 8.100 mod "terminsdato" 320. Nuværende description er kun 61 tegn. |
| `/studielaan` | SU-lån beregner: tilbagebetaling og SU-gæld pr. måned (53) | Beregn din SU-gæld og din månedlige ydelse på SU-lånet. Se tilbagebetalingstid, renteomkostning og effekten af at betale ekstra af. (131) | "su gæld" 12.100 og "su lån" 14.800 med CPC 4,4-5,7 (høj). |
| `/loen-efter-skat` | Lønberegner 2027: løn efter skat og nettoløn (44) | Beregn din løn efter skat 2027: nettoløn pr. måned med AM-bidrag, bundskat, topskat og personfradrag. Gratis lønberegner uden login. (132) | Flytter "lønberegner" (5.400, CPC 3,5) til den side, der faktisk beregner løn efter skat. Brug kun 2027, når satserne er lagt ind. |
| `/loen-konverter` | Timeløn til månedsløn og årsløn: omregn din løn (47) | Omregn timeløn, månedsløn og årsløn ud fra dine ugentlige arbejdstimer. Sammenlign jobtilbud, og se bruttoløn pr. time, måned og år. (132) | Fjerner intent-konflikten med `/loen-efter-skat`. |
| `/befordringsfradrag` | Kørselsfradrag 2027: beregn dit befordringsfradrag (50) | Beregn kørselsfradrag (befordringsfradrag) 2027: fradrag pr. km for 25-120 km og over 120 km, samt din skattebesparelse. (120) | "kørselsfradrag" er 2,2 gange så stort som "befordringsfradrag". "kørselsfradrag 2026" er steget hele året (18.100 i juli). Brug 2027 først, når satsen er lagt ind. |
| `/boligstoette` | Boligstøtte beregner 2027: beregn boligstøtte uden login (56) | Beregn din boligstøtte uden login. Se maksimum, formuegrænser og hvordan husleje og husstandsindkomst påvirker støtten. Vejledende beregning. (141) | "boligstøtte beregner" og "boligstøtte beregning" er hver 33.100. Tilføj intern link fra `/boligsikring` med anker "boligstøtte", så siderne ikke konkurrerer. |
| `/su` | SU 2027: SU-beregner med satser og fribeløb (43) | Beregn din SU 2027 før skat: satser for udeboende og hjemmeboende, fribeløb og hvor meget du må tjene ved siden af. (115) | "hvor meget må man tjene ved siden af su" er 5.400. Titlen bruger kun 2027, når satserne er opdateret. |
| `/barselsdagpenge` | Barselsdagpenge 2027: sats pr. uge og beregner (46) | Hvad får du i barselsdagpenge i 2027? Se maksimal sats pr. uge og pr. time, og beregn din barselsdagpenge ud fra din situation. (127) | "sats 2027" har allerede klik. Skift i det øjeblik 2027-satserne står på siden. |
| `/rentefradrag` | Rentefradrag 2027: beregn din skattebesparelse (46) | Beregn dit rentefradrag 2027: se hvor meget du får tilbage i skat af renter på boliglån, billån og forbrugslån. (111) | Behold ordlyden, der giver 4,6 % CTR, og skift kun årstal. |
| `/nutidskroner` | Inflationsberegner: hvad er dine kroner værd i dag? (51) | Inflationsberegner (nutidskroner): omregn et beløb fra 1900 til dagens priser med forbrugerprisindekset. Kilde: Danmarks Statistik. (131) | "inflationsberegner" 2.900, KD 0, CPC 2,27 uden at stå på siden. |
| `/pace` | Pace beregner: løbetempo, tid og km/t (37) | Pace beregner til løb: find tempo pr. km, sluttid ud fra tempo og holdtider for hver kilometer. 5 km på 25 min er 5:00 pr. km. (126) | "pace beregner" 2.900 (CPC 0,04). |
| `/helligdage` | Helligdage 2027: alle datoer og ugedage i Danmark (49) | Alle helligdage 2027 med dato og ugedag: de faste datoer og dem, der følger påsken. Se også næste helligdag og hvilke dage du får fri. (134) | "helligdage 2027" er 12.100 i oktober. Skift når 2027-tabellen er på siden. |
| `/dage-til/paskedag` | Påske 2027: 28. marts, og hvor mange dage er der til? (53) | Hvornår er påske 2027? Påskedag falder søndag 28. marts 2027. Se hvor mange dage der er til påske, og datoerne for skærtorsdag og langfredag. (141) | "påske 2027" 49.500 i oktober (toppede 201.000 for 2026). Datoen 28/3-2027 står allerede på siden. |
| `/dage-til/grundlovsdag` | Er grundlovsdag en helligdag? 5. juni 2027 og dage til (54) | Grundlovsdag er den 5. juni og er ikke en officiel helligdag, men mange har fri. Se hvor mange dage der er til, og hvad ugedagen er i 2027. (139) | "er grundlovsdag en helligdag" 9.900, "grundlovsdag" 27.100. Tjek påstanden mod sidens egen FAQ før udrulning. |
| `/pension` | Pensionsberegner 2027: folkepension og opsparing (48) | Beregn din pension 2027: folkepension for enlige og gifte før skat, og hvad du selv skal spare op for at få den pension, du ønsker. (131) | Kun hvis 2027-satserne for folkepension ligger på siden. Titlen har i dag tallet 16.273 kr/md. |
| `/aldersopsparing` | Aldersopsparing 2027: hvor meget må du indbetale? (49) | Beregn hvor meget du må indbetale på aldersopsparing i 2027 og hvad der er skattefrit, uden fradrag. Beløbsgrænse, afgift og udbetaling. (136) | "aldersopsparing 2026" toppede 27.100 i januar, "2027" er 2.400 i oktober. |
| `/boernepenge` | Børnepenge 2027: satser pr. kvartal og beregner (47) | Beregn børnepenge 2027 (børne- og ungeydelse) ud fra børnenes alder og din indkomst. Se satserne pr. kvartal og hvornår pengene kommer. (135) | "børnepenge 2026" toppede 60.500 i januar. |
| `/dagpenge` | Dagpengesats 2027: beregn dine dagpenge (39) | Beregn dine dagpenge 2027 ud fra din løn: se dagpengesats pr. uge og måned før skat for fuldtidsforsikrede og deltidsforsikrede. (128) | "dagpengesats 2026" toppede 14.800 i januar. |
| `/topskat` | Topskat 2027: grænse og beregner – betaler du topskat? (54) | Betaler du topskat i 2027? Se topskattegrænsen, og beregn hvor meget af din indkomst der beskattes med topskat. (111) | "topskat 2026" 14.800 pr. måned nov-jan. |
| `/ugenummer` | Hvad uge er vi i? Ugenummer i dag og for enhver dato (52) | Se hvilken uge det er i dag, og find ISO-ugenummeret for enhver dato, også ved årsskiftet. Inkl. ugedag og uger i året. (119) | "hvad uge er vi i" 22.200 og "hvad for en uge er vi i" 22.200. Nuværende titel passer allerede, så ændringen er valgfri. |
| `/klokken-i/thailand` | Hvad er klokken i Thailand? Tidsforskel til Danmark (51) | Se hvad klokken er i Thailand lige nu, og tidsforskellen til Danmark sommer og vinter. Konverter tid mellem Thailand og Danmark. (128) | Samme mønster til de øvrige `/klokken-i/*`: "tidsforskel" tilføjes. Sider med klokken-mønstret klarer sig allerede godt (top-5 hos DataForSEO). |

### 2.3 Hygiejnefund (rettes samtidig)

- **H1 med brand-suffix:** `/aktieskat`, `/andelsbolig`, `/arveafgift`, `/brutto-netto`, `/ejendomsvaerdiskat`, `/husleje`, `/pension`, `/skattefradrag`, `/studielaan`, `/sygedagpenge` og `/topskat` har "| MinBeregner.dk" i selve `<h1>`. Det ser ud til at være en title-streng, der er brugt som H1. Fjern suffixet.
- **For korte descriptions (under 90 tegn):** `/laaneberegner` (58), `/termin` (61), `/billaan` (62), `/leasing` (71), `/timepris` (72), `/solceller` (72), `/boliglaan` (74), `/elberegner` (79), `/gaeldsfri` (82). Alle ender på "Gratis beregner." og siger ikke, hvad siden gør.
- **For lange descriptions (over 155 tegn):** `/1rm`, `/aegloesning`, `/aldersopsparing`, `/barselsplanlaegger`, `/beton`, `/boligsalg`, `/dagpenge`, `/feriepenge`, `/flyttebudget`, `/graviditetsuge`, `/idealvaegt`, `/loenstigning`, `/motion-kalorier`, `/rumfang` (156-160 tegn, afkortes af Google).
- **Kannibalisering:** `/boligsikring` rangerer for "beregne boligstøtte" (33.100) i stedet for `/boligstoette`. `/loen-konverter` hedder "Lønberegner", men bruges til noget andet end det, folk søger efter (lønberegner = løn efter skat).
- **`/aeldrecheck` findes ikke** (404). Se opgave 1.

### 2.4 Næste skridt, der kræver GSC (kan jeg ikke selv)

Mahope-MCP'en giver kun top 8. For at finde de rigtige rettelser skal følgende trækkes i Search Console (Effektivitet, Sider, filtrer på URL, sorter efter visninger, 28 dage, med CTR og position):

1. `/tidsberegner`, `/dato`, `/procent`: de 20 største søgninger pr. side. Spørgsmål: er det "hvor mange dage er der til …", "hvad er klokken …" eller "x procent af y"? Hvis ja, er hullet zero-click, og titelændringer flytter lidt. Hvis det er "tidsberegner" og "timer beregner", er titlen det rigtige sted at arbejde.
2. Filter Udseende i søgning, og se om siderne vises med FAQ-rich results. Hvis `/dato` og `/procent` har FAQ-schema (`FAQSchema` er brugt), er det værd at overveje, om FAQ-udvidelsen "æder" klik.
3. Samme udtræk bagefter i OpenSEO: koble en Google-konto på projektet (Integrations i dashboardet), så `get_search_opportunities` kan bruges uden manuel eksport.

## 3. Opgave 1: nye beregnere

### 3.1 Metode

- 840 danske søgeord tjekket i otte batches (skat, økonomi, bolig, energi, familie, sundhed, bil, dato og tid, enheder, matematik, studie, mad, arbejde, "hvad koster …"). Sitets 135 sider og dage-til-hubbens 28 begivenheder er sammenholdt med `src/lib/calculator-list.ts`, `src/app/` og `src/lib/dage-til.ts`.
- Discovery med `research_keywords` på seeds "beregner" og "omregner" (ca. 580 søgeord) fandt blandt andet fleksjob beregner, fartbøde beregner, pace beregner og tidlig pension beregner.
- SERP (top 10, desktop) for 18 søgeord. Der hvor "Top 3" står som "ikke tjekket", er SERP ikke hentet (credits og kontekst sparet).
- **Prioritetsscore** = volumen i tusinder (begrænset til 100) × vindbarhed (1 hård, 2 middel, 3 let) × CPC-faktor (1: under 0,5; 1,5: 0,5-2; 2: 2-5; 3: over 5) ÷ indsats (S 1, M 2, L 4). Tallet er en grov sortering, ikke en sandhed. Scoren tager ikke højde for CTR-risiko fra Googles egne svar, så den er markeret med ⚠ der, hvor det betyder noget.
- "Hast" betyder, at 2027-efterspørgslen allerede er begyndt, og at gevinsten falder, hvis siden kommer efter januar.

### 3.2 Tabel (sorteret efter score)

CPC i USD. Volumen er pr. måned i DK. KD fra DataForSEO.

| # | Beregner / hovedsøgeord | Volumen (hoved; klynge) | KD | CPC | Top 3 i SERP | Sæson | AdSense-værdi | Indsats | Score | Hast |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Lommeregner** (online, videnskabelig) ⚠ | lommeregner 550.000; online 8.100 | "0" (SERP svag) | 1,87 | apps.apple.com, matsamf.systime.dk, lommeregner.io. AIO på plads 5. | sep-mar, juli -60 % | Høj volumen, men Googles egen lommeregner tager mange klik | S | 300 | |
| 2 | **Stopur / timer / nedtællingstimer** | stopur 27.100; pomodoro 2.900; countdown 2.400; timer online 1.600; nedtælling 1.000 | 0 (countdown 55) | 0,99 | nippon.dk (butik), glosbe.com, timer.bimstrength.com; AIO på 2; stopur-online.dk på 10 | sep-jun, juli -80 % | Middel; lange besøg | S | 157 | |
| 3 | **Kalender 2027** med ugenumre, helligdage, print/PDF | kalender 2027 33.100 (okt-måned 90.500; ugekalender, "med ugenumre" 720) | 2 | 0,33 | calendar.center (6 af de første 8 pladser), generalblue.com; ugenr.dk på 10 | stiger fra aug, top dec-jan (246.000 for 2026), ny bølge aug-sep | Middel: lav CPC, men enorm volumen og tilbagevendende besøg (print/PDF) | M | 135 | **Ja** |
| 4 | **Folkepension / ældrecheck / pensionstillæg 2027** | folkepension 33.100 (okt-25: 110.000); folkepension 2027 18.100; ældrecheck 6.600 / 2027 14.800; min pension 18.100; pensionstillæg 1.000 | 0-4 | 1,5 (ældrecheck 2027: 2,0) | AIO på 1, derefter nyheder24.dk, stadsrevisionen.dk, amtsavisen.dk; pensionist.dk og tankpenge.dk i top 9 (ingen beregnere) | nov-jan (ældrecheck 49.500 i jan. 2026) | Middel-høj: CPC 1,5-2,3, 55+ | M | 135 | **Ja** |
| 5 | **Valutaomregner + par-sider** (sek-til-dkk m.fl.) | valutaomregner 246.000; valutakurser 74.000; dollar kurs 27.100; sek til dkk 9.900; dkk til eur 8.100; usd til dkk 8.100; nok til dkk 6.600; norske kr. til danske 6.600; dkk til nok 3.600; eur til dkk 3.600 | 29 | 0,23 (valutaberegner 4,33) | Google valutaboks, valuuttamuunnin.com (FI), valuta.nl (NL), beregnvaluta.execurity.dk | flad, +20 % i juli og januar | Middel: lav CPC på hovedordet, men affiliate (Wise, Revolut) | M | 100 | |
| 6 | **Lykkehjul + tilfældige værktøjer** (plat eller krone, terning, lodtrækning) | lykkehjul 14.800; plat eller krone 5.400; terning 5.400; lodtrækning 480; tilfældigt tal 320 | 0 | 1,31 | duda.dk, wordwall.net, arkademaskiner.no | flad; lidt op i dec | Middel-høj: engagement | S-M | 78 | |
| 7 | **Enhedsomregnere** som egne sider (ml til dl, tommer til cm …) | ml til dl 4.400; tommer til cm 3.600; cm til tommer 3.600; fahrenheit til celsius 2.900; dl til liter 1.600; fod↔meter 2.600; kg↔pund 2.600; kw↔hk 2.000; hektar til m2 1.000; mil/miles til km 1.360 (ca. 28.000 samlet) | 0 | 2,59 (tommer) | omvandla.se (SE), collegevidya.com, justcnw.com (NO) | flad | Middel | M (én skabelon, 40-60 sider) | 63 | |
| 8 | **Elpris i dag** (time for time, billigste timer) | elpris i dag 33.100 (okt-måned 74.000); elpris 18.100; strømpris 1.300; kwh pris 1.000 | 17-23 | 0,09-0,38 | statkraft.dk, dccenergi.dk, billigste-el.dk (+ elspejder, webtools) | vinter; stiger nu (sep 60.500, okt 74.000) | AdSense lav, elaftale-affiliate høj | M (Energi Data Service bruges allerede i `/elbil`) | 55 | |
| 9 | **Matematikpakke**: primtal, kvadratrod, trekant-areal | primtal 5.400; kvadratrod 3.600; trekant areal 3.600; binær 590 | 0 | ~0 | ikke tjekket | sep-maj | Lav | S | 39 | |
| 10 | **Karaktergennemsnit / snit-beregner** (12-skala, ECTS, kvote 1) | snit beregner 1.600; karakter beregner 1.000; beregn gennemsnit 1.000; karaktergennemsnit beregner 480; adgangskvotient 480; karakterskala 6.600 (info) | 0-4 | 0-3,55 | ikke tjekket | maj-jul, dec-jan | Lav-middel | S | 33 | |
| 11 | **Kørselsgodtgørelse / kilometerpenge** | kørselsgodtgørelse 4.400; kilometerpenge 880 | 0 | 5,81 / 9,99 | hvormegetudbetalt.dk, pengeposten.dk (AIO på 2), udregn.dk; beregner.org på 6 | flad, ny statens takst 1/1 | **Høj** | S | 32 | Ja (ny takst) |
| 12 | **Vinterferie / skoleferie 2027** (events i dage-til) | vinterferie 2027 2.900; sommerferie 2027 880; efterårsferie 2027 590; skoleferie 590 | 0 | 2,04 | ikke tjekket | vinterferie: dec-jan (uge 7) | Middel | S | 26 | **Ja** |
| 13 | **Opsigelsesvarsel + fratrædelsesgodtgørelse** | opsigelsesvarsel 2.400 (beregner 110); fratrædelsesgodtgørelse 880 | 0 | 1,66 / 5,03 | ikke tjekket | jan-mar | Høj (fratrædelse) | S | 25 | |
| 14 | **Pris-guide: pas og kørekort** | hvad koster et pas 2.900; pas pris 1.600; kørekort pris 2.400 | 0 | 2,43 (kørekort) | ikke tjekket | forår | Middel | S | 21 | |
| 15 | **Romertal-omregner** | romertal 9.900 | 0 | 0,13 | lex.dk, da.wikipedia.org, kiw.dk (omregner). AIO på plads 1. | flad, svagt faldende | Lav | S | 20 | |
| 16 | **Arne-pension / tidlig pension** | arne pension 12.100; tidlig pension 6.600; tidlig pension beregner 590 | 4-9 | 0,5-1,7 | fagbladet3f.dk, kommunearkiv.hjoerring.dk, dr.dk (nyheder, ingen beregner) | jan (ændringer 1/1) | Middel | M | 19 | |
| 17 | **Fartbøde / bødeberegner** | fartbøde beregner 3.600; beregn bøde 2.400; bødetakster 1.600; fartbøde 1.600; parkeringsbøde 720 | 13 | 0,03 | test.sikkertrafik.dk, tachografservice.dk (AIO på 2), lal.dk (7) | flad | Lav | S | 18 | |
| 18 | **Fleksjob / fleksløntilskud** | fleksjob 3.600; fleksjob beregner 2.900; fleksjob løn 1.600; fleksløntilskud 260 | 0-3 | 4,30 | AIO på 1, et Google-link på 2, revifjord.dk, taarnby.dk | jan (satsregulering) | Høj | M | 17 | |
| 19 | **Skat 2027: skatteberegner / forskudsopgørelse / restskat** | skat beregner 2.900; skatteberegner 1.600; restskat 1.000; forskudsopgørelse 2027 880; årsopgørelse 2026 49.500 (navigationel, skat.dk) | 6-13 | 3,1-4,6 | ikke tjekket | nov-jan, mar (årsopgørelse) | Høj | M (overlap med `/loen-efter-skat`, `/skatteprocent`) | 16 | |
| 20 | **Førtidspension 2027** (satser og beregner) | førtidspension 9.900 (okt-25: 40.500) | 6 | 1,47 | ikke tjekket | jan, okt | Middel | M | 15 | |
| 21 | **BMI for børn** (+ sektioner for kvinder/mænd på `/bmi`) | bmi kvinder 3.600; bmi børn 880; bmi mænd 590; beregn bmi kvinde(r) 4.400 + 4.400 (DataForSEO) | 0-7 | 2,74 (børn) | ikke tjekket | jan (nytårsforsæt) | Middel | M (børn kræver vækstdata) | 15 | |
| 22 | **Børneopsparing-beregner** | børneopsparing 3.600; beregner 30 | 0 | 2,15 | ikke tjekket | flad | Middel | S | 14 | |
| 23 | **Kontanthjælp / uddannelseshjælp 2027** | kontanthjælp 9.900; uddannelseshjælp 1.000; ledighedsydelse 880 | 7 | tom | ikke tjekket | jan, jul, okt | Lav | M | 12 | |
| 24 | **Friværdi- og belåningsgrad-beregner** | friværdi 1.000; friværdi beregner 390; belåningsgrad 320 | 12-15 | 5,41 | ikke tjekket | flad | **Høj** | S | 10 | |
| 25 | **Lønseddel forklaret + beregner** | lønseddel 1.900; atp bidrag 590 | 0-6 | 17,67 (B2B-lønsoftware, ikke reel AdSense-værdi) | ikke tjekket | flad | Høj, men vildledende | S | 10 | |
| 26 | **Investeringsberegner** (månedsopsparing, ETF) | investeringsberegner 1.900; aktie beregner 390; fire beregner 170 | 0 | 0,71 | ikke tjekket | jan | Middel (mægler-affiliate) | S-M | 7,5 | |
| 27 | **Bilafgifter**: registreringsafgift, grøn ejerafgift, vægtafgift | registreringsafgift 2.900 (beregner 880); bilafgift 2.900; ejerafgift 3.600; grøn ejerafgift 1.900; vægtafgift 2.400 (beregner 1.300) | 10-25 | 3,8-4,3 (reg.), 0,1 (ejer) | motorst.dk, taxcalc.dk, danskmotorfinans.dk (hård) | jan (nye satser) | Høj (reg.afgift) | L | 7,5 | |
| 28 | **Tinglysningsafgift / omkostninger ved boligkøb** | tinglysningsafgift 1.600 ("tinglysning" 165.000 er navigationel) | 15 | 5,25 | ikke tjekket | flad | Høj | S-M | 6,4 | |
| 29 | **Kogetid for æg / æggeur** | kogetid æg 5.400 | 0 | 0,02 | familiekogebogen.dk, facebook.com, nethobby.dk. AIO, opskriftsboks og videoer over. | dec +80 %, apr (påske) | Lav | S | 5 | |
| 30 | **Hvad tjener en …? (løn pr. job)** programmatisk | hvad tjener en sygeplejerske 1.300; lærer 480 (halen er ikke målt) | 0 | tom | ikke tjekket | flad | Middel | L (data fra Danmarks Statistik) | - | |

Fravalgt (ikke relevante eller dårligt match): numerologi-beregner (720, CPC 8,73, men brandfejl), panodil/dosering til børn (590, sundhedsrisiko), taxa-pris (1.300, kræver tarifdata), efterskole-beregner, "formueskat" (4.400, ingen formueskat i Danmark), "tinglysning" og "årsopgørelse" som hovedord (navigationelle til tinglysning.dk og skat.dk).

### 3.3 Anbefalet rækkefølge (hast og score samlet)

| Rang | Beregner | Hvorfor først | Indsats |
|---|---|---|---|
| 1 | Kalender 2027 | Hast. 90.500 i oktober og stiger mod jan. Svag SERP (calendar.center, udenlandske print-sider). Ligger oven i eksisterende `/helligdage` og `/ugenummer`. | M |
| 2 | Folkepension + ældrecheck 2027 | Hast. Ingen beregnere i top 8. Folkepension 33.100, ældrecheck 2027 14.800 allerede i oktober. | M |
| 3 | Påske-, helligdags- og vinterferie-opdatering (events i dage-til) | Hast. "påske 2027" 49.500, "helligdage 2027" 12.100, "vinterferie 2027" 2.900. Kun titler, tabel og et nyt event. | S |
| 4 | Stopur/timer | Let sejr, KD 0, svag SERP, god sessionstid. | S |
| 5 | Lommeregner | Størst volumen, svag organisk SERP. Test først på CTR (Googles egen lommeregner). | S |
| 6 | Valutaomregner + par-sider | Størst realistisk klynge (450.000). Ret title/H1 på `/valuta` med det samme (afsnit 2.2). | M |
| 7 | Kørselsgodtgørelse | Højeste CPC (5,81 og 9,99), lille indsats, ny takst 1/1. | S |
| 8 | Elpris i dag | 74.000 i oktober og stigende, data findes. Affiliate-potentiale. | M |
| 9 | Lykkehjul + tilfældige værktøjer | Svag SERP, engagement, passer til AdSense. | S-M |
| 10 | Enhedsomregnere (par-sider) | Én skabelon, 40-60 sider, KD 0, lokal konkurrence er svensk/norsk. | M |

### 3.4 Sæsonkalender for de nye sider

| Måned | Hvad der topper |
|---|---|
| nov-jan | folkepension, ældrecheck, kalender 2027, skat/topskat/personfradrag, førtidspension, børnepenge og børnebidrag |
| dec-jan | vinterferie 2027, påske 2027 begynder at stige, kørselsgodtgørelse (ny takst) |
| feb-maj | påske (marts), helligdage (mar-maj), sommerferie (apr-maj), fleksjob/opsigelse (jan-mar) |
| jun-aug | valuta (+20 % i juli), karakterer (jun-jul), elpris lavest |
| aug-okt | ny bølge for kalender, SU, elpris stiger (okt 74.000), 2027-søgninger starter |

### 3.5 AdSense-vurdering (indikator)

- **Høj CPC (over 4 USD):** kørselsgodtgørelse/kilometerpenge, fratrædelsesgodtgørelse, friværdi, tinglysningsafgift, fleksjob, registreringsafgift, skat beregner. Det er nogenlunde de samme søgninger, der trækker finans- og forsikringsannoncører. De giver høj indtægt pr. klik, men kræver, at siden faktisk ranker.
- **Lav CPC, men høj volumen:** kalender, elpris, valuta (hovedordet), stopur, romertal, lommeregner. Giver indtægt via mængde og gentagne besøg. Elpris og valuta kan supplere med affiliate (elaftaler, Wise/Revolut).
- **CPC er ikke RPM.** CPC for "lønseddel" (17,67) bunder i B2B-lønsoftware og er ikke en rigtig AdSense-værdi på en privatperson-side.
- **Tynde værktøjssider** (stopur, lommeregner, lykkehjul, romertal, tilfældigt tal) skal have mindst 300 ord nyttig tekst, FAQ og eksempler. Ellers øger de risikoen for afslag ved ansøgningen.

## 4. Opgave 3: 2027-sæsonpotentiale på eksisterende sider

Kilde: månedsserier fra DataForSEO (Nov 2025 til Okt 2026). Tal er søgninger pr. måned i Danmark.

### 4.1 Hovedpointe

Gevinsten ligger før 1. december: 2027-udgaverne har stået i søgetallene siden august. Skift først, når siden faktisk regner med 2027-satser. Er satserne ikke offentliggjort endnu, så vent med årstallet (et forkert 2027 skader mere end et gammelt 2026). Dem jeg ikke har kunnet verificere, er markeret "satser?".

### 4.2 Tabel

| Side | 2026-søgeord og top | 2027-søgning nu (okt) | Anbefaling | Satser? |
|---|---|---|---|---|
| `/helligdage` | helligdage 2026: jan 27.100, mar 40.500, apr-maj 49.500 (top), juni 9.900 | helligdage 2027: 12.100 (juni 4.400, aug 8.100) | 2027 i title/H1/tabel nu. Behold 2026 som sektion. Top igen mar-maj. | Nej, kalenderdata |
| `/dage-til/paskedag`, `/dage-til/paaskeferien` | påske 2026: jan 135.000, feb 165.000, mar 201.000 (top), apr 90.500 | påske 2027: 49.500 (aug 40.500) | "Påske 2027" i title nu. Top mar. | Nej, 28/3-2027 |
| `/su` | su sats 2026 / su satser 2026: jan 6.600 (top), aug 5.400; su 2026: dec-jan 1.600; su beregner: 1.000-2.400 hele året, top aug-sep | su sats 2027: 390 (stiger hurtigt) | 2027 i title fra dec. Studiestart aug giver anden top. | Ja: SU-satser 2027 |
| `/barselsdagpenge`, `/barselsplanlaegger` | barselsdagpenge sats 2026: jan 6.600 (top), mar 5.400; "barselsdagpenge" 8.100-14.800 hele året | sats 2027: 320 (GSC: 37 klik, 639 visninger, pos. 4 allerede) | 2027 når satsen er lagt ind. GSC viser, at det allerede giver klik. | Ja |
| `/dagpenge` | dagpengesats 2026: jan 14.800 (top), mar 12.100; dagpenge 2026: jan 480 | dagpengesats 2027: 720 | 2027 i title dec. | Ja |
| `/topskat`, `/skatteprocent`, `/loen-efter-skat`, `/skattefradrag`, `/brutto-netto`, `/aktieskat`, `/kirkeskat` | topskat 2026: nov-jan 14.800 (top), mar 14.800; skat 2026: nov 12.100, mar 4.400; personfradrag 2026: nov 9.900, jan 9.900 | topskat 2027: 1.300; personfradrag 2027: 1.600; skat 2027: 480 | 2027 i dec. Alle seks-syv sider skifter samtidig. | Ja: grænser, personfradrag, skattesatser 2027 |
| `/boernepenge`, `/boernebidrag` | børnepenge 2026: jan 60.500 (top), apr 40.500, jul 22.200, okt 22.200 (udbetalingskvartaler); børnebidrag 2026: jan 14.800, dec 9.900 | børnepenge 2027: 1.300; børnebidrag 2027: 880 | 2027 i title dec. Toppen følger udbetaling (jan/apr/jul/okt). | Ja |
| `/aldersopsparing` | aldersopsparing 2026: jan 27.100 (top), dec 14.800 | 2027: 2.400 | 2027 nu eller primo dec. | Ja: beløbsgrænser |
| `/befordringsfradrag` | kørselsfradrag 2026: stiger hele 2026, jul 18.100 (top), okt 12.100 | kørselsfradrag 2027: 480 | Skift titel til "Kørselsfradrag 2027". Toppen er flyttet til sommeren. | Ja: sats pr. km |
| `/rentefradrag` | rentefradrag 2026: lille (jan 590, jun 720), men "rentefradrag beregner" giver 139 klik og "rentefradrag 2026" 152 klik (90 d) | 2027: 0 | 2027 i jan. Behold ordlyden. | Ja |
| `/pension` + ny folkepension-side | folkepension 2026: nov 49.500 (top), dec-jan 27.100; folkepension (hoved) peak okt-25 110.000 | folkepension 2027: 18.100 (aug 22.200); ældrecheck 2027: 14.800 | Ny side + 2027 på `/pension`. | Ja |
| `/aeldrecheck` (ny) | ældrecheck 2026: jan 49.500 (top), nov-dec 33.100 | 14.800 | Se opgave 1 #4. | Ja |
| `/efterloen`, `/sygedagpenge`, `/ejendomsvaerdiskat`, `/boligstoette`, `/boligsikring` | lav volumen (efterløn 2026 210, sygedagpenge 2026 320, ejendomsværdiskat 2026 480, boligstøtte 2026 880 i nov), men hovedordene er store (boligstøtte 40.500) | 2027: næsten 0 | Skift i jan. Ikke hast. | Ja |
| `/feriepenge` | "feriepenge beregner" 110-480 (lille), men sæson ved ferieårsskifte | - | Ikke 2027-udløst. Fokus på ferietillæg (1.300) som afsnit. | Nej |
| `/arveafgift`, `/gaveafgift` | ikke målt separat | arveafgift 2027: 590 (stigende) | Skift i jan. | Ja |
| `/dage-til/*` | sommerferien: top apr-maj (5.400 "hvor mange dage er der til sommerferien"); 1 december top nov (6.600 sidste år); 24 december top okt-nov | - | Tilføj vinterferie 2027 (2.900) og sommerferie 2027 (880) som events. | Nej, datoer |
| `/ugenummer` | hvad uge er vi i: flad 12.000-33.000, top sep, jun | ugenumre 2027: 260 | Valgfrit: "uge 1 2027" kalenderlink fra ny kalenderside. | Nej |

### 4.3 Før-og-efter-målepunkter

Registrér pr. side, før ændring: CTR og klik pr. 28 dage og position for sidens top-3 søgeord. Mål igen efter 14 dage (som sitets egne planer allerede gør). Gør ændringerne i grupper (skat-gruppen, ydelses-gruppen, kalender-gruppen), så effekten kan aflæses.

## 5. Bilag: udvalgte rå tal

Volumen i oktober 2026 (månedlig) for 2027-søgninger. Fuld liste i `seo-noter.tsv`.

| Søgeord | Okt 2026 | Gns. 12 mdr. |
|---|---|---|
| kalender 2027 | 90.500 | 33.100 |
| påske 2027 | 49.500 | 18.100 |
| folkepension 2027 | 18.100 | 4.400 |
| ældrecheck 2027 | 14.800 | 2.400 |
| helligdage 2027 | 12.100 | 3.600 |
| personfradrag 2027 | 1.600 | 320 |
| topskat 2027 | 1.300 | 320 |
| børnepenge 2027 | 1.300 | 260 |
| aldersopsparing 2027 | 2.400 | 480 |
| børnebidrag 2027 | 880 | 140 |
| dagpengesats 2027 | 720 | 90 |
| skat 2027 | 480 | 90 |
| kørselsfradrag 2027 | 480 | 70 |
| su sats 2027 | 390 | 90 |
| barselsdagpenge sats 2027 | 320 | 90 |

SERP-forhold, som gentog sig: AI-oversigt (AIO) vises på plads 1-5 for de fleste informationssøgninger (procent, datoer, tidsberegner, folkepension, elpris, romertal, kogetid, tommer til cm, fartbøde, fleksjob, kørselsgodtgørelse, registreringsafgift). Google Valutaboks vises over "valutaomregner". Dermed er CTR på de brede ord strukturelt lav, og den rigtige strategi er at ramme de lidt mere specifikke og seasonale søgninger.
