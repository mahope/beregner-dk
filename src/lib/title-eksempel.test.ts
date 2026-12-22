import { describe, expect, test } from "vitest";
import { beregnBmr, beregnTdee } from "@/lib/makroer";
import { daysBetween } from "@/lib/dage-til";
import { beregnMoms } from "@/lib/moms";
import { getPageData } from "@/lib/page-data";
import { beregnTidsinterval } from "@/lib/tidsberegner";

const EXAMPLES_BY_LOCALE = {
  da: ["fart", "kalorier"],
  se: ["tidsberegner", "moms", "dato", "bmi", "fart", "kalorier"],
} as const;

function harUdregnetEksempel(titel: string): boolean {
  const harMellemledMellemTal = /[=→]/.test(titel);
  const harSvarMedEnhed = /\d[\d.,]*\s?(dage|dagar|kr\.?|%|timer)\b/.test(titel);
  return /\d/.test(titel) && (harMellemledMellemTal || harSvarMedEnhed);
}

describe("titler med et udregnet eksempel", () => {
  for (const locale of ["da", "se"] as const) {
    for (const slug of EXAMPLES_BY_LOCALE[locale]) {
      test(`${locale}/${slug}`, () => {
        const data = getPageData(slug, locale);
        expect(data, `${locale}/${slug}`).toBeDefined();
        expect(
          harUdregnetEksempel(data!.metaTitle),
          `"${data!.metaTitle}" har intet udregnet eksempel`
        ).toBe(true);
      });
    }
  }
});

describe("tallene i titlerne er rigtige", () => {
  test("tidsberegner: 08:30 til 16:45 er 8 timer og 15 minutter", () => {
    // Samme kald som beregnerens egen tabel bruger.
    expect(beregnTidsinterval({ startTid: "08:30", slutTid: "16:45" })).toMatchObject({
      timer: 8,
      minutter: 15,
    });
    const titel = getPageData("tidsberegner", "se")!.metaTitle;
    expect(titel).toContain("08:30");
    expect(titel).toContain("16:45");
  });

  test("tidsberegner: beskrivelsen lover de datoer, værktøjet faktisk regner på", () => {
    const overDatoer = beregnTidsinterval({
      startTid: "08:30",
      slutTid: "16:45",
      startDato: "2026-09-28",
      slutDato: "2026-09-30",
    });
    expect(overDatoer).toMatchObject({ timer: 56, minutter: 15 });
    const page = getPageData("tidsberegner", "da")!;
    // Metabeskrivelsen lover klokkeslæt (issue #92), så datoerne lover kun schema-teksten.
    expect(page.schemaDescription).toMatch(/datoer/i);
    // Den svenske titel er aldrig blevet lovet datoer, og 8/11 fik den i stedet
    // løftet om at dra av rast, som værktøjet faktisk kan.
    expect(getPageData("tidsberegner", "se")!.metaTitle).not.toMatch(/datoer/i);
    expect(getPageData("tidsberegner", "se")!.metaTitle).toContain("dra av rast");
  });

  test("moms: 1.000 kr. ekskl. moms er 1.250 kr. inkl. 25 %", () => {
    const r = beregnMoms(1000, "tillaegMoms", 25);
    expect(r.prisInklMoms).toBe(1250);
    expect(r.momsBeloeb).toBe(250);
    const titel = getPageData("moms", "se")!.metaTitle;
    expect(titel).toContain("1 000");
    expect(titel).toContain("1 250");
  });

  // Titlen på /dato på beraknare.se (GSC til 6/11: 156.216 visninger, CTR 0,5 %)
  // var en nedtælling til 1 december, der skiftede hver dag. 8/11 er den svenske
  // titel målrettet det værktøjet løser: dagar mellan datum. Eksemplet er fast
  // og regnes her uafhængigt af siden: 15. marts til 25. september 2026 er 194
  // dage, samme tal som sidens egen FAQ om Excel.
  test("dato: den svenske titel regner dagene mellem to faste datoer", () => {
    const dage = Math.round(
      (Date.UTC(2026, 8, 25) - Date.UTC(2026, 2, 15)) / 86_400_000,
    );
    expect(dage).toBe(194);
    expect(daysBetween(new Date("2026-03-15T12:00:00Z"), new Date("2026-09-25T12:00:00Z"))).toBe(194);
    const se = getPageData("dato", "se")!.metaTitle;
    expect(se).toMatch(/^Beräkna dagar mellan datum/);
    expect(se).toContain("15 mar–25 sep = 194 dagar");
    // Titlen følger ikke længere dagens dato.
    expect(se).not.toMatch(/1 december/);
  });

  test("dato: den svenske beskrivelse dækker de tre opgaver søgningerne spørger om", () => {
    const se = getPageData("dato", "se")!.metaDescription;
    expect(se).toMatch(/dagar mellan två datum/);
    expect(se).toMatch(/dagar är det kvar till ett datum/i);
    expect(se).toMatch(/lägg till/);
  });

  test("bmi: 75 kg og 1,75 m er BMI 24,5", () => {
    expect(75 / 1.75 ** 2).toBeCloseTo(24.4898, 3);
    const titel = getPageData("bmi", "se")!.metaTitle;
    expect(titel).toMatch(/75/);
    expect(titel).toMatch(/1,75²/);
    expect(titel).toMatch(/24,5/);
  });

  test("fart: 100 km/t i 2 timer er 200 km", () => {
    expect(100 * 2).toBe(200);
    for (const locale of ["da", "se"] as const) {
      const titel = getPageData("fart", locale)!.metaTitle;
      expect(titel, locale).toMatch(/100/);
      expect(titel, locale).toMatch(/2 (?:timer|timmar)/);
      expect(titel, locale).toMatch(/200 km/);
    }
  });

  test("kalorier: mand 80 kg, 180 cm, 30 år har TDEE 2.759 kcal", () => {
    const bmr = beregnBmr("mand", 80, 180, 30);
    expect(bmr).toBe(1780);
    expect(beregnTdee(bmr, "moderat")).toBe(2759);
    // Dansk bruger punktum som tusindelstegn, svensk et mellemrum.
    expect(getPageData("kalorier", "da")!.metaTitle).toMatch(/2\.759/);
    expect(getPageData("kalorier", "se")!.metaTitle).toMatch(/2 759/);
  });
});
