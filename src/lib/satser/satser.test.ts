import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { beregnBoligsikring } from "../boligsikring";
import { beregnBoernebidrag } from "../boernebidrag";
import { boerneSatserFor, aarligBelob, beregnAftrapning } from "../borneungeydelse";
import { barnetilskudSats, enligtilskudPrKvartal } from "../barnetilskud";
import { beregnFolkepension } from "../folkepension";
import { beregnGaveafgift } from "../gaveafgift";
import { kommunerFor } from "../kommuner";
import { beregnSkat } from "../skattefordeling";
import { beregnSu, DEFAULT_SU_INPUT } from "../su";
import { dagpengeSatserFor } from "../dagpenge-satser";
import { beloebsGraenseFor } from "../aldersopsparing";
import {
  danskDato,
  erForeloebig,
  ferieaarFor,
  foersteMandagIJanuar,
  foreloebigFelt,
  naermesteSatsAar,
  foreloebigMarkering,
  satsAarFor,
  satsDato,
  satsStartDato,
  satsStarterSenere,
  satserFor,
  SATS_AAR,
  vaerdiVedSti,
  valgbareAar,
  visningsAarFor,
  type DanskeSatser,
} from "./index";
import { SATSER_2026_DATA } from "./2026";
import { SATSER_2027_DATA } from "./2027";

const dk = (iso: string) => new Date(`${iso}T12:00:00+01:00`);

/** Every leaf path of an object, e.g. `skat.personfradrag`. */
function blade(node: unknown, sti = ""): string[] {
  if (node === null || typeof node !== "object" || Array.isArray(node)) return [sti];
  return Object.entries(node as Record<string, unknown>).flatMap(([k, v]) =>
    blade(v, sti ? `${sti}.${k}` : k)
  );
}

