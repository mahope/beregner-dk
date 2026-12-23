# Tilgængelighed (WCAG 2.2 AA)

## Kør axe

`axe-core` og `playwright-core` er ikke afhængigheder i repoet. Læg dem i en mappe for sig, og peg på den
med `AXE_DIR`. Playwrights Chromium skal passe til versionen af `playwright-core`.

```sh
pnpm run build
mkdir -p <build> && cp -a .next/standalone/. <build>/ && cp -a .next/static <build>/.next/ && cp -a public <build>/

AXE_DIR=<mappe> node scripts/axe-scan.mjs <build>            # vigtigste sider og tilstande, ca. 40 s
AXE_DIR=<mappe> node scripts/axe-scan.mjs <build> /moms /su  # kun de sider, du arbejder på
AXE_DIR=<mappe> node scripts/axe-scan.mjs <build> --all      # hele sitemappet, ca. 2 min
```

Scriptet slutter med exitkode 1, når der er fund. Det kører ikke i CI, fordi runneren ikke har en browser.

Kør kun én scanning ad gangen: er maskinen presset, kan axe måle en side, før den er klar, og melde fund, der ikke findes.

Brug en tom `<build>`-mappe hver gang. Serveren gemmer genskabte sider i den, så en genbrugt mappe kan vise gammel HTML.

axe finder kun en del af problemerne. Gå også siden igennem med Tab: hvert stop skal have en synlig ring og
må ikke ligge bag headeren.

## Det sørger koden selv for

- **Dæmpet tekst og statusfarver:** `gray-400`, `gray-500` og `600`-trinnene af grøn, rød, gul, amber og orange
  er sat i `globals.css`, så de holder 4,5:1 på de lyse flader. I mørk tilstand er `gray-400`, `gray-500` og
  `blue-400` gjort lysere. Klasser uden `dark:`-modpart får en mørk farve sidst i filen; bruger du en ny lys
  baggrund eller statusfarve, så giv den en `dark:`-variant eller tilføj den dér.
- **Links i tekst:** kun `text-blue-600 hover:underline` bliver altid understreget. Et tekstlink med andre klasser
  skal selv have `underline`.
- **Tabeller, der ruller:** `ScrollRegions` gør en tabel eller `.overflow-x-auto`-boks til et tabstop, men kun når
  den er bredere end sin plads. Giver du selv boksen `tabIndex`, eller en `role`, rører komponenten den ikke.
- **320 px:** børn af `.grid` må skrumpe (`min-width: 0`). En række knapper skal have `flex-wrap`.
- **Klæbende header:** `scroll-padding-top` på `html` holder både ankre og tastaturfokus fri af headeren. Et
  `scroll-mt-*` lægges oven i de 4,5 rem.
- **Labels:** `src/components/calculator-labels.test.tsx` og `src/lib/label-scan-gate.test.ts` holder øje med dem.
