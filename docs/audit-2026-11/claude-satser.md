# 2027-klarhed for minberegner.dk: satser, grænser og årstal

Udarbejdet 28/11-2026 af Claude, uafhængigt af AGY-krydstjekket. Kodebasen er `beregner-dk` på origin/master `8610bb1` og er kun læst, ikke ændret. Kun dansk locale er gennemgået.

Statusværdier: **KLAR** betyder, at 2027-tallet er offentliggjort i en officiel kilde og kan indsættes. **IKKE OFFENTLIGGJORT** betyder, at tallet ikke findes endnu, og den forventede dato står ved. **UÆNDRET** betyder, at tallet er bekræftet uændret for 2027 i en officiel kilde. **USIKKER** betyder, at tallet ikke er efterprøvet eller er omstridt, og begrundelsen står ved.

Mærket "⚠ reform" betyder, at *Aftale om skattereform* (regeringen og DF, faktaark 12/11-2026) vil ændre 2027-tallet, hvis aftalen vedtages. Tallet i kolonnen er gældende lov, som skat.dk viser det pr. 28/11-2026.

## Kilder brugt (alle officielle)

| Kort | Kilde |
|---|---|
| SVMN-§20 | svmn.dk, "Beløbsgrænser … reguleres efter PSL § 20 - 2026-2027" (offentliggjort 18/11-2026): https://svmn.dk/tal-og-metode/satser/regulering-af-beloebsgraenser/beloebsgraenser-i-skattelovgivningen-der-reguleres-efter-personskattelovens-20-2026-2027 |
| SVMN-LL | svmn.dk, "Ligningsloven - Satser": https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven |
| SVMN-PSL | svmn.dk, Personskatteloven og Arbejdsmarkedsbidragsloven, satsark: https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven |
| SKAT-KØR | skat.dk, "Beregn dit kørselsfradrag": https://skat.dk/borger/fradrag/koerselsfradrag/beregn-dit-koerselsfradrag |
| BEK-1008 | BEK nr. 1008 af 17/11-2026, Skatterådets satser for 2027 for befordring: https://www.retsinformation.dk/eli/lta/2026/1008 (og sktst.dk-nyhed 17/11-2026) |
| SVMN-KOM | svmn.dk, "Kommuneskatter - gennemsnitsprocenten i 2027": https://svmn.dk/tal-og-metode/satser/statistik-i-kommunerne/kommuneskatter-gennemsnitsprocenten-i-2027, "Top 20 - 2027": https://svmn.dk/tal-og-metode/satser/statistik-i-kommunerne/kommuneskatteprocenter-og-grundskyldspromiller-top-20-2027, "Kommuneskatteændringer i 2027" (26/10-2026): https://svmn.dk/tal-og-metode/satser/statistik-i-kommunerne/kommuneskatteaendringer-i-2027 |
| SVMN-REFORM | svmn.dk, faktaark "Ændringer i satser og beløbsgrænser" (Aftale om skattereform, 12/11-2026): https://svmn.dk/media/5hwcagey/faktaark_-aendringer-i-satser-og-beloebsgraenser.pdf |
| VEJ-10295 | VEJ nr. 10295 af 16/11-2026, satser på arbejdsløshedsforsikringens område 2027: https://www.retsinformation.dk/eli/retsinfo/2026/10295 |
| VEJ-10230/9122 | VEJ nr. 10230 af 9/12-2025 (a-området 2026) og VEJ nr. 9122 af 16/01-2026: https://www.retsinformation.dk/eli/retsinfo/2025/10230 |
| VEJ-10334 | VEJ nr. 10334 af 25/11-2026, regulering pr. 1/1-2027 af satser på Beskæftigelsesministeriets område (boligstøtte, folkepension, børnetilskud, normalbidrag): https://www.retsinformation.dk/eli/retsinfo/2026/10334 |
| VEJ-9336 | VEJ nr. 9336 af 24/03-2026, samme for 2026: https://www.retsinformation.dk/eli/retsinfo/2026/9336 |
| SVMN-BUY | svmn.dk, Børne- og ungeydelsesloven, satsark: https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/boerne-og-ungeydelsesloven |
| SU | su.dk satsider (2027-satser offentliggjort 3/11-2026): https://www.su.dk/satser og https://www.su.dk/su/naar-du-faar-su/saa-meget-maa-du-tjene/satser-for-maanedsfribeloeb |
| BORGER-FP | borger.dk, "Før du går på folkepension": https://www.borger.dk/pension-og-efterloen/folkepension/foer-du-gaar-paa-folkepension |
| BORGER-SYG | borger.dk, "Sygedagpenge, hvis du er lønmodtager": https://www.borger.dk/arbejde-dagpenge-ferie/Dagpenge-kontanthjaelp-og-sygedagpenge/sygedagpenge/Sygedagpenge-hvis-du-er-loenmodtager |
| EVS | info.skat.dk JV C.H.4.2.5.1: https://info.skat.dk/data.aspx?oid=1948982, svmn.dk Ejendomsskatteloven og Vurderingsstyrelsens pressemeddelelse om boligskatter 2027 |
| ELAFG | skat.dk, "Midlertidig nedsættelse af elafgiften i 2026 og 2027": https://skat.dk/erhverv/afgifter-paa-varer-og-ydelser-punktafgifter/nyhedsbrev-afgifter/midlertidig-nedsaettelse-af-elafgiften-i-2026-og-2027 |
| ASK | skat.dk, "Du har en aktiesparekonto": https://skat.dk/borger/aktier-og-andre-vaerdipapirer/aktiesparekonto |

