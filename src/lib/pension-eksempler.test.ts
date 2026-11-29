import { AKTIVT_AAR } from "./aktivt-aar";
import { describe, expect, test, vi } from "vitest";

import { FOLKEPENSION_2026 } from "@/lib/folkepension";
import { formatBelob } from "@/lib/format";
import { getPageData } from "@/lib/page-data";
import {
  folkepensionsalderFaqSprog,
  PENSION_AMP_EKSEMPEL,
  PENSION_ATP_MD,
  PENSION_SPAREPROCENT,
  pensionAmpPrMaaned,
  pensionFaqItems,
  pensionOverskrifter,
} from "@/lib/pension-eksempler";
import { SATSER_2026 } from "@/lib/satser-2026";

// These gates lock the published 2026 wording and amounts, so they pin the
// shown year instead of following today's date. `visning-2027.test.ts` and the
// CI date matrix cover the same pages in 2027.
vi.mock("@/lib/aktivt-aar", () => ({ AKTIVT_AAR: 2026 }));

const data = getPageData("pension", "da")!;
const kr = (vaerdi: number) => formatBelob(vaerdi, "da");

/**
 * Alt, /pension har lov til at skrive i en brødtekst, regnet ud fra de samme
 * moduler siden læser. Et beløb, der ikke står her, er håndskrevet — og det er
 * præcis den fejl, opgaven fjerner: «8.729 kr» kunne stå i FAQ'en, mens
 * `folkepension.ts` sagde 8.500, og ingen test ville have set det.
 */
const TILLADTE_BELOB = new Set<string>([
  kr(FOLKEPENSION_2026.grundbeloeb),
  kr(FOLKEPENSION_2026.tillaeg.enlig),
  kr(FOLKEPENSION_2026.tillaeg.samlevende),
  kr(FOLKEPENSION_2026.iAlt.enlig),
  kr(FOLKEPENSION_2026.iAlt.samlevende),
  kr(FOLKEPENSION_2026.tillaeg.enlig - FOLKEPENSION_2026.tillaeg.samlevende),
  ...Object.values(FOLKEPENSION_2026.indkomstgraenser).flatMap((graense) => [
    kr(graense.nedsaetningOver),
    kr(graense.bortfaldOver),
  ]),
  // De to beløb hvor tillægget forsvinder, er beregnede, ikke slået op:
  // grænsen + hele tillægget delt med nedsættelsesprocenten.
  kr(
    Math.round(
      FOLKEPENSION_2026.indkomstgraenser.enlig.nedsaetningOver +
        FOLKEPENSION_2026.tillaeg.enlig / FOLKEPENSION_2026.indkomstgraenser.enlig.pct,
    ),
  ),
  kr(
    Math.round(
      FOLKEPENSION_2026.indkomstgraenser.samlevendeUdenPensionist.nedsaetningOver +
        FOLKEPENSION_2026.tillaeg.samlevende /
          FOLKEPENSION_2026.indkomstgraenser.samlevendeUdenPensionist.pct,
    ),
  ),
  kr(SATSER_2026.ratepensionMax),
  kr(SATSER_2026.aldersopsparingMax),
  kr(PENSION_AMP_EKSEMPEL.lon),
  kr(pensionAmpPrMaaned()),
  kr(PENSION_ATP_MD.min),
  kr(PENSION_ATP_MD.maks),
]);

/** Hvert beløb med tusindtalsseparator i en tekst — samme mønster som porten. */
function belob(streng: string): string[] {
  return streng.match(/\d{1,3}\.\d{3}/g) ?? [];
}

