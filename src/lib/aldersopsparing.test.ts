import { describe, expect, it } from "vitest";
import {
  ALDERSOPSPARING_2026,
  ALDERSOPSPARING_FRADRAG,
  ALDERSOPSPARING_KILDER,
  beloebsGraenseFor,
  beregnAldersopsparing,
  PENSIONSUDBETALINGSALDER,
  aarTilFolkepension,
  sammenlignFriOpsparing,
} from "./aldersopsparing";
import { beregnPensionsalder } from "./pensionsalder";

const GRUNDBELOEB = ALDERSOPSPARING_2026.grundbeloeb;
const HOEJT_BELOEB = ALDERSOPSPARING_2026.hoejtBeloeb;

describe("beloebsGraenseFor", () => {
  it("giver grundbeløbet, når der er mere end 7 år til folkepensionen", () => {
    expect(beloebsGraenseFor(8)).toEqual({ beloeb: GRUNDBELOEB, hoejt: false });
    expect(beloebsGraenseFor(30)).toEqual({ beloeb: GRUNDBELOEB, hoejt: false });
  });

  it("slår over til det høje beløb i det syvende år før folkepensionen", () => {
    expect(beloebsGraenseFor(7)).toEqual({ beloeb: HOEJT_BELOEB, hoejt: true });
    expect(beloebsGraenseFor(1)).toEqual({ beloeb: HOEJT_BELOEB, hoejt: true });
    expect(beloebsGraenseFor(0)).toEqual({ beloeb: HOEJT_BELOEB, hoejt: true });
  });

  it("bruger 2026-satserne læst af skat.dk", () => {
    expect(GRUNDBELOEB).toBe(9900);
    expect(HOEJT_BELOEB).toBe(64200);
  });
});

describe("beregnAldersopsparing", () => {
  it("holder indbetalingen afgiftsfri, når den er inden for grundbeløbet", () => {
    const resultat = beregnAldersopsparing({
      aarTilFolkepension: 20,
      aarligIndbetaling: GRUNDBELOEB,
      antalAar: 1,
      afkastPct: 0,
    });

    expect(resultat.beloebsGraense).toBe(GRUNDBELOEB);
    expect(resultat.hoejtBeloeb).toBe(false);
    expect(resultat.overGraense).toBe(0);
    expect(resultat.afgift).toBe(0);
    expect(resultat.samletIndbetaling).toBe(GRUNDBELOEB);
    expect(resultat.saldo).toBe(GRUNDBELOEB);
  });

  it("opkræver 20 % af beløbet over grundbeløbet, når der er over 7 år tilbage", () => {
    const resultat = beregnAldersopsparing({
      aarTilFolkepension: 20,
      aarligIndbetaling: 10900,
      antalAar: 1,
      afkastPct: 0,
    });

    expect(resultat.overGraense).toBe(1000);
    expect(resultat.afgift).toBe(200);
    expect(resultat.samletIndbetaling).toBe(10900);
    expect(resultat.saldo).toBe(10900);
  });

  it("opkræver 20 % af beløbet over det høje beløb", () => {
    const resultat = beregnAldersopsparing({
      aarTilFolkepension: 3,
      aarligIndbetaling: HOEJT_BELOEB + 10000,
      antalAar: 1,
      afkastPct: 0,
    });

    expect(resultat.hoejtBeloeb).toBe(true);
    expect(resultat.overGraense).toBe(10000);
    expect(resultat.afgift).toBe(2000);
    expect(resultat.samletIndbetaling).toBe(74200);
    expect(resultat.udbetalingSkattefri).toBe(74200);
  });

  it("beregner afkast af hele indskuddet og afgift efter hvert års grænse", () => {
    const input = { aar: 2026, aarTilFolkepension: 8, aarligIndbetaling: 20000, antalAar: 2, afkastPct: 10 };
    const resultat = beregnAldersopsparing(input);
    expect(resultat.samletAfkastFoerSkat).toBeCloseTo(2000 + 4169.4);
    expect(resultat.samletAfgift).toBe(2020);
    // Fortsat grundbeløb i 2027 og 2028, med seneste kendte sats i 2028.
    expect(beregnAldersopsparing({ ...input, aarTilFolkepension: 10, antalAar: 3 }).samletAfgift)
      .toBe(2020 + 1960 + 1960);
  });

  it("tæller afkastet præcist og først det år det er optjent", () => {
    const resultat = beregnAldersopsparing({
      aarTilFolkepension: 20,
      aarligIndbetaling: 1000,
      antalAar: 2,
      afkastPct: 10,
    });

    // År 1: 1.000 → afkast 100,00 → PAL 15,30 → 1.084,70.
    // År 2: 1.084,70 + 1.000 = 2.084,70 → afkast 208,47 → PAL 31,90 → 2.261,27.
    // PAL-skatten tages af årets afkast, så næste år renter på nettobeløbet.
    expect(resultat.samletAfkastFoerSkat).toBeCloseTo(100 + 208.47, 2);
    expect(resultat.samletPalSkat).toBeCloseTo(15.3 + 31.89591, 4);
    expect(resultat.saldo).toBeCloseTo(2261.27409, 4);
  });

  it("viser at udbetalingen er skattefri og lig med saldoen", () => {
    const resultat = beregnAldersopsparing({
      aarTilFolkepension: 10,
      aarligIndbetaling: GRUNDBELOEB,
      antalAar: 10,
      afkastPct: 5,
    });

    expect(resultat.udbetalingSkattefri).toBe(resultat.saldo);
    expect(resultat.saldo).toBeGreaterThan(resultat.samletIndbetaling);
  });

  it("lover intet fradrag ved indbetaling", () => {
    expect(ALDERSOPSPARING_FRADRAG).toBe(0);
  });

  it("angiver antal år til det høje beløb slår til", () => {
    expect(beregnAldersopsparing({
      aarTilFolkepension: 12,
      aarligIndbetaling: 9900,
      antalAar: 1,
      afkastPct: 0,
    }).aarTilHoejtBeloeb).toBe(5);

    expect(beregnAldersopsparing({
      aarTilFolkepension: 4,
      aarligIndbetaling: 9900,
      antalAar: 1,
      afkastPct: 0,
    }).aarTilHoejtBeloeb).toBe(0);
  });

  it("tåler negative og ugyldige indgange uden at gå i stykker", () => {
    const resultat = beregnAldersopsparing({
      aarTilFolkepension: -4,
      aarligIndbetaling: -5000,
      antalAar: -3,
      afkastPct: -10,
    });

    expect(resultat.beloebsGraense).toBe(HOEJT_BELOEB);
    expect(resultat.samletIndbetaling).toBe(0);
    expect(resultat.saldo).toBe(0);
  });
});

