import { describe, expect, test } from "vitest";
import { arbejdsdageCopy, arbejdsdageFaq, arbejdsdageOversigt, arbejdsdageTitel } from "./arbejdsdage";
import { STANDARD_ELPRIS, apparatForbrug, apparatTabel } from "./elforbrug";
import { MAANEDSOPSPARING, maanedsopsparingTabel } from "./opsparing";
import { getPageData } from "./page-data";

/** GSC 22/11-19/12-2026: calculator searches with a good position and a low CTR. */
describe("striking distance runde 2: titler og beskrivelser (da)", () => {
  const titler = {
    elberegner: "Elberegner: beregn strømforbrug og pris pr. apparat",
    kvadratmeter: "Kvadratmeter: sådan beregner du m² (længde × bredde)",
    opsparing: "Renters rente beregner og opsparingsberegner",
    alkoholenheder: "Genstandsberegner: beregn genstande og alkoholenheder",
  };

  test.each(Object.entries(titler))("%s: title ≤ 60 tegn og description 120-155 tegn", (slug, titel) => {
    const d = getPageData(slug, "da")!;
    expect(d.metaTitle).toBe(titel);
    expect(d.metaTitle.length, d.metaTitle).toBeLessThanOrEqual(60);
    expect(d.ogTitle).toBe(d.metaTitle);
    expect(d.metaDescription.length, d.metaDescription).toBeGreaterThanOrEqual(120);
    expect(d.metaDescription.length, d.metaDescription).toBeLessThanOrEqual(155);
  });

  test("/elberegner: eksemplet er 100 W i 4 timer om dagen til 2,5 kr./kWh", () => {
    expect(STANDARD_ELPRIS).toBe(2.5);
    expect(getPageData("elberegner", "da")!.metaDescription).toContain(
      "et tv på 100 W, der er tændt 4 timer om dagen, koster 365 kr. om året ved 2,50 kr./kWh",
    );
  });

  test("/kvadratmeter: beskrivelsen svarer med længde × bredde", () => {
    expect(getPageData("kvadratmeter", "da")!.metaDescription).toContain(
      "Hvordan beregner man kvadratmeter? Gang længde med bredde: 5 × 4 = 20 m²",
    );
  });

  test("/opsparing: H1, intro og beskrivelse bruger renters rente", () => {
    const d = getPageData("opsparing", "da")!;
    expect(d.title).toMatch(/^Renters rente/);
    expect(d.description).toMatch(/^Renters rente/);
    // 1.000 kr./md. i 30 år til 5 %, årlig tilskrivning: 12.600 · (1,05³⁰ − 1) / 0,05.
    expect(Math.round((12600 * (1.05 ** 30 - 1)) / 0.05)).toBe(837129);
    expect(d.metaDescription).toContain("837.129 kr.");
  });
});

describe("/arbejdsdage: titlen svarer med årets tal", () => {
  test("nævner næste år fra 1. december og indeværende år resten af året", () => {
    expect(arbejdsdageTitel("da", new Date("2026-11-30T12:00:00Z"))).toBe("Hvor mange arbejdsdage er der på et år? 251 i 2026");
    const n = arbejdsdageOversigt("da", new Date("2027-06-01T12:00:00Z")).arbejdsdage;
    for (const dag of ["2026-12-01", "2026-12-31", "2027-01-01", "2027-11-30"]) {
      const titel = arbejdsdageTitel("da", new Date(`${dag}T12:00:00Z`));
      expect(titel).toBe(`Hvor mange arbejdsdage er der på et år? ${n} i 2027`);
      expect(titel.length).toBeLessThanOrEqual(60);
    }
  });

  test("2027 har 253 arbejdsdage, talt uafhængigt af modulet", () => {
    // Helligdage på hverdage i 2027 (påskedag 28. marts) samt juleaften og nytårsaften.
    const fri = new Set(["2027-01-01", "2027-03-25", "2027-03-26", "2027-03-29", "2027-05-06", "2027-05-17", "2027-12-24", "2027-12-31"]);
    let n = 0;
    for (let t = Date.UTC(2027, 0, 1); t <= Date.UTC(2027, 11, 31); t += 86_400_000) {
      const d = new Date(t);
      if (d.getUTCDay() % 6 !== 0 && !fri.has(d.toISOString().slice(0, 10))) n++;
    }
    expect(arbejdsdageTitel("da", new Date("2027-06-01T12:00:00Z"))).toContain(`${n} i 2027`);
  });

  test("beskrivelsen er 120-155 tegn", () => {
    expect(arbejdsdageCopy.da.description.length).toBeGreaterThanOrEqual(120);
    expect(arbejdsdageCopy.da.description.length).toBeLessThanOrEqual(155);
  });

  test("FAQ i december: årets tal er næste års, resten af året er indeværende år", () => {
    const [antal, tilbage] = arbejdsdageFaq("da", new Date("2026-12-22T12:00:00Z"));
    expect(antal.answer).toMatch(/^2027 har /);
    expect(tilbage.answer).toContain("tilbage af 2026");
  });

  test("beraknare.se er uændret", () => {
    expect(arbejdsdageTitel("se", new Date("2026-12-22T12:00:00Z"))).toBe(
      "Hur många arbetsdagar är det på ett år? Se alla 12 månader",
    );
    expect(arbejdsdageFaq("se", new Date("2026-12-22T12:00:00Z"))[0].answer).toMatch(/^2026 har /);
  });
});

describe("tabellerne regnes af sidernes egen logik", () => {
  test("/elberegner: hver række er watt × timer × 365 / 1000 × 2,5, dyrest først", () => {
    const tabel = apparatTabel();
    expect(tabel).toHaveLength(15);
    for (const a of tabel) {
      expect(a.aarligPris).toBeCloseTo((a.watt * a.timerPerDag * 365 * 2.5) / 1000, 6);
    }
    expect(tabel.map((a) => a.navn)).toContain("Vaskemaskine");
    const priser = tabel.map((a) => a.aarligPris);
    expect(priser).toEqual([...priser].sort((a, b) => b - a));
    expect(apparatForbrug(1000, 1, 2.5).dagligKwh).toBe(1);
  });

  test("/opsparing: 1.000 kr./md. ved 3, 5 og 7 % i 10, 20 og 30 år", () => {
    expect(MAANEDSOPSPARING).toEqual({ maanedlig: 1000, renter: [3, 5, 7], aar: [10, 20, 30] });
    for (const { aar, indskud, saldi } of maanedsopsparingTabel()) {
      expect(indskud).toBe(12000 * aar);
      [0.03, 0.05, 0.07].forEach((r, i) => {
        expect(saldi[i]).toBeCloseTo((12000 * (1 + r) * ((1 + r) ** aar - 1)) / r, 4);
      });
    }
  });
});