describe("pension-eksempler", () => {
  test("metadata beskriver folkepension og opsparing for det aktive satsår", () => {
    const meta = pensionOverskrifter();
    expect(meta.metaTitle).toBe(`Pensionsberegner ${AKTIVT_AAR}: folkepension og opsparing`);
    expect(data.title).toBe("Pensionsberegner");
    expect(data.metaTitle).toBe(meta.metaTitle);
    expect(data.metaDescription).toBe(meta.metaDescription);
    expect(meta.metaDescription).toContain("hvad din egen opsparing giver pr. måned");
    expect(meta.description).toContain(`${kr(FOLKEPENSION_2026.iAlt.enlig)} kr/md for enlige`);
  });

  test("alle elleve spørgsmål er de siden offentliggør, i rækkefølge", () => {
    expect(data.faqItems.map((item) => item.question)).toEqual([
      "Hvad er folkepensionen i 2026?",
      "Hvornår kan jeg gå på folkepension?",
      "Hvor meget skal jeg spare op til pension?",
      "Hvad er forskellen på ratepension og aldersopsparing?",
      "Hvad er ATP pension?",
      "Kan jeg se alle mine pensioner ét sted?",
      "Beskattes pension ved udbetaling?",
      "Hvad er en livrente?",
      "Hvordan beregner jeg pension i Excel?",
      "Hvor meget er pensionstillægget for enlige?",
      "Hvornår forsvinder pensionstillægget helt?",
    ]);
    expect(pensionFaqItems()).toEqual(data.faqItems);
    expect(new Set(data.faqItems.map((i) => i.question)).size).toBe(11);
  });

  test("hvert beløb i metadata og svar kommer fra et modul", () => {
    const tekster = [
      data.title,
      data.description,
      data.metaTitle,
      data.metaDescription,
      data.ogTitle,
      data.ogDescription,
      ...data.faqItems.flatMap((item) => [item.question, item.answer]),
    ];
    const usourcede = tekster.flatMap((tekst) =>
      belob(tekst)
        .filter((belob) => !TILLADTE_BELOB.has(belob))
        .map((belob) => `${belob} i «${tekst.slice(0, 60)}…»`),
    );
    // Mutation: sæt «8.729» tilbage i et svar som en konstant, så porten er rød
    // på præcis det beløb, der ikke læses fra `folkepension.ts`.
    expect(usourcede).toEqual([]);
    // Og porten skal faktisk se beløbene: titler og FAQ skriver 29 i alt efter
    // CTR-titlerne (#68), så et fald til under 25 betyder, at belob() er holdt op med at matche.
    expect(tekster.flatMap(belob).length).toBeGreaterThanOrEqual(25);
  });

  test("folkepensionsalder-svaret følger alderSkala trin for trin", () => {
    const svar = folkepensionsalderFaqSprog();
    // Hvert trin i skalaen skal have sin egen klausul med sin egen alder —
    // det er prøven, der gjorde den gamle sætning rød: den sprang fra 1953
    // direkte til 1956 og sagde «65 år hvis du er født i 1953 eller før».
    for (const step of FOLKEPENSION_2026.alderSkala) {
      const aar = step.fra.slice(0, 4);
      expect(svar, `fødselsår ${aar}`).toContain(aar);
    }
    expect(svar).toContain("65 ½ år");
    expect(svar).toContain("66 ½ år");
    expect(svar).toContain("67 år for født 1955-1962");
    expect(svar).toContain("70 år for født 1971 eller senere");
    // borger.dk: 65 år for født 31. december 1953 eller tidligere, 65 ½ og 66
    // år i hver sin halvdel af 1954.
    expect(svar).toContain("65 år for født 1953 eller tidligere");
    expect(svar).toContain("65 ½ år for den 1. halvdel af 1954");
    expect(svar).toContain("66 år for den 2. halvdel af 1954");
  });

  test("spareprocenten og ATP-intervallet er erklærede, ikke opdigtede i sætningen", () => {
    const svar = data.faqItems.find((i) => i.question === "Hvor meget skal jeg spare op til pension?")!;
    expect(svar.answer).toContain(
      `spare ${PENSION_SPAREPROCENT.min}-${PENSION_SPAREPROCENT.maks} % af din bruttoløn`,
    );
    const atp = data.faqItems.find((i) => i.question === "Hvad er ATP pension?")!;
    expect(atp.answer).toContain(
      `typisk på ${kr(PENSION_ATP_MD.min)}-${kr(PENSION_ATP_MD.maks)} kr/md`,
    );
  });

  test("Excel-svaret bruger samme løn, sats og produktsum som modulet", () => {
    const svar = data.faqItems.find((i) => i.question === "Hvordan beregner jeg pension i Excel?")!;
    expect(svar.answer).toContain(
      `${kr(PENSION_AMP_EKSEMPEL.lon)} kr × 0,15 = ${kr(pensionAmpPrMaaned())} kr`,
    );
    expect(svar.answer).toContain(
      `${kr(FOLKEPENSION_2026.grundbeloeb)}+${kr(FOLKEPENSION_2026.tillaeg.enlig)} = ${kr(FOLKEPENSION_2026.iAlt.enlig)}`,
    );
    // Formlens egen sats skal stå som Excel-tal (0,309), ikke som procent.
    expect(svar.answer).toContain(`(indkomst-${kr(FOLKEPENSION_2026.indkomstgraenser.enlig.nedsaetningOver)})×0,309`);
  });
});