describe("sats-filernes form", () => {
  test("2027.ts har præcis de samme felter som 2026.ts", () => {
    // Lister (rentExcludes, indkomstniveauer) er blade; ændringslisten for
    // kommuner er pr. år og må derfor have forskellige nøgler.
    const uden = (stier: string[]) => stier.filter((s) => !s.startsWith("kommuneAendringer.aendringer"));
    expect(uden(blade(SATSER_2027_DATA)).sort()).toEqual(uden(blade(SATSER_2026_DATA)).sort());
  });

  test("typen DanskeSatser afviser en årsfil, der mangler et felt", () => {
    const { energi: _energi, ...udenEnergi } = SATSER_2027_DATA;
    // @ts-expect-error energi mangler, så typen skal fejle her.
    const mangler: DanskeSatser = udenEnergi;
    expect(mangler.aar).toBe(2027);
  });

  test("hvert år kender sit eget årstal", () => {
    for (const aar of SATS_AAR) expect(satserFor(aar).aar).toBe(aar);
  });

  test("hvert kilde-felt i 2027 er en https-URL, og verifiedAt er en dato", () => {
    const stier = blade(SATSER_2027_DATA);
    const kilder = stier.filter((s) => /(^|\.)(source|officialRates|befordring|beloebsgraenser)$/.test(s));
    expect(kilder.length).toBeGreaterThan(10);
    for (const s of kilder) expect(String(vaerdiVedSti(SATSER_2027_DATA, s)), s).toMatch(/^https:\/\//);
    for (const s of stier.filter((x) => /verifiedAt$/i.test(x))) {
      expect(String(vaerdiVedSti(SATSER_2027_DATA, s)), s).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe("foreløbige satser", () => {
  test("hver markering peger på et felt, der findes", () => {
    for (const aar of SATS_AAR) {
      for (const f of satserFor(aar).foreloebige) {
        expect(vaerdiVedSti(satserFor(aar), f.sti), `${aar} ${f.sti}`).toBeDefined();
      }
    }
  });

  test("en ikke offentliggjort 2027-sats står med 2026-værdien", () => {
    const ikke = SATSER_2027_DATA.foreloebige.filter((f) => f.art === "ikke-offentliggjort");
    expect(ikke.map((f) => f.sti)).toEqual(
      expect.arrayContaining([
        "su.loan.afterGraduationRate",
      ])
    );
    for (const f of ikke) {
      expect(vaerdiVedSti(SATSER_2027_DATA, f.sti), f.sti).toEqual(vaerdiVedSti(SATSER_2026_DATA, f.sti));
    }
  });

  test("lovforslagenes fire satser er gældende lov og markeret som afventende", () => {
    const afventer = SATSER_2027_DATA.foreloebige.filter((f) => f.art === "afventer-lov").map((f) => f.sti);
    expect(afventer.sort()).toEqual(["skat.aktieProgressionsgraense", "skat.askLoft", "skat.bundskat", "skat.mellemskatGraense"]);
    // Bundskatten er 12,01 %, ikke lovforslag L 118's 11,99 %.
    expect(SATSER_2027_DATA.skat.bundskat).toBe(0.1201);
    // Gældende lov (PSL § 20-listen), ikke aftalens 673.900 / 95.000 / 257.300.
    expect(SATSER_2027_DATA.skat.mellemskatGraense).toBe(659900);
    expect(SATSER_2027_DATA.skat.aktieProgressionsgraense).toBe(89600);
    expect(SATSER_2027_DATA.skat.askLoft).toBe(179300);
  });

  test("barsels- og sygedagpenge for 2027 er endelige (VEJ 10379 af 11/12-2026 og borger.dk)", () => {
    expect(SATSER_2027_DATA.barsel.maxWeeklyRate).toBe(5195);
    expect(SATSER_2027_DATA.barsel.maxHourlyRate).toBe(140.41);
    expect(SATSER_2027_DATA.sygedagpenge.maxUgeSats).toBe(5195);
    expect(SATSER_2027_DATA.sygedagpenge.maxTimeSats).toBe(140.41);
    // The official annual profit is the weekly maximum × 52, and 5.195 / 37 rounds to 140,41.
    expect(SATSER_2027_DATA.barsel.selfEmployedProfitForMaxRate).toBe(5195 * 52);
    expect(Math.round((5195 / 37) * 100) / 100).toBe(140.41);
    for (const sti of ["barsel", "sygedagpenge", "boernebidrag"]) expect(erForeloebig(2027, sti), sti).toBe(false);
  });

  test("2026 har ingen foreløbige satser", () => {
    expect(SATSER_2026_DATA.foreloebige).toEqual([]);
    expect(erForeloebig(2026, "barsel.maxWeeklyRate")).toBe(false);
  });

  test("en gruppe matcher foreløbige felter inde i den", () => {
    expect(foreloebigFelt(2027, "su.loan")?.sti).toBe("su.loan.afterGraduationRate");
    expect(erForeloebig(2027, "su.loan")).toBe(true);
    expect(erForeloebig(2027, "skat.personfradrag")).toBe(false);
  });
  /**
   * A provisional value may not reach a page without the notice. Each file
   * that reads a provisional field must itself render `ForeloebigSats` with
   * that field (or its group) in `felter`, either as an inline array or as a
   * constant array declared in the same file. A notice elsewhere in `src`
   * does not count.
   */
  describe("hver fil, der viser en foreløbig sats, markerer den selv", () => {
    const rod = resolve(__dirname, "..", "..");
    const filer: string[] = [];
    const gaa = (dir: string) => {
      for (const navn of readdirSync(dir)) {
        const sti = join(dir, navn);
        if (statSync(sti).isDirectory()) gaa(sti);
        else if (sti.endsWith(".tsx") && !sti.includes(".test.")) filer.push(sti);
      }
    };
    gaa(join(rod, "app"));
    gaa(join(rod, "components"));

    /** Token that shows a file reads the field. Defaults to the last path segment. */
    const SPOR: Record<string, string> = {
      "boligstoette.maximumMonthly.nonPensioner.noChildren": "maximumMonthly",
      "pensionstillaeg.helbredstillaeg.formuegraense": "helbredstillaeg",
    };
    const spor = (sti: string) => SPOR[sti] ?? sti.split(".").at(-1)!;
    const laeser = (kilde: string, sti: string) => new RegExp(`\\.${spor(sti)}\\b`).test(kilde);

    /** Paths listed in this file's `<ForeloebigSats felter={...}>`. */
    const markerede = (kilde: string): string[] =>
      [...kilde.matchAll(/<ForeloebigSats[^>]*felter=\{([^}]*)\}/g)].flatMap(([, udtryk]) => {
        const navn = udtryk.trim();
        const liste = /^[A-Z_][A-Z0-9_]*$/.test(navn)
          ? (kilde.match(new RegExp(`const ${navn}\\b[^=]*=\\s*\\[([^\\]]*)\\]`))?.[1] ?? "")
          : navn;
        return [...liste.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      });
    const daekker = (felter: string[], sti: string) =>
      felter.some((f) => f === sti || sti.startsWith(`${f}.`) || f.startsWith(`${sti}.`));

    const foreloebige = SATSER_2027_DATA.foreloebige.map((f) => f.sti);
    const udenKommentarer = (kilde: string) => kilde.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
    // Only files that can show another year than 2026 are in scope: they read
    // `satserFor(...)` or follow `AKTIVT_AAR`. A file on the `*_2026` aliases
    // alone (2026 blog posts, the barsel planner) shows final 2026 values.
    const flerAarig = (kilde: string) => /satserFor\(|AKTIVT_AAR/.test(kilde);
    const brugere = filer
      .map((fil) => ({ fil: fil.slice(rod.length + 1), kilde: udenKommentarer(readFileSync(fil, "utf8")) }))
      .filter(({ kilde }) => flerAarig(kilde) && foreloebige.some((sti) => laeser(kilde, sti)));

    test("vagten finder filerne med foreløbige satser", () => {
      const navne = brugere.map((b) => b.fil);
      expect(navne).toEqual(
        expect.arrayContaining([
          "components/SUBeregner.tsx",
          "components/LoenBeregner.tsx",
          "components/TopskatBeregner.tsx",
        ])
      );
    });

    test("markering læses fra konstanter i samme fil", () => {
      const kilde = 'const VIST = ["skat.askLoft"] as const;\n<ForeloebigSats aar={aar} felter={VIST} />';
      expect(markerede(kilde)).toEqual(["skat.askLoft"]);
      expect(markerede('<ForeloebigSats aar={aar} felter={["skat.personfradrag"]} />')).toEqual(["skat.personfradrag"]);
    });

    test.each(foreloebige)("%s", (sti) => {
      const mangler = brugere
        .filter(({ kilde }) => laeser(kilde, sti) && !daekker(markerede(kilde), sti))
        .map((b) => b.fil);
      expect(mangler).toEqual([]);
    });
  });
});

describe("regulerede beløb ændrer sig fra 2026 til 2027", () => {
  // Beløb, der reguleres hvert år. Står et af dem uændret i en ny årsfil, er
  // det glemt, medmindre det er markeret som foreløbigt.
  const REGULERES = [
    "skat.personfradrag", "skat.mellemskatGraense", "skat.topskatGraense", "skat.topTopskatGraense",
    "skat.beskaeftigelsesfradragMax", "skat.jobfradragBundgraense", "skat.aktieProgressionsgraense",
    "skat.askLoft", "skat.arveBundfradrag", "skat.gaveBundfradragNaer", "skat.ratepensionMax",
    "skat.aldersopsparingMax", "skat.koerselEkstraIndkomstGraense", "skat.koerselEkstraAftrapningFra",
    "su.udeboende", "su.homewardBase", "su.freeAllowance.videregaaendeWithSu", "su.loan.ordinaryMonthly",
    "dagpenge.fuldtid", "dagpenge.indkomstkrav", "dagpenge.beskaeftigelsestillaeg",
    "folkepension.grundbeloeb", "folkepension.tillaeg.enlig", "boerneydelse.alder0til2",
    "barnetilskud.ordinaert", "boernebidrag.grundbeloebMaaned", "boligsikring.maksBoligsikring",
    "aldersopsparing.hoejtBeloeb", "barsel.maxWeeklyRate", "sygedagpenge.maxUgeSats",
    "pensionstillaeg.aeldrecheck.maksBeloeb", "pensionstillaeg.aeldrecheck.formuegraense",
    "pensionstillaeg.helbredstillaeg.formuegraense",
    "pensionstillaeg.tillaegsprocent.enlig.fradrag", "pensionstillaeg.tillaegsprocent.samlevende.kronerPrProcentpoint",
    "foertidspension.fuldEnlig", "foertidspension.fuldSamlevende", "foertidspension.fradragEnlig",
    "foertidspension.fradragSamlevende", "foertidspension.fradragPartnerIkkePensionist",
    "foertidspension.maksPartnerPensionist", "foertidspension.maksPartnerIkkePensionist",
    "tidligPension.maanedsbeloeb", "tidligPension.bundfradragArbejde", "tidligPension.bundfradragPensionsformue",
    "fleksjob.maksTilskudMaaned", "fleksjob.loenindtaegtsGraense",
  ];
  test.each(REGULERES)("%s", (sti) => {
    const nu = vaerdiVedSti(SATSER_2027_DATA, sti);
    const foer = vaerdiVedSti(SATSER_2026_DATA, sti);
    if (erForeloebig(2027, sti)) return;
    expect(nu, sti).not.toEqual(foer);
  });
});

describe("hvilket år gælder", () => {
  test("skat og SU skifter 1. januar", () => {
    expect(satsAarFor("skat", dk("2026-12-31"))).toBe(2026);
    expect(satsAarFor("skat", dk("2027-01-01"))).toBe(2027);
    expect(satsAarFor("su", dk("2027-01-01"))).toBe(2027);
  });

  test("barsels- og sygedagpenge skifter første mandag i januar (4/1-2027)", () => {
    expect(foersteMandagIJanuar(2027)).toBe(4);
    expect(foersteMandagIJanuar(2029)).toBe(1);
    expect(satsAarFor("barsel", dk("2027-01-03"))).toBe(2026);
    expect(satsAarFor("barsel", dk("2027-01-04"))).toBe(2027);
    expect(satsAarFor("sygedagpenge", dk("2027-01-03"))).toBe(2026);
  });

  test("satserne for et nyt år starter på ydelsens egen dato", () => {
    expect(satsStartDato("skat", 2027)).toEqual({ aar: 2027, maaned: 1, dag: 1 });
    expect(satsStartDato("barsel", 2027)).toEqual({ aar: 2027, maaned: 1, dag: 4 });
    expect(satsStartDato("sygedagpenge", 2028)).toEqual({ aar: 2028, maaned: 1, dag: 3 });
    // Shown while the selected year lies ahead, gone once it is in force.
    expect(satsStarterSenere("barsel", 2027, dk("2026-12-15"))).toEqual({ aar: 2027, maaned: 1, dag: 4 });
    expect(satsStarterSenere("barsel", 2027, dk("2027-01-03"))).toEqual({ aar: 2027, maaned: 1, dag: 4 });
    expect(satsStarterSenere("barsel", 2027, dk("2027-01-04"))).toBeUndefined();
    expect(satsStarterSenere("skat", 2027, dk("2027-01-01"))).toBeUndefined();
    expect(satsStarterSenere("barsel", 2026, dk("2026-12-15"))).toBeUndefined();
  });

  test("foreloebigMarkering følger året og feltet", () => {
    expect(foreloebigMarkering(2027, "skat.askLoft")).toBe(" (foreløbig sats)");
    expect(foreloebigMarkering(2027, "barsel.maxWeeklyRate")).toBe("");
    expect(foreloebigMarkering(2027, "skat.personfradrag", "skat.mellemskatGraense")).toBe(" (foreløbig sats)");
    expect(foreloebigMarkering(2027, "skat.personfradrag")).toBe("");
    expect(foreloebigMarkering(2026, "barsel.maxWeeklyRate")).toBe("");
  });

  test("sitet viser 2027 fra 1. december 2026", () => {
    expect(visningsAarFor(dk("2026-11-30"))).toBe(2026);
    expect(visningsAarFor(dk("2026-12-01"))).toBe(2027);
    expect(visningsAarFor(dk("2027-06-01"))).toBe(2027);
    // 2028.ts findes ikke endnu, så december 2027 bliver på 2027.
    expect(visningsAarFor(dk("2027-12-01"))).toBe(2027);
  });

  test("datoen regnes i dansk tid", () => {
    // 23:30 UTC 30/11 er 00:30 dansk tid 1/12.
    expect(danskDato(new Date("2026-11-30T23:30:00Z"))).toEqual({ aar: 2026, maaned: 12, dag: 1 });
    expect(visningsAarFor(new Date("2026-11-30T23:30:00Z"))).toBe(2027);
  });

  test("SATS_DATO overstyrer datoen", () => {
    expect(danskDato(satsDato("2027-01-04"))).toEqual({ aar: 2027, maaned: 1, dag: 4 });
    expect(satsDato("ikke en dato")).toBeInstanceOf(Date);
  });

  test("ferieåret går fra 1. september", () => {
    expect(ferieaarFor(dk("2026-08-31"))).toEqual({ fra: 2025, til: 2026 });
    expect(ferieaarFor(dk("2026-09-01"))).toEqual({ fra: 2026, til: 2027 });
  });

  test("årsvælgeren tilbyder 2026 og 2027 i både 2026 og 2027", () => {
    expect(valgbareAar(dk("2026-11-28"))).toEqual([2026, 2027]);
    expect(valgbareAar(dk("2027-03-01"))).toEqual([2026, 2027]);
  });

  test("år uden sats-fil falder tilbage til nærmeste år", () => {
    expect(naermesteSatsAar(2020)).toBe(2026);
    expect(naermesteSatsAar(2030)).toBe(2027);
  });
});

describe("hver ydelse regnet for 2026 og 2027 med officielle tal", () => {
  test("skat: 500.000 kr. i løn, 25 % kommuneskat (PSL § 20-listen)", () => {
    const input = { bruttoloen: 500_000, kommuneskat: 0.25 };
    const s26 = beregnSkat(input, satserFor(2026).skat)!;
    const s27 = beregnSkat(input, satserFor(2027).skat)!;
    // 2026: personfradrag 54.100, beskæftigelsesfradrag maks. 63.300, jobfradrag maks. 3.100.
    expect(s26.beskFradrag).toBe(63300);
    expect(s26.jobFradrag).toBe(3100);
    expect(s26.bundSkat).toBeCloseTo(405_900 * 0.1201, 2);
    expect(s26.samletSkat).toBeCloseTo(173_623.59, 2);
    // 2027: personfradrag 55.700, beskæftigelsesfradrag 12,75 % = 63.750 (under 65.200), jobfradrag 3.200.
    expect(s27.beskFradrag).toBeCloseTo(63750, 6);
    expect(s27.jobFradrag).toBe(3200);
    expect(s27.bundSkat).toBeCloseTo(404_300 * 0.1201, 2);
    expect(s27.samletSkat).toBeCloseTo(172_893.93, 2);
  });

  test("mellemskat: 700.000 kr. efter AM betaler mellemskat over 641.200 i 2026 og 659.900 i 2027", () => {
    const brutto = 700_000 / 0.92;
    const m26 = beregnSkat({ bruttoloen: brutto, kommuneskat: 0.25 }, satserFor(2026).skat)!.mellemSkat;
    const m27 = beregnSkat({ bruttoloen: brutto, kommuneskat: 0.25 }, satserFor(2027).skat)!.mellemSkat;
    expect(m26).toBeCloseTo((700_000 - 641_200) * 0.075, 2);
    expect(m27).toBeCloseTo((700_000 - 659_900) * 0.075, 2);
  });

  test("SU: laveste månedsfribeløb på ungdomsuddannelser er hævet til 16.926 kr. i 2027 (su.dk, læst 24/12-2026)", () => {
    expect(satserFor(2027).su.freeAllowance.youthWithSu).toBe(16926);
  });

  test("SU: udeboende 7.426 kr. (2026) og 7.608 kr. (2027) pr. måned, su.dk", () => {
    expect(beregnSu(DEFAULT_SU_INPUT, 2026)!.basisSU).toBe(7426);
    expect(beregnSu(DEFAULT_SU_INPUT, 2027)!.basisSU).toBe(7608);
    expect(beregnSu(DEFAULT_SU_INPUT, 2027)!.monthlyFreeAllowanceWithSu).toBe(21351);
  });

  test("dagpenge: max 22.041 kr. (2026) og 22.515 kr. (2027), VEJ 10295", () => {
    const fuldtid = (aar: number) => dagpengeSatserFor(aar).find((s) => s.id === "fuldtid")!.belob;
    expect(fuldtid(2026)).toBe(22041);
    expect(fuldtid(2027)).toBe(22515);
    expect(dagpengeSatserFor(2027).find((s) => s.id === "beskaeftigelsestillaeg")!.belob).toBe(26761);
  });

  test("folkepension: enlig uden indkomst 16.273 kr. (2026) og 16.672 kr. (2027), VEJ 10334", () => {
    const input = { samliv: "enlig" as const, aarligIndkomst: 0, samleverErPensionist: false };
    expect(beregnFolkepension(input, satserFor(2026).folkepension).iAlt).toBe(16273);
    expect(beregnFolkepension(input, satserFor(2027).folkepension).iAlt).toBe(16672);
    // Over den nye grænse på 100.800 kr. sættes tillægget ned med 30,9 % pr. år.
    const r = beregnFolkepension({ ...input, aarligIndkomst: 110_800 }, satserFor(2027).folkepension);
    expect(r.nedsatMed).toBeCloseTo((10_000 * 0.309) / 12, 6);
  });

  test("børne- og ungeydelse: 0-2 år 21.480 kr. (2026) og 21.912 kr. (2027) om året, svmn.dk", () => {
    expect(aarligBelob(boerneSatserFor(2026)[0])).toBe(21480);
    expect(aarligBelob(boerneSatserFor(2027)[0])).toBe(21912);
    expect(beregnAftrapning(1_000_000, 2026)).toBeCloseTo(778, 6);
    expect(beregnAftrapning(1_000_000, 2027)).toBeCloseTo(218, 6);
  });

  test("børnetilskud: enlig med ét barn 3.515 kr. (2026) og 3.606 kr. (2027) pr. kvartal", () => {
    expect(enligtilskudPrKvartal(1, 2026)).toBe(1741 + 1774);
    expect(enligtilskudPrKvartal(1, 2027)).toBe(1786 + 1820);
    expect(barnetilskudSats("særligt-adoption", 2027).belob).toBe(4566 + 591);
  });

  test("børnebidrag: normalbidrag 1.675 kr. (2026) og 1.719 kr. (2027), 100 % = 3.241 kr. i 2027", () => {
    expect(beregnBoernebidrag({ antalBorn: 1, aarligIndomst: 300_000, aar: 2026 }).bidragPrBarnMaaned).toBe(1675);
    expect(beregnBoernebidrag({ antalBorn: 1, aarligIndomst: 300_000, aar: 2027 }).bidragPrBarnMaaned).toBe(1719);
    expect(beregnBoernebidrag({ antalBorn: 1, aarligIndomst: 610_000, aar: 2027 }).bidragPrBarnMaaned).toBe(3241);
  });

  test("boligsikring: indkomstgrænsen er 170.300 kr. (2026) og 173.500 kr. (2027), VEJ 10334", () => {
    const input = {
      huslejeMaanedlig: 6000,
      antalVoksne: 1,
      antalBoernUnder18: 1,
      husstandsindkomst: 250_000,
      formue: 0,
      arealKvm: 60,
      undtagetFraLoftUdenBoern: false,
    };
    const b26 = beregnBoligsikring({ ...input, aar: 2026 });
    const b27 = beregnBoligsikring({ ...input, aar: 2027 });
    expect(b26.indkomstGraense).toBe(170_300);
    expect(b27.indkomstGraense).toBe(173_500);
    // 60 % af 72.000 minus 18 % af indkomsten over grænsen.
    expect(b26.aarlig).toBeCloseTo(43_200 - 0.18 * 79_700, 6);
    expect(b27.aarlig).toBeCloseTo(43_200 - 0.18 * 76_500, 6);
  });

  test("gaveafgift: 100.000 kr. til et barn giver 2.910 kr. (2026) og 2.550 kr. (2027)", () => {
    expect(beregnGaveafgift(100_000, "naer", 2026)!.afgift).toBeCloseTo(2910, 6);
    expect(beregnGaveafgift(100_000, "naer", 2027)!.afgift).toBeCloseTo(2550, 6);
  });

  test("aldersopsparing: grundbeløb 9.900/10.200 og højt beløb 64.200/66.000", () => {
    expect(beloebsGraenseFor(20, 2026).beloeb).toBe(9900);
    expect(beloebsGraenseFor(20, 2027).beloeb).toBe(10200);
    expect(beloebsGraenseFor(5, 2027).beloeb).toBe(66000);
  });

  test("kommuneskat 2027 = 2026 plus svmn.dk's ændringsliste", () => {
    const k = (aar: number, navn: string) => kommunerFor(aar).find((x) => x.navn === navn)!;
    expect(k(2027, "Hørsholm").kommuneskat).toBeCloseTo(k(2026, "Hørsholm").kommuneskat + 0.7, 6);
    expect(k(2027, "Gentofte").kommuneskat).toBeCloseTo(k(2026, "Gentofte").kommuneskat - 0.1, 6);
    expect(k(2027, "Ærø").kirkeskat).toBeCloseTo(k(2026, "Ærø").kirkeskat + 0.13, 6);
    expect(k(2027, "København")).toEqual(k(2026, "København"));
    // Alle navne i ændringslisten findes i tabellen.
    const navne = new Set(kommunerFor(2026).map((x) => x.navn));
    for (const navn of Object.keys(SATSER_2027_DATA.kommuneAendringer.aendringer)) {
      expect(navne.has(navn), navn).toBe(true);
    }
  });

  test("elafgiften er 0,8 øre/kWh i både 2026 og 2027", () => {
    expect(satserFor(2026).energi.elafgift).toBe(0.008);
    expect(satserFor(2027).energi.elafgift).toBe(0.008);
  });
});