describe("sammenlignFriOpsparing", () => {
  it("gør forskellen større jo højere marginalskat der er på afkastet", () => {
    const input = {
      aarTilFolkepension: 20,
      aarligIndbetaling: GRUNDBELOEB,
      antalAar: 30,
      afkastPct: 6,
    };
    const resultat = beregnAldersopsparing(input);

    const lav = sammenlignFriOpsparing(resultat.saldo, input.aarligIndbetaling, input.afkastPct, input.antalAar, 30, resultat.samletAfgift);
    const hoej = sammenlignFriOpsparing(resultat.saldo, input.aarligIndbetaling, input.afkastPct, input.antalAar, 60, resultat.samletAfgift);

    expect(lav.forskel).toBeGreaterThan(0);
    expect(hoej.forskel).toBeGreaterThan(lav.forskel);
    expect(hoej.saldoFri).toBeLessThan(lav.saldoFri);
  });

  it.each([
    { aarligIndbetaling: 20000, antalAar: 5, afgift: 9800, udenAfgift: 5382, forskel: -4418 },
    { aarligIndbetaling: 50000, antalAar: 10, afgift: 79600, udenAfgift: 56968, forskel: -22632 },
  ])("trækker afgiften fra, så fortegnet skifter ved $aarligIndbetaling kr. om året", (sag) => {
    const { aarligIndbetaling, antalAar } = sag;
    const resultat = beregnAldersopsparing({ aar: 2027, aarTilFolkepension: 30, aarligIndbetaling, antalAar, afkastPct: 6 });
    const fri = sammenlignFriOpsparing(resultat.saldo, aarligIndbetaling, 6, antalAar, 42, resultat.samletAfgift);

    expect(resultat.samletAfgift).toBeCloseTo(sag.afgift, 6);
    expect(Math.round(resultat.saldo - fri.saldoFri)).toBe(sag.udenAfgift);
    expect(Math.round(fri.forskel)).toBe(sag.forskel);
  });

  it("tåler nul procent skat", () => {
    const input = {
      aarTilFolkepension: 20,
      aarligIndbetaling: 1000,
      antalAar: 5,
      afkastPct: 6,
    };
    const resultat = beregnAldersopsparing(input);
    const fri = sammenlignFriOpsparing(resultat.saldo, input.aarligIndbetaling, input.afkastPct, input.antalAar, 0, resultat.samletAfgift);

    expect(fri.saldoFri).toBeGreaterThan(resultat.saldo);
  });
});

