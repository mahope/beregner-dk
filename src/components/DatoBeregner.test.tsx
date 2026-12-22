/**
 * Tidszonen låses til Danmark, fordi to af testene tæller dage hen over et
 * skifte for sommertid. I UTC er 25.–26. oktober 2026 præcis 24 timer, så
 * fejlen aldrig kunne fejle på en maskine med UTC-tid.
 */
process.env.TZ = "Europe/Copenhagen";

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import DatoBeregner from "./DatoBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { encodeCalculationState } from "@/lib/calculation-state";
import { getDomainConfig } from "@/lib/domain-config";
import { beregnAlder } from "@/lib/alder";
import { parseIsoDato, tilIsoDato } from "@/lib/lokal-dato";
import { iDagPaSiden } from "@/lib/lokal-dato";
import { naesteJuleaften } from "@/lib/dage-mellem-datoer";

vi.mock("@/lib/analytics", () => ({
  trackCalculation: vi.fn(),
  initScrollDepthTracking: vi.fn(() => () => {}),
  trackShare: vi.fn(),
  trackResultCopied: vi.fn(),
  trackAffiliateClick: vi.fn(),
}));

function renderDato(startDato: string, slutDato: string, locale: "da" | "se") {
  const encoded = encodeCalculationState({
    type: "dato",
    inputs: { mode: "dage-mellem", startDato, slutDato },
    timestamp: 1700000000000,
  });
  window.history.replaceState({}, "", `/dato?s=${encoded}`);
  const config =
    locale === "se" ? getDomainConfig("beraknare.se") : getDomainConfig("localhost");

  return render(
    <LocaleProvider locale={locale} domainConfig={config}>
      <DatoBeregner />
    </LocaleProvider>
  );
}

/** Reads a breakdown row of the ResultCard: the <dt> label and its <dd> value. */
function tile(label: RegExp): number {
  const dt = screen.getAllByText(label).find((node) => node.tagName === "DT");
  return Number(dt?.nextElementSibling?.textContent?.trim() ?? "");
}

/** Reads the big number of the ResultCard whose heading matches . */
function antalDage(label: RegExp): number {
  const overskrift = screen.getByText(label);
  const vaerdi = overskrift.closest("section")?.querySelector("[data-result-value]");
  return Number(vaerdi?.firstChild?.textContent?.trim());
}