---

## 1. Skat

Alle felter står i `src/lib/satser-2026.ts` (`SATSER_2026`, linje 14-78), medmindre andet er angivet.

| Felt (fil:linje) | 2026 i koden | 2027 officielt | Kilde | Status |
|---|---|---|---|---|
| `amBidrag` (:16) | 8 % | 8 % | SVMN-PSL | UÆNDRET |
| `bundskat` (:19) | 12,01 % | 12,01 % | SVMN-PSL, skat.dk | UÆNDRET |
| `mellemskat` (:20) | 7,5 % | 7,5 % | skat.dk tax rates | UÆNDRET |
| `mellemskatGraense` (:21) | 641.200 | 659.900 (⚠ reform: 673.900) | SVMN-§20, SVMN-REFORM | KLAR |
| `topskat` (:22) | 7,5 % | 7,5 % | skat.dk | UÆNDRET |
| `topskatGraense` (:23) | 777.900 | 800.500 | SVMN-§20 | KLAR |
| `topTopskat` (:24) | 5 % | 5 % (afskaffes fra 2028 iflg. reformaftalen) | skat.dk, SVMN-REFORM | UÆNDRET |
| `topTopskatGraense` (:25) | 2.592.700 | 2.668.200 | SVMN-§20 | KLAR |
| `personfradrag` (:28) | 54.100 | 55.700 | SVMN-§20, skat.dk | KLAR |
| `beskaeftigelsesfradragPct` (:29) | 12,75 % | 12,75 % | SVMN-LL | UÆNDRET |
| `beskaeftigelsesfradragMax` (:30) | 63.300 | 65.200 | SVMN-§20 | KLAR |
| Jobfradrag (findes **ikke** i koden) | (4,5 % over 235.200, maks. 3.100) | 4,5 % over 242.100, maks. 3.200 | SVMN-LL § 9 K | KLAR (ny parameter, se afsnit 7) |
| Seniorbeskæftigelsesfradrag (findes ikke i koden) | (8,5 %, maks. 37.000) | 8,5 %, maks. 38.100 | SVMN-LL § 9 J, stk. 6 | KLAR (valgfri udvidelse) |
| `kommuneskatSnit` (:33) | 25,049 % | 25,067 % | SVMN-KOM | KLAR |
| `kirkeskatSnit` (:34) | 0,639 % (snit for alle skatteydere) | 0,635 %. For medlemmer af folkekirken: 0,867 % (2026) og 0,871 % (2027) | SVMN-KOM tabel 1 og 2 | KLAR (se afsnit 7, punkt 6) |
| `KOMMUNER` (`src/lib/kommuner.ts:9-107`, 98 kommuner) | se afsnit 7 | 2027-tal for alle kommuner findes i svmn.dk's kommuneskattetabel (interaktiv, `/tal-og-metode/satser/oversigt-over-kommuneskatter`). Top/bund-20 og alle ændringer 2026→2027 er hentet | SVMN-KOM | KLAR |
| `aktieProgressionsgraense` (:37) | 79.400 | 89.600 (⚠ reform: 95.000) | SVMN-§20, skat.dk | KLAR |
| `aktieSatsLav` / `aktieSatsHoej` (:38-39) | 27 % / 42 % | 27 % / 42 % | skat.dk | UÆNDRET |
| `askLoft` (:40) | 174.200 | 179.300 (⚠ reform: 257.300) | SVMN-§20, ASK | KLAR |
| `askSats` (:41) | 17 % | 17 % | ASK | UÆNDRET |
| `arveBundfradrag` (:44) | 392.300 | 403.700 | SVMN-§20 (BOL § 6) | KLAR |
| `boafgift` / `tillaegsboafgift` (:45-46) | 15 % / 25 % | ikke slået op | | USIKKER (fast lovsats, men ikke efterprøvet i en 2027-kilde) |
| `gaveBundfradragNaer` (:49) | 80.600 | 83.000 | SVMN-§20 (BOL § 22) | KLAR |
| `gaveBundfradragSvigerboern` (:50) | 28.200 | 29.000 | SVMN-§20 | KLAR |
| `gaveafgift` / `gaveafgiftBedsteforaeldre` (:51-52) | 15 % / 36,25 % | ikke slået op | | USIKKER (som boafgift) |
| `koerselBundgraense` / `koerselHoejGraense` (:55-56) | 24 / 120 km | 24 / 120 km | BEK-1008 § 1 | UÆNDRET |
| `koerselSatsLav` (25-120 km) (:57) | 3,17 kr. (midlertidig 2026-forhøjelse) | **2,44 kr.** | BEK-1008 § 1 | KLAR (falder) |
| `koerselSatsHoej` (over 120 km) (:58) | 1,59 kr. | **1,22 kr.** | BEK-1008 § 1 | KLAR (falder) |
| `koerselYderkommuneSats` (:59) | 3,51 kr. | **2,70 kr.** | BEK-1008 § 2 | KLAR (falder) |
| `koerselEkstraFradragMax` (:60) | 30.800 (kun 2026, L 4 af juni 2026) | **15.400** | SKAT-KØR, SVMN-LL | KLAR (halveres) |
| `koerselEkstraIndkomstGraense` (:61) | 391.500 | 401.500 | SKAT-KØR | KLAR |
| `koerselEkstraAftrapningFra` (:62) | 341.500 | 351.500 | SVMN-§20, SKAT-KØR | KLAR |
| `koerselEkstraPct` / `…AftrapningPct` / `…MaxAftrapning` (:63-65) | 64 % / 1,28 / 2 % | 64 % / 1,28 / 2 % | SVMN-LL | UÆNDRET |
| `koerselBroStorebaelt` / `…Off` (:66-67) | 110 / 15 | 110 / 15 | SVMN-LL § 9 C, stk. 9 | UÆNDRET |
| `koerselBroOeresund` / `…Off` (:68-69) | 50 / 8 | 50 / 8 | SVMN-LL | UÆNDRET |
| `rentefradragVaerdi` / `…Hoej` (:72-73) og `RENTEFRADRAG_2026` (:286-296) | 33,6 % / 25,6 %, grænse 50.000/100.000 | ikke fundet i primærkilde | | USIKKER (koden bruger selv en sekundær kilde, borgerhaandbog.dk. Værdien følger kommuneskat + kirkeskat (+8 point under grænsen), og gennemsnittet er stort set uændret: 25,688 → 25,702 %) |
| `ratepensionMax` (:76) | 68.700 | 70.700 | SVMN-§20 (PBL § 16) | KLAR |
| `aldersopsparingMax` (:77) og `ALDERSOPSPARING_2026.grundbeloeb` (`aldersopsparing.ts:41`) | 9.900 | 10.200 | SVMN-§20 | KLAR |
| `ALDERSOPSPARING_2026.hoejtBeloeb` (`aldersopsparing.ts:43`) | 64.200 | 66.000 | SVMN-§20 | KLAR |
| `palSats` / afgifter 20 % og 40 % (`aldersopsparing.ts:48-51`) | 15,3 % / 20 % / 40 % | ikke slået op | | USIKKER |
| `SKATTEFRADRAG_2026.haandvaerkerMax` (:337) | 9.000 | 9.200 | SVMN-LL § 8 V (primærkilde, så "vejledende"-mærket kan fjernes) | KLAR |
| `SKATTEFRADRAG_2026.servicefradragMax` (:338) | 18.300 | 18.800 | SVMN-LL § 8 V | KLAR |
| `SKATTEFRADRAG_2026.fagforeningMax` (:339) | 7.000 | 7.000 | SVMN-LL § 13 | UÆNDRET |
| `SKATTEFRADRAG_2026.boligfradragSkattevaerdi` (:341) | 26 % | ikke en myndighedssats | | USIKKER (kodens egen forenkling) |
| `EJENDOMSVAERDISKAT.lavSats` / `hoejSats` (`ejendomsvaerdiskat.ts:19,21`) | 0,51 % / 1,4 % | 0,51 % / 1,4 % | EVS | UÆNDRET |
| `progressionsgraense` (`ejendomsvaerdiskat.ts:23`) | 9.007.000 | 9.007.000 (2026-grænsen gælder også i 2027) | EVS (JV C.H.4.2.5.1, SVMN-LL) | UÆNDRET |
| `forsigtighedsfradrag` (`ejendomsvaerdiskat.ts:25`) | 20 % | 20 % | Vurderingsstyrelsen 2027 | UÆNDRET |
| `GRUNDSKYLD_KOMMUNER` (`ejendomsvaerdiskat.ts:38-69`, 30 kommuner) | fx København 5,1, Frederiksberg 3,1 | Listen over ændringer i grundskyldspromillen 2026→2027 er tom. Stikprøver (København, Frederiksberg, Aarhus, Odense, Gentofte, Gladsaxe, Lyngby, Hvidovre, Hillerød, Køge, Greve, Randers) matcher top-20 for 2027 | SVMN-KOM | UÆNDRET |
| Moms `MOMS_SATS` (`api/v1/moms/route.ts:3`, `energi/elpriser.ts:12`) og `MOMS_REGISTRERINGSGRAENSE` 50.000 (`momsfrister.ts:13`) | 25 % / 50.000 | ikke slået op | | USIKKER (ingen kendt ændring, men ikke efterprøvet) |