describe("referencetabeller", () => {
  it("lister pensionsudbetalingsalderen fra 60 til 67 år uden huller", () => {
    const dato = (aar: number, maaned: number, dag: number) =>
      new Date(Date.UTC(aar, maaned - 1, dag)).toLocaleDateString("da-DK", { dateStyle: "long", timeZone: "UTC" });
    const skift = [[1959, 1], [1959, 7], [1960, 1], [1960, 7], [1963, 1], [1967, 1], [1971, 1]];
    expect(PENSIONSUDBETALINGSALDER).toHaveLength(skift.length + 1);
    expect(PENSIONSUDBETALINGSALDER[0]).toEqual({ fra: "Før 1. januar 1959", til: null, alderTekst: "60 år" });
    skift.forEach(([aar, maaned], i) => {
      if (i > 0) expect(PENSIONSUDBETALINGSALDER[i].til).toBe(dato(aar, maaned, 0));
      expect(PENSIONSUDBETALINGSALDER[i + 1].fra).toBe(dato(aar, maaned, 1));
    });
    expect(PENSIONSUDBETALINGSALDER[6].alderTekst).toBe("66 år");
    expect(PENSIONSUDBETALINGSALDER[7]).toMatchObject({ til: null, alderTekst: "67 år (kan ændres)" });
  });

  it("henviser til skattemyndighedernes egne sider for hver sats", () => {
    for (const [noegle, kilde] of Object.entries(ALDERSOPSPARING_KILDER)) {
      expect(kilde.url, `${noegle} mangler kilde`).toMatch(/^https:\/\/(www\.)?(skat|info\.skat|svmn)\.dk/);
    }
  });

  it("bruger 15,3 % PAL-skat og skattekode 33", () => {
    expect(ALDERSOPSPARING_2026.palSats).toBeCloseTo(0.153, 6);
    expect(ALDERSOPSPARING_2026.skattekode).toBe("33");
  });
});

describe("grænsen følger folkepensionsalderen i modulet", () => {
  it("flytter loftet fra 9.900 til 64.200 kr. syv år før folkepensionen", () => {
    const iDag = new Date(2026, 9, 11);

    // Født 1963: folkepensionsalderen nås i 2031 => fem indkomstår tilbage.
    const nær = beregnPensionsalder(new Date(1963, 0, 15), iDag);
    // Født 1996: folkepensionsalderen nås i 2066 => fyrre indkomstår tilbage.
    const langt = beregnPensionsalder(new Date(1996, 0, 15), iDag);

    expect(aarTilFolkepension(nær.alderFyldesDato, iDag)).toBe(5);
    expect(aarTilFolkepension(langt.alderFyldesDato, iDag)).toBe(40);

    expect(beloebsGraenseFor(aarTilFolkepension(nær.alderFyldesDato, iDag)).beloeb).toBe(HOEJT_BELOEB);
    expect(beloebsGraenseFor(aarTilFolkepension(langt.alderFyldesDato, iDag)).beloeb).toBe(GRUNDBELOEB);
  });

  it("lader skat.dks eget eksempel gå op: 2033 er 7 år efter 2026", () => {
    const iDag = new Date(2026, 0, 1);
    // Når folkepensionsalderen nås i 2033, kan det høje beløb indbetales i 2026.
    expect(aarTilFolkepension(new Date(2033, 5, 1), iDag)).toBe(7);
    expect(beloebsGraenseFor(aarTilFolkepension(new Date(2033, 5, 1), iDag)).beloeb).toBe(HOEJT_BELOEB);
    expect(beloebsGraenseFor(aarTilFolkepension(new Date(2034, 5, 1), iDag)).beloeb).toBe(GRUNDBELOEB);
  });
});

describe("mutation-kontrol", () => {
  it("låser 15,3 % PAL-skat, for den er det der gør ordningen værd at beregne", () => {
    const med = beregnAldersopsparing({
      aarTilFolkepension: 20,
      aarligIndbetaling: 9900,
      antalAar: 30,
      afkastPct: 6,
    });
    expect(med.saldo).toBeGreaterThan(med.samletIndbetaling);
    expect(med.samletPalSkat).toBeGreaterThan(0);
    expect(med.saldo).toBeLessThan(med.samletIndbetaling + med.samletAfkastFoerSkat);
  });
});

describe("aldersopsparing efter satsår", () => {
  it("bruger grænserne for det valgte år", () => {
    expect(beloebsGraenseFor(20, 2026)).toEqual({ beloeb: 9900, hoejt: false });
    expect(beloebsGraenseFor(20, 2027)).toEqual({ beloeb: 10200, hoejt: false });
    expect(beloebsGraenseFor(5, 2026)).toEqual({ beloeb: 64200, hoejt: true });
    expect(beloebsGraenseFor(5, 2027)).toEqual({ beloeb: 66000, hoejt: true });
  });

  it("beregner afgiften af 12.000 kr. forskelligt i 2026 og 2027", () => {
    const base = { aarTilFolkepension: 20, aarligIndbetaling: 12000, antalAar: 1, afkastPct: 0 };
    const r2026 = beregnAldersopsparing({ ...base, aar: 2026 });
    const r2027 = beregnAldersopsparing({ ...base, aar: 2027 });
    expect(r2026.overGraense).toBe(2100);
    expect(r2026.afgift).toBeCloseTo(420, 6);
    expect(r2027.overGraense).toBe(1800);
    expect(r2027.afgift).toBeCloseTo(360, 6);
  });
});