describe("DatoBeregner — dage mellem", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  test("Nulstil bliver stående, når en tom dato fjerner resultatet", async () => {
    renderDato("2026-09-28", "2026-09-29", "da");
    await waitFor(() => {
      expect(antalDage(/^Antal dage$/)).toBe(1);
    });
    fireEvent.change(document.getElementById("dato-fra-dato") as HTMLInputElement, { target: { value: "" } });
    await waitFor(() => {
      expect(screen.queryByText(/^Antal dage$/)).toBeNull();
    });
    fireEvent.click(screen.getByRole("button", { name: /Nulstil/ }));
    await waitFor(() => {
      expect(screen.getByText(/^Antal dage$/)).toBeInTheDocument();
    });
  });

  test("de tre dagstyper summerer til antal dage", async () => {
    // Mandag 28. september til tirsdag 29. september 2026: 1 dag, og de tre
    // felter må derfor ikke tælle to arbejdsdage.
    renderDato("2026-09-28", "2026-09-29", "da");

    await waitFor(() => {
      expect(antalDage(/^Antal dage$/)).toBe(1);
    });
    expect(tile(/^Arbejdsdage$/)).toBe(1);
    expect(tile(/^Weekenddage$/)).toBe(0);
    expect(tile(/^Helligdage$/)).toBe(0);
  });

  test("et interval på tværs af nytårsaften forklares i stedet for at skjules", async () => {
    // 20. december 2026 til 5. januar 2027: 16 dage, hvoraf nytårsaften hverken
    // er arbejdsdag eller (dansk) helligdag.
    renderDato("2026-12-20", "2027-01-05", "da");

    await waitFor(() => {
      expect(antalDage(/^Antal dage$/)).toBe(16);
    });
    const arbejdsdage = tile(/^Arbejdsdage$/);
    const weekenddage = tile(/^Weekenddage$/);
    const helligdage = tile(/^Helligdage$/);

    // 26. december er både lørdag og 2. juledag, men må kun tælles én gang.
    expect(arbejdsdage + weekenddage + helligdage).toBe(15);
    expect(
      screen.getByText(/Nytårsaften er ikke en officiel helligdag/)
    ).toBeTruthy();
  });

  test("svensk kalender tæller nytårsaften som helgdag", async () => {
    renderDato("2026-12-20", "2027-01-05", "se");

    await waitFor(() => {
      expect(antalDage(/^Antal dagar$/)).toBe(16);
    });
    const summeret =
      tile(/^Arbetsdagar$/) +
      tile(/^Lördagar\/söndagar$/) +
      tile(/^Helgdagar$/);
    expect(summeret).toBe(16);
    expect(screen.queryByText(/Nyårsafton är inte en officiell helgdag/)).toBeNull();
  });

  test("et skifte for sommertid tælles som én dag, ikke to", async () => {
    // 25. oktober 2026 er søndagen hvor Danmark går tilbage. Mellem de to
    // midnat går der 25 timer, og en Math.ceil på millisekunderne svarede 2
    // på to datoer der er præcis én dag hinanden.
    renderDato("2026-10-25", "2026-10-26", "da");

    await waitFor(() => {
      expect(antalDage(/^Antal dage$/)).toBe(1);
    });
  });

  test("samme dag giver nul i alle felter", async () => {
    renderDato("2026-12-31", "2026-12-31", "da");

    await waitFor(() => {
      expect(antalDage(/^Antal dage$/)).toBe(0);
    });
    expect(tile(/^Arbejdsdage$/)).toBe(0);
    expect(tile(/^Weekenddage$/)).toBe(0);
    expect(tile(/^Helligdage$/)).toBe(0);
  });
});

/** Renderer et vilkårligt delelink-state, så alderstilstanden kan læses. */
function renderAlder(foedselsdato: string, locale: "da" | "se" = "da") {
  const encoded = encodeCalculationState({
    type: "dato",
    inputs: { mode: "alder", foedselsdato },
    timestamp: 1700000000000,
  });
  window.history.replaceState({}, "", `/dato?s=${encoded}`);
  const config =
    locale === "se" ? getDomainConfig("beraknare.se") : getDomainConfig("localhost");

  render(
    <LocaleProvider locale={locale} domainConfig={config}>
      <DatoBeregner />
    </LocaleProvider>
  );
}

describe("DatoBeregner — alder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  test("svarer som `/alder`-modulet gør med samme fødselsdato", async () => {
    renderAlder("1990-03-15");

    const forventet = beregnAlder({
      foedselsdato: "1990-03-15",
      beregningsdato: tilIsoDato(new Date()),
    });
    await waitFor(() => {
      expect(document.querySelector("[data-result-value]")?.textContent).toBe(`${forventet?.aar} år`);
    });
    expect(
      screen.getByText(`${forventet?.maaneder} måneder og ${forventet?.dage} dage`)
    ).toBeTruthy();
    // Totalerne formateres med locale, så daltes tusindtalsseparator.
    expect(
      screen.getByText((forventet?.totalDage ?? 0).toLocaleString("da-DK"))
    ).toBeTruthy();
  });

  test("en fødselsdato i fremtiden viser intet resultat frem for negativ alder", async () => {
    renderAlder("2030-01-01");

    await waitFor(() => {
      expect(screen.getByText(/^Fødselsdato$/)).toBeTruthy();
    });
    expect(screen.queryByText(/NaN/)).toBeNull();
    expect(screen.queryByText(/^Din alder$/)).toBeNull();
  });
});

/** Renderer et delelink-state for en af de to datotilstande med udgangsdato. */
function renderUdgangsdato(
  inputs: { mode: "tilfoej-dage" | "arbejdsdage"; baseDato: string; antalDage: number },
  locale: "da" | "se" = "da"
) {
  const encoded = encodeCalculationState({
    type: "dato",
    inputs,
    timestamp: 1700000000000,
  });
  window.history.replaceState({}, "", `/dato?s=${encoded}`);
  const config =
    locale === "se" ? getDomainConfig("beraknare.se") : getDomainConfig("localhost");

  render(
    <LocaleProvider locale={locale} domainConfig={config}>
      <DatoBeregner />
    </LocaleProvider>
  );
}