## 2. Overførsler

| Felt (fil:linje) | 2026 i koden | 2027 officielt | Kilde | Status |
|---|---|---|---|---|
| `DAGPENGE_2026.fuldtid` (`satser-2026.ts:372`) | 22.041 | 22.515 | VEJ-10295 tabel 1 | KLAR |
| `.deltid` (:373) | 14.694 | 15.010 | VEJ-10295 | KLAR |
| `.dimittendFuldtidMedForsorgerpligt` (:374) | 18.074 | 18.462 | VEJ-10295 | KLAR |
| `.dimittendDeltidMedForsorgerpligt` (:375) | 12.049 | 12.308 | VEJ-10295 | KLAR |
| `.dimittendFuldtidUdenForsorgerpligt` (:376) | 15.759 | 16.098 | VEJ-10295 | KLAR |
| `.dimittendDeltidUdenForsorgerpligt` (:377) | 10.506 | 10.732 | VEJ-10295 | KLAR |
| Ny i VEJ 2027 og ikke i koden: dimittend uden forsørgelsespligt efter 481 timer (under 30 år: 11.071/7.380, fyldt 30: 13.984/9.323), ungesats 11.258/7.505 | – | se til venstre | VEJ-10295 | KLAR (valgfri udvidelse) |
| `.gaDag` / `.gaDagHalv` (:381-382) | 1.017 / 509 | 1.039 / 520 | VEJ-10295 tabel 2 | KLAR |
| `BESKAEFTIGELSESTILLAEG_2026` (`dagpenge-satser.ts:43`) | 26.198 ("Kilde: ingen læst") | 26.761 (fuldtid), 17.841 (deltid). 2026-tallet 26.198 = 26.761/1,0215 passer, så kilden kan nu angives som VEJ-10230 | VEJ-10295 | KLAR |
| `INDKOMSTKRAV_2026` (`dagpenge-satser.ts:53`) | **263.232 (forkert)** | 294.948 (2026 korrekt: 286.632) | VEJ-10295, VEJ-9122 | KLAR, og allerede forkert |
| Regeltal i `DAGPENGE_2026` (:378-390: 90 %, 1.924/3.848 timer, 12/18 mdr., 14 dage, 30/104 uger, 130 timer) | – | ikke ændret i VEJ 2027, men ikke efterprøvet enkeltvis | | USIKKER |
| Efterløn (`efterloen.ts:39-69`, afledt af dagpenge × 91 %/100 %) | 20.057 / 22.041 (fuldtid), 13.372 / 14.694 (deltid) | 100 %-sats 22.515 / 15.010. 91 % giver 20.489 / 13.659 | VEJ-10295 tabel 1 | KLAR (sker automatisk, når `DAGPENGE` opdateres) |
| Sygedagpenge `maxUgeSats` (`SygedagpengeBeregner.tsx:16`) | **4.750 ("2026 estimat", forkert)** | 2026 er 5.085 kr./uge og 137,43 kr./time. 2027 er ikke offentliggjort | BORGER-SYG, VEJ 2026 | IKKE OFFENTLIGGJORT (BM's "Satser for 2027"/vejledning ventes i december 2026). Allerede forkert |
| Sygedagpenge `arbejdsgiverperiodeDage` 30, `varighedUger` 22 (`SygedagpengeBeregner.tsx:17,20`) | 30 / 22 | ikke bekræftet for 2027. Lovforslag L 63 om 75 %-sats efter 22 uger fra 2027 er fremsat | BORGER-SYG | USIKKER |
| `BARSEL_2026.maxWeeklyRate` / `maxHourlyRate` (`satser-2026.ts:92-93`) | 5.085 / 137,43 | ikke offentliggjort. Reguleres første mandag i januar (4/1-2027) | barselsloven § 38 | IKKE OFFENTLIGGJORT (ventes december 2026) |
| `BARSEL_2026.selfEmployedProfitForMaxRate` (:91) | 264.420 (= 5.085 × 52) | følger ugesatsen | | IKKE OFFENTLIGGJORT |
| `FOLKEPENSION_2026.grundbeloeb` (`folkepension.ts:15`) | 7.544 | 7.729 | VEJ-10334 tabel 12, BORGER-FP | KLAR |
| `.tillaeg.enlig` / `.samlevende` (:17-18) | 8.729 / 4.467 | 8.943 / 4.576 | VEJ-10334 tabel 12 | KLAR |
| `.iAlt.enlig` / `.samlevende` (:21-22) | 16.273 / 12.011 | 16.672 / 12.305 | afledt af ovenstående | KLAR |
| `.indkomstgraenser` (:30-32) | enlig 99.200 / 438.380. Samlevende 198.800 / 533.800 og 198.800 / 366.400 | borger.dk: enlig 100.800 / 448.100, med pensionist 201.900 / 545.100, uden pensionist 201.100 **eller** 201.900 / 373.500 (borger.dk modsiger sig selv). Lovens fradragsbeløb i VEJ-10334: 92.000 / 184.300 (2026: 89.400 / 179.100) | BORGER-FP, VEJ-10334 tabel 14 | USIKKER (borger.dk har to forskellige tal, og borger.dk's grænse er ikke lovens fradragsbeløb. Koden har også 438.380 for 2026, mens borger.dk siger 438.200) |
| `.indkomstgraenser.*.pct` og `samleverAndelMedRegel` (:30-38) | 30,9 / 16 / 32 %, 46 % | 30,9 / 16 / 32 %, fradrag 54 % (altså 46 % tæller) | VEJ-10334 tabel 14 | UÆNDRET |
| `BOERNE_SATSER_2026` (`borneungeydelse.ts:29-32`), hel pr. udbetaling | 0-2 år 5.370, 3-6 år 4.248, 7-14 år 3.342 (kvartal), 15-17 år 1.114 (måned) | 5.478, 4.332, 3.408 (kvartal), 1.136 (måned). Halv: 2.739 / 2.166 / 1.704 / 568 | SVMN-BUY | KLAR |
| `BOERNEUNGEYDELSE_2026.aftrapning.graense` / `.pct` (:47-49) | 961.100 / 2 % | 989.100 / 2 % | SVMN-BUY, SVMN-§20 | KLAR |
| `BARNETILSKUD_2026` (`barnetilskud.ts:46-121`), kr. pr. kvartal | ordinært 1.741, ekstra 1.774, særligt 4.449 (+ tillæg 576 = 5.025), flerbørn 2.874 | 1.786, 1.820, 4.566 (+ 591 = 5.157), 2.949 | VEJ-10334 tabel 17 | KLAR |
| `BOERNEBIDRAG_2026` (`boernebidrag.ts:41-51`) | normalbidrag 1.675/md. (grundbeløb 1.483 + tillæg 192). År: 17.796 / 2.304 | 1.719/md. (1.522 + 197). År: 18.264 / 2.364 | VEJ-10334 tabel 18 | KLAR |
| `SKATTEFRADRAG_NORMALBIDRAG_MAANED` / `…TILLAEGSFRADRAG_MAANED` (`boernebidrag.ts:77,80`) | 1.483 / 192 | 1.522 / 197 | VEJ-10334, SVMN-LL ("ikke-fradragsberettiget børnebidrag" 2.364) | KLAR |
| `INDKOMSTNIVEUER_2026` (`boernebidrag.ts:64-68`) | vejledende indkomster 2026 | Familieretshusets "Vejledning om børnebidrag pr. 1. januar 2027" findes ikke endnu | familieretshuset.dk (viser kun 2026) | IKKE OFFENTLIGGJORT (ventes ved årsskiftet/januar 2027) |
| Aldersopsparing og ratepension | se afsnit 1 | | | |

## 3. Bolig

| Felt (fil:linje) | 2026 i koden | 2027 officielt | Kilde | Status |
|---|---|---|---|---|
| `BOLIGSIKRING_2026.indkomstGraense` (`boligsikring.ts:22`) | 170.300 | 173.500 | VEJ-10334 tabel 2 | KLAR |
| `.indkomstGraensePrBarn` (:24) | 44.900 | 45.700 | VEJ-10334 | KLAR |
| `.mindstEgenbetaling` (:26) | 28.700 | 29.200 | VEJ-10334 | KLAR |
| `.maksBoligsikring` (:28) | 50.412 | 51.360 | VEJ-10334 | KLAR |
| `.maksHusleje` (:32) | 95.500 | 97.300 | VEJ-10334 | KLAR |
| `.formueGraenseLav` / `.formueGraenseHoej` (:38-39) | 896.400 / 1.793.000 | 913.500 / 1.827.100 | VEJ-10334 | KLAR |
| `.minimumsBeloeb` (:41) | 3.696 | 3.768 | VEJ-10334 | KLAR |
| Procenter (`:30,34,36,43,45`: 25 %, 5 %, 15 %, 60 %, 18 %) | – | står ikke i VEJ-10334 (lovens procenter) | | USIKKER |
| `BOLIGSTOETTE_2026.maximumMonthly.nonPensioner.oneToThreeChildren` / `fourPlusChildren` (`satser-2026.ts:230-231`) og `newDisabilityPension` (:234-236) | 4.201 / 5.251 | 4.280 (51.360/12) / 5.350 (+25 %) | VEJ-10334 tabel 2 | KLAR |
| `…nonPensioner.noChildren` (:229) | 1.194 | står ikke direkte i VEJ-10334 | | USIKKER |
| `…oldPension` (:239-241) | 4.969 / 4.969 / 6.211 | 5.113 (61.356/12) / 5.113 / ca. 6.391 (+25 %, afrunding ikke bekræftet) | VEJ-10334 tabel 1 | KLAR (4+ børn: USIKKER på afrundingen) |
| `BOLIGSTOETTE_2026.wealth.nonPensioner` (:250-251) | 896.400 / 1.793.000 | 913.500 / 1.827.100 | VEJ-10334 tabel 2 | KLAR |
| `BOLIGSTOETTE_2026.wealth.pensioner` (:254-255) | 1.060.300 / 2.120.800 | 1.091.100 / 2.182.300 | VEJ-10334 tabel 1 | KLAR |
| `BOLIGSTOETTE_2026.sources.officialRates` (:225) | VEJ 9336 | skal pege på VEJ 10334 | | KLAR |

## 4. Bil og energi

| Felt (fil:linje) | 2026 i koden | 2027 officielt | Kilde | Status |
|---|---|---|---|---|
| `elafgift` (`energi/elpriser.ts:25`) | 0,008 kr./kWh | 0,8 øre/kWh til og med 31/12-2027 (fra 2028: 60,9 øre i 2015-niveau) | ELAFG (lov nr. 1775 af 29/12-2025) | UÆNDRET |
| `nettarif` / `transmission` / `system` (`energi/elpriser.ts:22-24`) | 0,25 / 0,043 / 0,072 | Energinet/netselskabernes 2027-tariffer er ikke slået op (ikke en myndighedssats) | | USIKKER |
| Kørselsfradrag og broer | se afsnit 1 | | | |
| Bilafgifter (`bil-omkostninger.ts:72-87`, "vaegt"-beløb 4.000/5.500/3.000/0) | skøn, ingen kilde | Koden beregner ikke registreringsafgift eller grøn ejerafgift efter officielle satser. Beløbene er typiske skøn | | USIKKER (ikke en sats. Bør mærkes som skøn eller kobles til Motorstyrelsens 2027-satser) |
| Øresundsbron-priser (`oresundsbroen.ts:43-57`) | priser fra 14/9-2026 | kommerciel prisliste, ikke en myndighedssats | | USIKKER (genlæs prislisten i januar) |
| Porto (`porto.ts`) | dao-priser 2026 | kommerciel prisliste | | USIKKER (genlæs i januar) |

## 5. Familie (SU og barsel)

| Felt (fil:linje) | 2026 i koden | 2027 officielt | Kilde | Status |
|---|---|---|---|---|
| `SU_2026.udeboende` (`satser-2026.ts:166`) | 7.426 | 7.608 | SU | KLAR |
| `.homewardBase` (:167) | 1.154 | 1.182 | SU | KLAR |
| `.homewardMaximum` / `.homewardMaximumSupplement` (:168-169) | 3.202 / 2.048 | 2027-tabellen står ikke i su.dk's statiske HTML (kun grundsats og indkomstgrænser) | SU | USIKKER (læs su.dk's tabel i browser) |
| `.homewardLegacy` (:170) | 3.692 | 3.782 | SU | KLAR |
| `.parentalIncomeYear` (:152) | 2024 | 2025 | SU | KLAR |
| `.parentalIncome` (:177-179) | 419.589 / 710.077 / 43.086 | 431.757 / 730.669 / 44.335 | SU | KLAR |
| `.youthLegacy18To19Base` / `.youthAway18To19Base` (:181-182) | 1.643 / 4.764 | 1.683 / 4.881 | SU | KLAR |
| `.singleParentSupplement` / `…SharedHome` (:183-184) | 7.426 / 2.966 | 7.608 / 3.039 | SU | KLAR |
| `.disabilitySupplement` (:186-187) | 10.562 / 6.624 | 10.821 / 6.786 | SU | KLAR |
| `.freeAllowance` (:190-195) | 15.297 / 20.749 / 23.598 / 45.420 / 3.921 / 34.129 | 15.741 / 21.351 / 24.282 / 46.737 / 4.035 / 35.119 | SU | KLAR |
| `.loan` beløb (:198-202) | 3.799 / 1.900 / 5.699 / 9.801 / 129.106 | 3.892 / 1.947 / 5.839 / 10.041 / 132.269 | SU | KLAR |
| `.loan.duringStudyRate` (:203) | 4 % | ikke slået op | | USIKKER |
| `.loan.afterGraduationRate` (:204) | 2,85 % | rente efter studiet = diskonto + 1 % pr. 1/1 | su.dk renteside | IKKE OFFENTLIGGJORT (fastsættes primo januar 2027) |
| Udlandsstipendium | – | su.dk: offentliggøres senere | SU-nyhed 3/11-2026 | IKKE OFFENTLIGGJORT |
| `BARSEL_2026` regeltal (uger, timer, `earmarkedModelStart`) | 24/52/9/13 uger osv. | ingen kendt ændring for 2027, ikke efterprøvet | | USIKKER |
| Feriepenge 12,5 % og skøn `skatPct` 38 % (`FeriepengeBeregner.tsx:67-74`) | 12,5 % | ikke slået op | | USIKKER (lovfast, ikke efterprøvet) |
| Helligdage (`helligdage.ts`) | beregnes ud fra påskedatoen, store bededag er udeladt | ingen ændring nødvendig | | UÆNDRET (algoritmisk) |

## 6. Tekst og årstal

Tallene er hårdkodet mange steder ud over datafilerne. Alt herunder skal skiftes eller genereres ved årsskiftet.

| Område | Omfang | Bemærkning |
|---|---|---|
| Sidetitler, metaTitle og ogTitle med "2026" | 47 linjer i `src/lib/page-data.ts` (fx :3532-3537 løn efter skat, :3549 brutto/netto, :3571 feriepenge, :3597 dagpenge, :3623 sygedagpenge, :3725 efterløn, :3751 aldersopsparing, :3779 topskat, :3796 skattefradrag, :3819 aktieskat, :3862 gaveafgift, :3888 kirkeskat, :3937 skatteprocent, :3986 rentefradrag, :4015 boligstøtte, :4040 boligsikring, :4118 ejendomsværdiskat) | Årstallet er skrevet ind som tekst. Bør komme fra én `SATS_AAR`-konstant |
| Blog-URL'er med "2026" i sluggen | 15 mapper i `src/app/blog/` (barsel, biloekonomi, boernebidrag, boernepenge, boliglaan, boligsalg, boligstoette, elpriser, fradrag, koeb-af-bolig, leasing, maanedsbudget, rentefradrag, skat, su) | Kræver en beslutning: nye 2027-URL'er med 301-redirect, eller årsløse slugs. Det er en SEO-beslutning |
| Filer under `src/app` med "2026" i tekst | 85 filer (tungest: `blog/page.tsx` 47, `boernepenge-2026…` 45, `skat-2026…` 42, `fradrag-2026…` 33, `boligsalg-2026…` 32, `su-2026…` 31, `dagpenge-saadan…` 29) | H1, brødtekst, FAQ og schema |
| Satser skrevet som tekst uden for datafilerne (driftrisiko) | `LoenBeregner.tsx:131-139` (641.200 / 777.900 / 2.592.700), `brutto-netto/page.tsx:57-58`, `page-data.ts:3951,3954` (777.900), `page-data.ts:3752-3773` (9.900 / 64.200), `page-data.ts:635-636` (22.041, 26.198, 263.232), `page-data.ts:3638` (4.750), `page-data.ts:3813` (7.000), `page-data.ts:3879` (80.600), `page-data.ts:4309,4311` og `befordringsfradrag/page.tsx:74-76` (30.800 / 341.500 / 391.500), `arveafgift/page.tsx:16` (392.300), `loen-efter-skat-eksempler.ts:44,56` (54.100), `aktieskat-eksempler.ts:36` (79.400), `topskat-eksempler.ts:19-55` (641.200), `boernepenge-eksempler.ts:15-105` (5.370 / 4.248 / 3.342 / 1.114), `barsel/Opsaetning.tsx:303,331,332` og `barsel/InfoTip.tsx:39` (264.420 / 5.085 / 7.426), `blog/pension-hvor-meget…:68,175-183` (folkepensionsbeløb), `blog/dagpenge-saadan…:32-125` (22.041 / 18.074 / 15.759), `blog/su-2026…:52` (15.297), `blog/fradrag-2026…:286` (18.300). Kørselssatserne "3,17", "1,59" og "3,51" står som tekst i `befordringsfradrag/page.tsx` og `page-data.ts`. "12,01" står i 9 filer, "33,6"/"25,6" i 6-9 filer, "25,049" i 4 filer | Find dem med `/home/orca/dev/scratch/minb-tmp/drift.py` (skrevet til denne rapport) |
| Felter med `verifiedAt` og kildetekster med "2026" | `satser-2026.ts`, `folkepension.ts`, `borneungeydelse.ts`, `barnetilskud.ts`, `boligsikring.ts`, `boernebidrag.ts:19-30` (`BOERNEBIDRAG_AAR = 2026`), `aldersopsparing.ts:24-34` (citater med "i 2026") | Skal opdateres sammen med tallene |
| Relative årstal, der bliver forkerte | `barnetilskud.ts:149` `stoppesFraAar: 2027` (skal være 2028 i 2027), `feriepenge/page.tsx:55` "Ferieåret 2025/2026" (allerede forældet efter 1/9-2026), `aldersopsparing.ts:145` kommentar "2026 + 7", `SU_2026.parentalIncomeYear` | |
| Navne på konstanter | `SATSER_2026`, `DAGPENGE_2026`, `beregnFolkepension2026` m.fl. bruges i 72 filer | Navnene skal ikke omdøbes ved hvert årsskifte, se afsnit 8 |

---

## 7. Allerede forkert i 2026 (gælder i dag)

1. **Kommuneskat og kirkeskat pr. kommune (`src/lib/kommuner.ts`) er forkerte næsten overalt.** Jeg har regnet 2026-værdien tilbage fra svmn.dk's 2027-tabeller (top/bund-20) og ændringslisten 2026→2027. Kun 2 af 41 kontrollerbare kommuneskatter passer, og 0 af 37 kirkeskatter. Eksempler (kode → korrekt 2026): København 23,80 → 23,39, Gentofte 22,80 → 24,14, Frederiksberg 23,40 → 24,50, Aarhus 25,10 → 24,52, Brøndby 27,10 → 24,30, Vejle 25,40 → 23,40, Rudersdal 22,50 → 23,47, Langeland 27,80 → 26,30, Vesthimmerland 26,60 → 26,30. Kirkeskat: Gentofte 0,43 → 0,38, Aarhus 0,59 → 0,74, Læsø 1,05 → 1,30, Fanø 0,80 → 1,14. Tabellen bruges af løn efter skat, kirkeskat, skatteprocent og topskat. Den skal genindlæses fuldt fra svmn.dk's kommuneskattetabel (for 2026 og 2027). Kommentaren øverst siger "Kilde: skm.dk", men tallene stammer ikke derfra.
2. **Bundskatten regnes af et forkert grundlag** i `src/lib/skattefordeling.ts:62-64` (`beregnSkat`, bruges af brutto/netto og skatteprocent), `src/components/LoenBeregner.tsx:115-118 og :190-194` (løn efter skat) og `src/components/TopskatBeregner.tsx:95`. Bundskat beregnes af `indkomst − personfradrag − beskæftigelsesfradrag`. Beskæftigelsesfradraget er et ligningsmæssigt fradrag og må kun trække fra i kommune- og kirkeskattegrundlaget, ikke i bundskatten (PSL § 6). Ved 480.000 kr. brutto undervurderes skatten med ca. 6.800 kr. om året, og ved fuldt beskæftigelsesfradrag (63.300) med ca. 7.600 kr. `src/lib/barsel/netto.ts:51-57` gør det rigtigt (`bundGrundlag = personligIndkomst − personfradrag`), så sitet regner to forskellige nettolønninger.
3. **Jobfradraget mangler** i alle nettolønsberegninger (2026: 4,5 % af arbejdsindkomst over 235.200, højst 3.100 kr., SVMN-LL § 9 K). Det betyder op til ca. 800 kr. for meget i skat om året, så det trækker i modsat retning af punkt 2.
4. **`INDKOMSTKRAV_2026 = 263.232`** (`dagpenge-satser.ts:53`, også tekst i `page-data.ts:636`). Det korrekte 2026-tal er 286.632 kr. (VEJ 9122/10230), og 2027-tallet er 294.948 kr.
5. **Sygedagpenge-maks `4.750` kr./uge** (`SygedagpengeBeregner.tsx:16`, FAQ i `page-data.ts:3638`). Det korrekte 2026-tal er 5.085 kr./uge og 137,43 kr./time (borger.dk). Samtidig regner komponenten `timeløn × timer × 90 %`, men sygedagpenge for lønmodtagere er timelønnen efter AM-bidrag op til loftet, ikke 90 % (borger.dk og BM's vejledning om beregning af sygedagpenge).
6. **Kirkeskat-gennemsnittet bruges forkert**: `kirkeskatSnit = 0,639 %` er gennemsnittet for *alle* skatteydere, men det bruges som sats for medlemmer (`barsel/netto.ts:38`, fallback i `kirkeskat.ts:62`). Gennemsnittet for medlemmer af folkekirken er 0,867 % (2026) og 0,871 % (2027), SVMN-KOM tabel 2.
7. **Folkepensionsalderen er forskudt et halvt år for årgangene 1954-1955** i `folkepension.ts:41-45` (`alderSkala`) og den tilhørende test `folkepension.test.ts:236-240`. Koden giver født 1/1-30/6-1954 = 65 år og født 1/7-31/12-1955 = 66½ år. Borger.dk (og sitets egen `pensionsalder.ts:58-100`) siger 65½ og 67. Skalaens `fra`-datoer burde være 1954-01-01 → 65,5, 1954-07-01 → 66, 1955-01-01 → 66,5 og 1955-07-01 → 67. Det rammer `FolkepensionsalderBeregner` og efterløn. Konsekvensen er lille i praksis, da årgangene allerede er gået på pension, men de to moduler modsiger hinanden.
8. **Folkepension `bortfaldOver` for enlige er 438.380** (`folkepension.ts:30`). Borger.dk viser 438.200 for 2026.
9. **"Ferieåret 2025/2026"** (`feriepenge/page.tsx:55`) er forældet siden 1/9-2026.
10. **Typo**: `GRUNDSKYLD_KOMMUNER.ballerup.navn = "Ballrup"` (`ejendomsvaerdiskat.ts:57`).

Kørselssatserne for 2026 (3,17 / 1,59 / 3,51, ekstra 30.800) er **korrekte** for 2026 (midlertidig forhøjelse ved L 4, vedtaget 25/6-2026). De falder til 2,44 / 1,22 / 2,70 og 15.400 i 2027. Det er den største enkeltændring brugerne vil mærke, og blogtekster, der lover "3,17 kr.", skal rettes til 1/1.

## 8. Struktur: understøtter koden flere år?

**Nej.** Der er ingen årvælger. Hvert sats-objekt findes præcis én gang som `X_2026` (`SATSER_2026`, `SU_2026`, `DAGPENGE_2026`, `FOLKEPENSION_2026`, `BOERNEBIDRAG_2026` osv.), og objektet importeres direkte under sit årsnavn i 72 filer. Det positive er, at de fleste satser allerede har én ejer (`satser-2026.ts` plus en håndfuld domænefiler), og at nogle sider genererer tekst fra konstanterne (arveafgift, gaveafgift, kirkeskat). Det negative er:

- Årstallet sidder i navnene, så en opdatering kræver omdøbning i 72 filer, eller at "2026"-navnet kommer til at indeholde 2027-tal.
- Mindst 30 tal er skrevet som tekst i sider, blog, FAQ og komponenter (afsnit 6).
- `kommuner.ts` og `SygedagpengeBeregner.tsx` ligger uden for den centrale fil.
- Dato-logik bruger dags dato (`aldersopsparing.ts:150`, `borneungeydelse.ts:202`, `folkepension.ts:259`), mens satserne er låst til 2026. Fra 1/1-2027 blandes 2027-datoer med 2026-satser.

**Mindste struktur, der gør årsskiftet til en ren dataopdatering:**

1. `src/lib/satser/2026.ts` og `src/lib/satser/2027.ts`, der hver eksporterer ét objekt med samme type (`Satser`): skat, dagpenge, SU, boligstøtte, folkepension, børneydelse, børnetilskud, børnebidrag, barsel, sygedagpenge, aldersopsparing, ejendomsskat og kommuner. Typen tvinger 2027-filen til at have alle felter. Felter, der ikke er offentliggjort, sættes til `null` med en `afventer: "BM december 2026"`-note, og siden viser så det sidste kendte tal med en tydelig mærkning.
2. `src/lib/satser/index.ts` med `export const SATS_AAR = 2026 | 2027` (fx `new Date() >= 2027-01-01 ? 2027 : 2026`, eller en env-variabel ved build) og `export const SATSER = satserFor(SATS_AAR)`. Alle 72 importører skifter én gang fra `SATSER_2026.x` til `SATSER.x`. Navnene skal derefter aldrig røres igen.
3. Titler, H1, FAQ og blog bruger `${SATS_AAR}` og formaterede tal fra `SATSER` i stedet for tekst. Det gør `page-data.ts` allerede enkelte steder (fx kirkeskat-titlen), så mønstret findes.
4. Kommuner som data: `src/lib/satser/kommuner-2027.json`, genereret fra svmn.dk's tabel af et lille script, så de 98 rækker ikke tastes i hånden igen.
5. En vagt-test, der fejler, hvis et tal fra `SATSER` står som tekst i `src/app` eller `page-data.ts`. `drift.py` fra denne rapport kan bruges som udgangspunkt, og repoet har i forvejen `fact-consistency.test.ts`, som den kan bygge på.
6. Hvis en årvælger ønskes på enkelte beregnere (fx løn efter skat 2026/2027 i december og januar), er det med 1-2 gratis: `satserFor(aar)` findes allerede.

## 9. Optælling

Optællingen er pr. tabelrække i afsnit 1-5 (talt med script).

| Status | Antal rækker |
|---|---|
| KLAR | 67 |
| IKKE OFFENTLIGGJORT | 6 |
| UÆNDRET | 20 |
| USIKKER | 19 |
| I alt | 112 rækker (mange rækker dækker flere felter, fx de 6 SU-fribeløb eller de 4 børneydelsessatser) |

IKKE OFFENTLIGGJORT med forventet dato: sygedagpenge-maks, barsel-maks (ugesats/timesats) og barsel-overskudsgrænse for selvstændige (BM, december 2026, gælder fra 4/1-2027), vejledende indkomstniveauer for børnebidrag (Familieretshuset, januar 2027), SU-lånerente efter studiet (primo januar 2027), udlandsstipendium (su.dk "senere").

Afventende politik: Skattereformaftalen af 12/11-2026 vil ændre mellemskattegrænsen (673.900), aktieprogressionsgrænsen (95.000) og ASK-loftet (257.300) for 2027, hvis den vedtages før årsskiftet. Skatteministeriet har ikke opdateret § 20-listen med disse tal, og skat.dk viser gældende lov. Der er også fremsat L 63 om sygedagpenge efter 22 uger. Begge bør tjekkes igen omkring 20/12-2026.
