# Samtykkeløsning til AdSense på minberegner.dk

Dato: 28/11-2026. Kun research, ingen kode ændret. Alle sizes er målt 28/11-2026 med curl/bundlephobia. Citater er fra Googles og IAB's egne sider, medmindre andet står.

## Konklusion

**Anbefaling: Googles egen gratis CMP** (AdSense, Privacy & messaging, "European regulations message", TCF CMP-ID 300). Det er den eneste løsning, der både er minimal at vedligeholde, Google-certificeret og giver adgang til personaliserede annoncer. Vi skriver ingen samtykkekode selv, og den koster 0 kr.

**Alternativ: eget banner (vanilla-cookieconsent, Mads' standard) uden TCF**, med AdSense kun efter "Accepter" og kun "limited ads". Det er lovligt og lynhurtigt, men ikke certificeret. Det koster indtjening, giver en advarsel i Policy center, og kræver at "Maximize message coverage" slås fra (ellers viser Google sit eget banner oveni).

**Det Mads ønskede (egen eller open source, og Google-godkendt) findes ikke i praksis.** Ingen open source-CMP er Google-certificeret til genbrug, og en egen CMP kræver IAB-registrering (1.575 EUR/år) plus Googles certificering og løbende TCF-opdateringer. Det står ikke mål med et site på 10.000 besøg/md. Det er min vurdering, ikke en kildebelagt tal.

### De tre vigtigste fakta
1. **Certificeret TCF-CMP kræves kun for personaliserede annoncer** i EØS/UK (siden 16/1-2024) og Schweiz (siden 31/7-2024). Trafik fra ikke-certificeret CMP "may be eligible for non-personalized ads or limited ads". Kilde: [Google, krav til publishers](https://support.google.com/adsense/answer/13554116?hl=en).
2. **Ny fælde siden 9/10-2026: "Maximize message coverage"** er slået til som standard. Mangler en EØS/UK-annonceforespørgsel en TC-streng, viser Googles CMP selv et samtykkebanner via adsbygoogle-tagget. Et eget, ikke-TCF-banner giver derfor to dialoger, medmindre kontoen slår funktionen fra. Kilde: [Google](https://support.google.com/adsense/answer/18189118) og [ppc.land](https://ppc.land/google-gives-adsense-publishers-30-days-to-opt-out-of-fallback-banners/).
3. **Egen CMP koster 1.575 EUR/år hos IAB Europe** (ca. 11.700 kr, omregnet af mig), plus validering, Googles certificering (kontakt via intake-formular, genertificering hver 12. måned) og to tvungne TCF-opgraderinger på 8 måneder (v2.3 pr. 28/2-2026, v2.4 pr. 23/10-2026). Kilde: [IAB Europe](https://iabeurope.eu/join-the-tcf/), [Google](https://support.google.com/adsense/answer/13554020?hl=en), [IAB 16/7-2026](https://iabeurope.eu/wp-content/uploads/TCF_V-CMP_comms_TCFpoliciesV5.0.bAndSpecificationsV2.4ConfirmationOf-theTimeline_160726_IABEurope.pdf).

### Rettelse til wiki-beslutningen 17/11 (`google-adsense`)
Wiki-noten siger "eget banner + `requestNonPersonalizedAds=1` giver ikke-personaliserede annoncer". Tre ting skal justeres:
- Uden TC-streng forsøger Google at vise **limited ads**, ikke NPA ("Google will also attempt to serve an eligible limited ad for requests from the EEA, the UK, or Switzerland" uden TC-streng fra certificeret CMP). NPA hviler på samtykke til Purpose 1 aflæst i TC-strengen. At NPA-flaget i sig selv giver NPA uden TC-streng, er derfor ikke dokumenteret. (Min læsning af Googles tekst, ikke en direkte garanti.) Kilde: [Limited ads](https://support.google.com/adsense/answer/14210870?hl=en), [TCF-integration](https://support.google.com/adsense/answer/9804260).
- "Maximize message coverage" (se ovenfor) findes ikke i noten.
- Kontoen skal genaktiveres, før Privacy & messaging kan åbnes (wiki: kontoen deaktiveret 17/11).

## 1. Hvad Google kræver pr. nov. 2026

| Annoncetype i EØS/UK/CH | Krav | Kilde |
|---|---|---|
| Personaliserede | Google-certificeret CMP integreret med IAB TCF. "Only traffic from a certified CMP is eligible for personalized ads." Fra 1/3-2026 skal TC-strenge være TCF v2.3. | [publishers](https://support.google.com/adsense/answer/13554116?hl=en), [v2.3](https://support.google.com/adsense/answer/9999955) |
| Ikke-personaliserede (NPA) | Kræver samtykke til Purpose 1 (lagring/adgang på enheden). Cookies bruges stadig til frequency capping og rapportering, så samtykke kræves. Uden Purpose 1-samtykke: "you should not call Google's ad tag", kun limited ads kan serveres. | [TCF-integration](https://support.google.com/adsense/answer/9804260), [personalisering](https://support.google.com/adsense/answer/7670312?hl=en) |
| Limited ads | Intet samtykke eller certificeret CMP nødvendigt. Slået til som standard (Brand Safety, Blocking controls, Ad serving). Bruger kun cookies/local storage til ugyldig trafik (IVT). Udgiver skal stadig følge EU User Consent Policy. | [Limited ads](https://support.google.com/adsense/answer/14210870?hl=en) |

**Uden certificeret CMP:** Annoncer stopper ikke. Policy center viser "You're not currently using a certified Consent Management Platform (CMP)" og status "Restricted ad personalization". Det gælder AdSense til display. For AdSense for Search/Domains/ProSE er det anderledes: uden CMP eller `ivt`-parameter serveres ingen annoncer. Kilde: [Policy center](https://support.google.com/adsense/answer/15689616?hl=en), [publishers](https://support.google.com/adsense/answer/13554116?hl=en).

**TCF-versioner:** Google kræver v2.3 (frist 28/2-2026, mandatorisk fra 1/3-2026, ellers kan forespørgsler falde til limited ads eller droppes). IAB Europe har desuden v2.4 med frist 23/10-2026 for web. Jeg fandt ikke et separat Google-krav om v2.4. Kilde: [Google announcements](https://support.google.com/adsense/announcements/9189068?hl=en), [IAB Europe](https://iabeurope.eu/wp-content/uploads/TCF_V-CMP_comms_TCFpoliciesV5.0.bAndSpecificationsV2.4ConfirmationOf-theTimeline_160726_IABEurope.pdf).

**EU User Consent Policy** kræver samtykke til cookies/lokal lagring og til personalisering, optegnelser over samtykke og klar tilbagetrækning. Den nævner ikke TCF. Kilde: [Google](https://www.google.com/about/company/user-consent-policy/).

## 2. Egen CMP: pris og proces

- **IAB Europe:** ansøg om årligt CMP-medlemskab i CMP Portal, bestå "CMP Validation test", få CMP-ID og listning. Gebyr 1.575 EUR/år (auto-fornyelse, ingen refusion, kan stige). Udgivere kan registrere en "Private CMP". Kilde: [Join the TCF](https://iabeurope.eu/join-the-tcf/), [TCF for CMPs](https://iabeurope.eu/tcf-for-cmps/).
- **Google-certificering:** kun IAB-registrerede CMP'er kan søge. Formularen kræver CMP-ID, live sites med testlogin, accept af Googles Consent Management Requirements-aftale og svar om Additional Consent. Intet gebyr nævnt, ingen tidsplan. Genertificering mindst hver 12. måned. Google tjekker ikke fuld TCF- eller lovoverholdelse. Kilde: [for CMPs](https://support.google.com/adsense/answer/13554020?hl=en), [intake-formular](https://support.google.com/admanager/contact/cmp_certification_interest).
- **Findes private CMP'er på Googles liste?** Ja, ca. 50 ("(Private)"), mest store firmaer, men også små som Guitar Tabs LLC (384) og ILOVEPDF SL (417). Det viser, at vejen er åben. Jeg fandt ingen beretning om forløb, tid eller afvisningsrate. Kilde: [Googles certificerede liste](https://support.google.com/admanager/answer/13554116?hl=en).
- **Teknisk byrde:** Global Vendor List er ca. 955 KB rå (ca. 113 KB gzip over ledningen), 1.244 vendors, version 187, cache 7 dage. Kilde: [vendor-list.consensu.org](https://vendor-list.consensu.org/v3/vendor-list.json). Byggeklodserne `@iabtechlabtcf/core` (33 KB min / 9,5 KB gzip) og `cmpapi` (8,4 KB / 2,8 KB gzip) er Apache-2.0. Kilde: [bundlephobia core](https://bundlephobia.com/api/size?package=@iabtechlabtcf/core@1.5.22). En egen TCF-CMP vil dermed ligge på ca. 28 KB gzip kode plus GVL, langt fra "minimal".
- **Realisme for ét site:** Nej. Gebyr, vedligehold af to TCF-versioner på 8 måneder og certificering er uforholdsmæssigt ved en indtjening, der med 4 sider og én annonce pr. side næppe er i nærheden af 11.700 kr/år (mit skøn).

## 3. Open source og alternativer

Mål 28/11-2026. "Certificeret" = på Googles liste pr. samme dato.

| Løsning | Licens | Størrelse | TCF | Google-certificeret | Vedligehold |
|---|---|---|---|---|---|
| vanilla-cookieconsent 3.3.0 (orestbida) | MIT | JS 24,3 KB min / 10,5 KB gzip, CSS 32 KB / 5,5 KB gzip | Nej. Forfatteren: bliver "very likely never" CMP | Nej | Udgivet 3/11-2026 |
| Klaro 0.7.21 | BSD-3 | 212 KB min / 64,6 KB gzip (uden CSS) | Nej | Nej | Sidste npm-udgivelse 26/3-2024 |
| Osano cookieconsent 3.1.1 (open source-biblioteket) | MIT | 20,7 KB / 6,8 KB gzip + CSS 1,3 KB gzip | Nej | Nej. (Osano CMP, ID 279, er et andet, kommercielt produkt) | Sidste udgivelse 23/5-2019 |
| c15t 3.3.0 + `@c15t/iab` | Apache-2.0 | `@c15t/iab` 48,7 KB min / 15,2 KB gzip, plus ekstra chunk 9,5 KB gzip, uden core/react | TCF 2.4 via tilvalg | Nej. Inths administrerede CMP-ID 490 er ikke på Googles liste. Ejer man selv ID, skal man selv certificeres | Udgivet 26/11-2026 |
| Conzent OCI (self-host) | Apache-2.0 | Ikke oplyst | Hævder TCF 2.4, skal registrere eget CMP-ID | Nej som self-host. Conzents cloud (Conzent ApS, København, ID 446) er certificeret | Docker + Redis + DB, 1 GB RAM |
| Conzent cloud | Kommerciel | consent.js 23,2 KB / 9,0 KB gzip (generisk loader) | TCF 2.4, ID 446 | **Ja** (ID 446) | Fra 7 EUR/site/md. (14 dages prøve) |
| Consenti (santoshe61) | Åben | Ikke målt | Delvis TCF 2.3, ikke registreret | Nej | Ikke vurderet |
| Googles CMP (ID 300) | Gratis del af AdSense | Loader ca. 23 KB / 8,8 KB gzip (målt med dummy-ID, selve dialogen er ikke målt) | Ja, v2.3 | **Ja** | Google vedligeholder |

Noter:
- Orestbida om TCF: "a permissively licensed project is unlikely to implement TCF" og et "custom CMP built on it would not work with Google ad products". Kilde: [diskussion 523](https://github.com/orestbida/cookieconsent/discussions/523).
- Consent Mode HQ-sammenligning: ingen af Klaro, orestbida, Osano eller tarteaucitron er på Googles liste, og kun c15t har et TCF-tilvalg. Kilde: [consentmodehq.com](https://consentmodehq.com/open-source-self-hosted-cmp-options-compared/).
- Conzent OCI-licensen giver ikke rettigheder til Conzents navn, logo eller CMP-ID 446. Kilde: [GitHub](https://github.com/conzent-net/oci), [self-host](https://getconzent.com/oci/self-host/).

### Googles gratis CMP: hastighed og tilpasning
- **Hastighed:** Bootstrappen fra `fundingchoicesmessages.google.com` er ca. 8,8 KB gzip (målt med dummy-ID), kan ikke selvhostes (kræver CSP-tilladelse). Anekdotiske INP-klager (fx INP 70 ms til 300 ms, `.fc-button` ca. 296 ms) fra 2024 til 2025 i web-vitals-gruppen, uden officiel Google-løsning. Mål selv INP efter udrulning. Kilde: [web-vitals-feedback](https://groups.google.com/g/web-vitals-feedback/c/wiRgYt087qY).
- **Tilpasning:** dansk sprog, "Do not consent" som førstelagsknap (kan slås til pr. land), font, skriftstørrelse, farver (hex), knaptekster, kontrastkrav 5:1 mellem knapper. Ingen fri CSS. Kilde: [Create message](https://support.google.com/adsense/answer/10960768?hl=en), [Edit and format](https://support.google.com/adsense/answer/10958856).
- **Pris:** intet gebyr nævnt i dokumentationen.
- **Consent optimization** (slået til som standard) kan vælge en ikke-blokerende "limited message" i stedet for en blokerende dialog. Kilde: [About consent optimization](https://support.google.com/adsense/answer/16878447?hl=en).

## 4. Vurdering

### Hastighed
- Googles CMP: 0 KB i vores bundle, ca. 9 KB gzip bootstrap fra Google. Risiko: INP ved klik på knapper (anekdotisk).
- Eget banner: ca. 16 KB gzip (JS + CSS fra vanilla-cookieconsent, hvis hele CSS'en tages med; kan trimmes). Eksisterende banner `mb_cookie_consent_v2` er allerede på siden.
- Egen TCF-CMP: ca. 28 KB gzip plus GVL (ca. 113 KB gzip). Ikke minimal.

### Lovlighed (GDPR, ePrivacy og cookiebekendtgørelsen)
- Fælles vejledning fra Datatilsynet og Digitaliseringsstyrelsen, maj 2025: samtykke er hovedreglen for ikke-nødvendige cookies, afvisning skal være tilsvarende let som accept, fortsat brug af tjenesten er ikke samtykke, samtykke skal kunne dokumenteres, og udgiveren er ansvarlig for tredjepartsteknologi. Kilde: [Digst](https://digst.dk/tilsyn/sporingsteknologiomraadet/cookievejledningen/), [Datatilsynet](https://www.datatilsynet.dk/regler-og-vejledning/cookies-og-lignende-teknologier/gode-raad-ved-brug-af-cookies-og-lignende-teknologier).
- Googles CMP kan opfylde dette, hvis "Do not consent" er slået til på første lag for Danmark, og knaptekster ikke er nudging.
- **Åbne juridiske punkter jeg ikke kunne lukke:**
  1. Googles CMP kræver, at `adsbygoogle.js` hentes, før brugeren har valgt. Det er præcis det "GDPR-hul", som wiki-noten fra 17/11 fandt og lukkede med eget banner. Google siger, at annonceforespørgsler og nye cookies holdes tilbage, men jeg har ikke set det i netværkstrafik (kontoen er deaktiveret). Kontrollér i browserens netværksfane efter genaktivering.
  2. Limited ads bruger IVT-cookies uden samtykke. Google siger, det ikke kræver samtykke. Jeg fandt ingen dansk kilde, der behandler svindel/ugyldig trafik som teknisk nødvendigt. Konservativ indstilling: slå "Limited ads" fra (Brand Safety, Blocking controls, Ad serving) og slå "Optimize my consent message" fra, så ingen ikke-blokerende "limited message" bygget på legitim interesse vises. Det er mit forslag, ikke juridisk rådgivning.
- Eget banner med script først efter "Accepter" er det strengeste setup for IP-overførsel.

### AdSense-indtjening
Der findes ingen pålidelig tal for forskellen mellem personaliseret, NPA og limited på et lille dansk site.
- Googles egen undersøgelse fra 2019 viste 52 procent lavere indtægt (median 64 procent) for programmatisk trafik uden cookies, hos top 500-udgivere. Den er kritiseret for at måle CPM og ikke indtægt. Kilde: [Google PDF](https://services.google.com/fh/files/misc/disabling_third-party_cookies_publisher_revenue.pdf).
- En SEO-blog nævner 40-70 procent lavere indtjening uden certificeret CMP, uden metode. En anden udgiver så 50 procent mere RPM på kontekstuelle end personaliserede annoncer. Brug dem kun som retningsangivelse.
- Praktisk konsekvens: personaliserede annoncer kræver, at den besøgende klikker "Consent". Samtykkeraten i Danmark har jeg ikke en kilde på.
- Foreslået test: Google CMP i 4 uger, sammenlign RPM for DK-trafik med baseline.

| | Personaliseret | NPA | Limited |
|---|---|---|---|
| Google CMP (anbefalet) | Ja, ved samtykke | Ja, ved delvist samtykke | Kan slås fra |
| Eget banner uden TCF | Nej | Uklart uden TC-streng | Ja, den eneste sikre |
| Egen/kommerciel certificeret CMP | Ja | Ja | Kan slås fra |

## 5. Foreslået fremgangsmåde (til beslutning, intet er udført)

1. Genaktivér AdSense-kontoen (kræver muligvis telefonverifikation, jf. wiki).
2. Opret "European regulations message": dansk, "Do not consent" på første lag for DK, farver og font tilpasset sitet, kontrast ≥ 5:1.
3. Fjern eget AdSense-banner (`mb_cookie_consent_v2`-gating af annoncer) og lad Googles CMP styre. Behold eget banner kun, hvis andre scripts kræver samtykke.
4. Vælg konservative indstillinger (limited ads og consent optimization fra, se pkt. 4) eller acceptér Googles standard bevidst.
5. Kontrollér netværksfanen før og efter samtykke, mål INP og CLS på de fire annoncerede sider, og tilføj `fundingchoicesmessages.google.com` til evt. CSP.
6. Fald tilbage til alternativet (eget banner, limited ads, "Maximize message coverage" slået fra), hvis Googles dialog skader INP eller design.

## 6. Hvad jeg ikke har verificeret

- Faktisk størrelse på Googles samtykkedialog med et rigtigt publisher-ID (kun bootstrap målt).
- Om Google serverer NPA, når `requestNonPersonalizedAds=1` sættes uden TC-streng (kun afledt af Googles tekst).
- Googles certificeringstid og -afvisningsrate for private CMP'er.
- Dansk myndighedsholdning til IVT-only cookies og til script-hentning før samtykke.
- Om Googles liste over certificerede CMP'er er helt aktuel (opdateres ugentligt, en cache kan være ældre). ID 490 (Inth) og c15t var ikke på listen på hentetidspunktet.
- CookieYes' udsagn om, at TCF v2.4 er obligatorisk for AdSense pr. 23/10-2026, modsiger andre kilder og er ikke bekræftet af Google.

## Kilder

Google
- [Consent management requirements, publishers](https://support.google.com/adsense/answer/13554116?hl=en) og [Ad Manager-versionen med certificeret CMP-liste](https://support.google.com/admanager/answer/13554116?hl=en)
- [Requirements, CMPs](https://support.google.com/adsense/answer/13554020?hl=en) og [certificering, intake-formular](https://support.google.com/admanager/contact/cmp_certification_interest)
- [Limited ads](https://support.google.com/adsense/answer/14210870?hl=en)
- [Policy center: regulatory issues](https://support.google.com/adsense/answer/15689616?hl=en)
- [IAB TCF-integration](https://support.google.com/adsense/answer/9804260) og [TCF v2.3-fejlsøgning](https://support.google.com/adsense/answer/9999955)
- [Ads personalization settings](https://support.google.com/adsense/answer/7670312?hl=en)
- [Announcements](https://support.google.com/adsense/announcements/9189068?hl=en)
- [Maximize message coverage](https://support.google.com/adsense/answer/18189118) og [Consent optimization](https://support.google.com/adsense/answer/16878447?hl=en)
- [Create a European regulations message](https://support.google.com/adsense/answer/10960768?hl=en) og [Edit and format messages](https://support.google.com/adsense/answer/10958856)
- [EU User Consent Policy](https://www.google.com/about/company/user-consent-policy/)
- [Effect of disabling third-party cookies on publisher revenue (2019)](https://services.google.com/fh/files/misc/disabling_third-party_cookies_publisher_revenue.pdf)

IAB Europe
- [Join the TCF (gebyr, validering)](https://iabeurope.eu/join-the-tcf/) og [TCF for CMPs](https://iabeurope.eu/tcf-for-cmps/)
- [TCF Policies v5.0.b og v2.4 tidslinje, 16/7-2026](https://iabeurope.eu/wp-content/uploads/TCF_V-CMP_comms_TCFpoliciesV5.0.bAndSpecificationsV2.4ConfirmationOf-theTimeline_160726_IABEurope.pdf)
- [Global Vendor List](https://vendor-list.consensu.org/v3/vendor-list.json)

Open source og leverandører
- [orestbida/cookieconsent, diskussion 523](https://github.com/orestbida/cookieconsent/discussions/523)
- [c15t/c15t](https://github.com/c15t/c15t) og [Inth om TCF 2.4](https://inth.com/blog/iab-tcf-2-4)
- [conzent-net/oci](https://github.com/conzent-net/oci), [self-host](https://getconzent.com/oci/self-host/), [getconzent.com](https://getconzent.com/)
- [Consent Mode HQ: open source CMP'er sammenlignet](https://consentmodehq.com/open-source-self-hosted-cmp-options-compared/)
- [bundlephobia: @iabtechlabtcf/core](https://bundlephobia.com/api/size?package=@iabtechlabtcf/core@1.5.22), [cmpapi](https://bundlephobia.com/api/size?package=@iabtechlabtcf/cmpapi@1.5.22), [@c15t/iab](https://bundlephobia.com/api/size?package=@c15t/iab@3.3.0), [vanilla-cookieconsent](https://bundlephobia.com/api/size?package=vanilla-cookieconsent@3.3.0)
- [ppc.land om Maximize message coverage](https://ppc.land/google-gives-adsense-publishers-30-days-to-opt-out-of-fallback-banners/)
- [web-vitals-feedback: Google AdSense CMP og INP](https://groups.google.com/g/web-vitals-feedback/c/wiRgYt087qY)

Dansk ret
- [Digitaliseringsstyrelsen: Cookievejledningen](https://digst.dk/tilsyn/sporingsteknologiomraadet/cookievejledningen/), opdateret 16/5-2025, og [vejledning (PDF)](https://digst.dk/media/oy1btb02/brug-af-cookies-og-lignende-teknologier-vejledning.pdf)
- [Datatilsynet: Gode råd ved brug af cookies](https://www.datatilsynet.dk/regler-og-vejledning/cookies-og-lignende-teknologier/gode-raad-ved-brug-af-cookies-og-lignende-teknologier)

Intern kontekst
- Wiki: `entities/tools/google-adsense.md` (status nov. 2026), `entities/tools/cookieconsent.md`, `entities/projects/minberegner.md` (AdSense 17/11 og 18/11-2026).