/**
 * Klikker Kopiér og giver tilbage præcis det der landede i klipbordet.
 * Det er den streng brugeren sender videre, så det er den der skal testes —
 * knappen viser den ikke.
 */
async function kopiTekst(): Promise<string> {
  const skrevet: string[] = [];
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: (tekst: string) => {
        skrevet.push(tekst);
        return Promise.resolve();
      },
    },
  });
  fireEvent.click(screen.getByRole("button", { name: /Kopiér resultat|Kopiera resultat/ }));
  await waitFor(() => {
    expect(skrevet).toHaveLength(1);
  });
  return skrevet[0];
}

describe("DatoBeregner — teksten brugeren kopierer og deler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  test("et dag-tal nævner de to datoer det gælder", async () => {
    // Mandag 28. september til tirsdag 29. september 2026. Uden datoerne i
    // teksten sagde den "1 dage mellem datoer", som ingen kan bruge.
    renderDato("2026-09-28", "2026-09-29", "da");

    await waitFor(() => {
      expect(antalDage(/^Antal dage$/)).toBe(1);
    });
    // Ét tal, ét ord: dansk har to former, og "1 dage" er en fejl i den
    // sætning brugeren kopierer.
    expect(await kopiTekst()).toBe("1 dag mellem 28. september 2026 og 29. september 2026");
  });

  test("et flertal får dage, og det samme på svensk", async () => {
    renderDato("2026-09-28", "2026-12-29", "se");

    await waitFor(() => {
      expect(antalDage(/^Antal dagar$/)).toBe(92);
    });
    expect(await kopiTekst()).toBe("92 dagar mellan 28 september 2026 och 29 december 2026");
  });

  test("arbejdsdage-tilstanden siger hvilken dato den løber fra, ikke 'fra nu'", async () => {
    // Udgangsdatoen er et felt brugeren selv kan ændre, så en etiket der
    // hævder "fra nu" er en faktuel påstand om en dato brugeren netop har
    // valgt fra.
    renderUdgangsdato({
      mode: "arbejdsdage",
      baseDato: "2026-01-05",
      antalDage: 30,
    });

    await waitFor(() => {
      expect(screen.getByText(/30 arbejdsdage fra 5\. januar 2026/)).toBeTruthy();
    });
    expect(screen.queryByText(/fra nu/)).toBeNull();
    expect(await kopiTekst()).toBe("30 arbejdsdage fra 5. januar 2026");
  });

  test("et negativt antal trækker fra i stedet for at blive lagt til", async () => {
    renderUdgangsdato({
      mode: "tilfoej-dage",
      baseDato: "2026-09-27",
      antalDage: -30,
    });

    await waitFor(() => {
      expect(screen.getByText(/^Resultat$/)).toBeTruthy();
    });
    // Før skrev den "-30 dage tilføjet": et minus tal der lagtages.
    expect(await kopiTekst()).toBe("30 dage før 27. september 2026");
    expect(screen.queryByText(/-\d+ dage tilføjet/)).toBeNull();
  });

  test("et stort antal får tusindtalsseparator", async () => {
    renderUdgangsdato({
      mode: "tilfoej-dage",
      baseDato: "2026-09-27",
      antalDage: 1000,
    });

    await waitFor(() => {
      expect(screen.getByText(/^Resultat$/)).toBeTruthy();
    });
    expect(await kopiTekst()).toBe("1.000 dage fra 27. september 2026");
  });
});

/**
 * Renderer «dage til dato»-tilstanden med en måldato `forskydning` dage fra
 * **sidens** i dag. Datoen bygges af `iDagPaSiden` og ikke af maskinens eget ur,
 * fordi CI kører i UTC: mellem dansk og svensk aften er der to timer hvor de to
 * siger forskellige datoer, og en test der læser maskinens ur ville være rød de
 * to timer i døgnet og grøn de øvrige 22.
 */
function renderDageTil(forskydning: number, locale: "da" | "se" = "da") {
  const iDag = iDagPaSiden(new Date(), locale);
  const mal = parseIsoDato(iDag) as Date;
  mal.setDate(mal.getDate() + forskydning);
  const malDato = tilIsoDato(mal);
  const encoded = encodeCalculationState({
    type: "dato",
    inputs: { mode: "dage-til", malDato },
    timestamp: 1700000000000,
  });
  window.history.replaceState({}, "", `/dato?s=${encoded}`);
  const config =
    locale === "se" ? getDomainConfig("beraknare.se") : getDomainConfig("localhost");

  render(
    <LocaleProvider locale={locale} domainConfig={config}>
      <DatoBeregner />
    </LocaleProvider>
  );
  return malDato;
}

describe("DatoBeregner — dage til dato", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // `/dato` har 136.986 visninger og 0,6 % CTR, og de to største søgninger er
  // begge nedtællinger («hvor mange dage er der til 1 december», 1.282 v, pos. 5,
  // og «…til den 24 december», 1.036 v). Feltet står derfor forudvalgt til den
  // næste juleaften, så den læser der bare åbner tilstanden får et svar.
  test("feltet står forudvalgt til den næste juleaften", async () => {
    const forventet = naesteJuleaften("da", new Date());
    render(
      <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
        <DatoBeregner />
      </LocaleProvider>
    );
    fireEvent.click(screen.getByRole("button", { name: /Dage til dato/ }));

    await waitFor(() => {
      expect((screen.getByLabelText("Hvilken dato") as HTMLInputElement).value).toBe(
        forventet
      );
    });
  });

  test("antallet, datoen og ugedagen hører sammen", async () => {
    const malDato = renderDageTil(10);

    await waitFor(() => {
      expect(antalDage(/^Dage til datoen$/)).toBe(10);
    });
    expect(tile(/^Hele uger$/)).toBe(1);
    expect(tile(/^Restdage$/)).toBe(3);
    const ugedag = (parseIsoDato(malDato) as Date).toLocaleDateString("da-DK", {
      weekday: "long",
    });
    const datoTekst = (parseIsoDato(malDato) as Date).toLocaleDateString("da-DK", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const linje = screen.getByText(new RegExp(datoTekst.replace(".", "\\.")));
expect(linje.textContent).toBe(`${datoTekst} · ${ugedag}`);
    // Kun ugedagen må staves med stort forbogstav. `capitalize` på hele
    // linjen giver «24. December 2026», fordi klassen gør hvert ord stort.
    expect(linje.querySelector("span.capitalize")?.textContent).toBe(ugedag);
  });

  // «Hvor mange dage siden …» er et lige så almindeligt spørgsmål, så en dato i
  // fortiden skal have sin egen etiket frem for at stå som et negativt tal under
  // «Dage til datoen».
  test("en dato i fortiden får «Dage siden» og det positive antal", async () => {
    renderDageTil(-5);

    await waitFor(() => {
      expect(antalDage(/^Dage siden$/)).toBe(5);
    });
    expect(screen.queryByText(/^-5$/)).toBeNull();
    expect(screen.queryByText(/NaN/)).toBeNull();
  });

  test("svensk får sin egen etiket", async () => {
    renderDageTil(10, "se");

    await waitFor(() => {
      expect(antalDage(/^Dagar till datumet$/)).toBe(10);
    });
    expect(screen.getByRole("button", { name: /Dagar till datum/ })).toBeTruthy();
  });

  // Det er denne tekst brugeren sender videre, så den skal kunnne bruges
  // alene: dag-tal, dato og ugedag.
  test("teksten der kopieres nævner både antallet og datoen", async () => {
    const malDato = renderDageTil(10);

    await waitFor(() => {
      expect(antalDage(/^Dage til datoen$/)).toBe(10);
    });
    const tekst = await kopiTekst();
    expect(tekst).toBe(
      `Der er 10 dage til ${(parseIsoDato(malDato) as Date).toLocaleDateString("da-DK", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })}, som er en ${(parseIsoDato(malDato) as Date).toLocaleDateString("da-DK", {
        weekday: "long",
      })}.`
    );
  });
});
