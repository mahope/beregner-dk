import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { getDomainConfigByLocale } from "./domain-config";
import { getRouteDecision } from "./routing";
import {
  DEFINITIONER,
  ENHEDER,
  OMREGN_PAR,
  SIDE_TITLER,
  faktor,
  findPar,
  formatOmregnet,
  formel,
  kortSvar,
  omregn,
  omregnMeta,
  omvendtPar,
  parDimension,
  parPrDimension,
  parSomLinkerTil,
  parTabel,
  relateredeLinks,
  tekstHjaelp,
} from "./omregn";

const SIDER_SOM_SKAL_FINDES = [
  "ml-til-dl", "tommer-til-cm", "cm-til-tommer", "fahrenheit-til-celsius", "dl-til-liter",
  "fod-til-meter", "kg-til-pund", "kw-til-hk", "hektar-til-m2", "miles-til-km",
];

describe("omregning", () => {
  test("de eksakte definitioner", () => {
    expect(omregn(1, "tomme", "cm")).toBeCloseTo(2.54, 12);
    expect(omregn(1, "fod", "meter")).toBeCloseTo(0.3048, 12);
    expect(omregn(1, "mile", "km")).toBeCloseTo(1.609344, 12);
    expect(omregn(1, "pund", "kg")).toBeCloseTo(0.45359237, 12);
    expect(omregn(1, "hk", "kw")).toBeCloseTo(0.73549875, 12);
    expect(omregn(1, "hektar", "m2")).toBe(10_000);
    expect(omregn(1, "dl", "ml")).toBeCloseTo(100, 10);
    expect(omregn(1, "liter", "dl")).toBeCloseTo(10, 10);
  });

  test("tal der skiller rigtig og forkert faktor ad", () => {
    // 2,5 cm pr. tomme (a common rounding) would give 137,5.
    expect(formatOmregnet(omregn(55, "tomme", "cm")!)).toBe("139,7");
    // 1 kW = 1,341 hp (mechanical) would give 134,1; the metric hk is 135,96.
    expect(formatOmregnet(omregn(100, "kw", "hk")!)).toBe("135,96");
    expect(formatOmregnet(omregn(23, "kg", "pund")!)).toBe("50,706");
    expect(formatOmregnet(omregn(26.2, "mile", "km")!)).toBe("42,165");
  });

  test("temperatur bruger forskydningen, ikke kun et forhold", () => {
    expect(omregn(350, "fahrenheit", "celsius")).toBeCloseTo(176.6667, 4);
    expect(omregn(-40, "fahrenheit", "celsius")).toBeCloseTo(-40, 10);
    expect(omregn(0, "celsius", "fahrenheit")).toBe(32);
    expect(omregn(37, "celsius", "fahrenheit")).toBeCloseTo(98.6, 10);
  });

  test("frem og tilbage giver samme tal", () => {
    for (const par of OMREGN_PAR) {
      for (const v of par.tabel) {
        const tilbage = omregn(omregn(v, par.fra, par.til)!, par.til, par.fra)!;
        expect(tilbage, `${par.slug} ${v}`).toBeCloseTo(v, 8);
      }
    }
  });

  test("forskellige dimensioner og ugyldige tal giver null", () => {
    expect(omregn(1, "kg", "cm")).toBeNull();
    expect(omregn(Number.NaN, "kg", "pund")).toBeNull();
    expect(omregn(Number.POSITIVE_INFINITY, "kg", "pund")).toBeNull();
  });

  test("små tal beholder betydende cifre, store tal færre decimaler", () => {
    expect(formatOmregnet(omregn(1, "cm", "tomme")!)).toBe("0,3937");
    expect(formatOmregnet(omregn(1, "m2", "hektar")!)).toBe("0,0001");
    expect(formatOmregnet(omregn(35000, "fod", "meter")!)).toBe("10.668");
    expect(formatOmregnet(0)).toBe("0");
  });

  test("hk-definitionerne er forskellige, og siden bruger den metriske", () => {
    expect(DEFINITIONER.hkMekanisk.faktor).toBeGreaterThan(DEFINITIONER.hk.faktor);
    expect(ENHEDER.hk.faktor).toBe(DEFINITIONER.hk.faktor);
  });
});

describe("parsiderne", () => {
  test("alle sider fra opgaven findes", () => {
    for (const slug of SIDER_SOM_SKAL_FINDES) expect(findPar(slug), slug).toBeDefined();
  });

  test("hvert par har sit omvendte par", () => {
    for (const par of OMREGN_PAR) {
      const omvendt = omvendtPar(par);
      expect(omvendt, par.slug).toBeDefined();
      expect(omvendt!.slug).not.toBe(par.slug);
    }
  });

  test("slugs er unikke og følger mønstret <fra>-til-<til>", () => {
    const slugs = OMREGN_PAR.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+-til-[a-z0-9]+$/);
  });

  test("gram til dl er ikke en kopi: den findes som sin egen side", () => {
    expect(findPar("gram-til-dl")).toBeUndefined();
    expect(OMREGN_PAR.some((p) => p.relaterede.includes("/gram-til-dl"))).toBe(true);
  });

  test("metadata holder sig under Googles grænser", () => {
    for (const par of OMREGN_PAR) {
      const meta = omregnMeta(par);
      expect(meta.metaTitle.length, `${par.slug}: ${meta.metaTitle}`).toBeLessThan(60);
      expect(meta.metaDescription.length, `${par.slug}: ${meta.metaDescription}`).toBeLessThan(155);
    }
  });

  test("titler og beskrivelser er unikke", () => {
    const titler = OMREGN_PAR.map((p) => omregnMeta(p).metaTitle);
    const beskrivelser = OMREGN_PAR.map((p) => omregnMeta(p).metaDescription);
    expect(new Set(titler).size).toBe(titler.length);
    expect(new Set(beskrivelser).size).toBe(beskrivelser.length);
  });

  test("kort svar indeholder faktoren", () => {
    expect(kortSvar(findPar("tommer-til-cm")!)).toBe("1 tomme = 2,54 cm");
    expect(kortSvar(findPar("cm-til-tommer")!)).toBe("1 cm = 0,3937 tommer");
    expect(kortSvar(findPar("kg-til-pund")!)).toBe("1 kg = 2,205 pund");
    expect(kortSvar(findPar("fahrenheit-til-celsius")!)).toBe("350 °F = 176,7 °C");
  });

  test("formlen ganger med en faktor over 1 eller deler", () => {
    expect(formel(findPar("tommer-til-cm")!)).toBe("centimeter = tommer × 2,54");
    expect(formel(findPar("cm-til-tommer")!)).toBe("tommer = centimeter ÷ 2,54");
    expect(formel(findPar("fahrenheit-til-celsius")!)).toBe("°C = (°F − 32) × 5/9");
  });

  test("hver side har sit eget indhold, også i forhold til det omvendte par", () => {
    const set = new Set<string>();
    for (const par of OMREGN_PAR) {
      const h = tekstHjaelp(par);
      const tekster = [...par.anvendelser(h), ...par.godtAtVide(h), ...par.faq(h).map((f) => f.question + f.answer)];
      expect(par.anvendelser(h).length, par.slug).toBeGreaterThanOrEqual(3);
      expect(par.faq(h).length, par.slug).toBeGreaterThanOrEqual(3);
      for (const t of tekster) {
        expect(set.has(t), `${par.slug} gentager: ${t}`).toBe(false);
        set.add(t);
      }
    }
  });

  test("teksterne har ingen tankestreger, NaN eller ufærdige tal", () => {
    for (const par of OMREGN_PAR) {
      const h = tekstHjaelp(par);
      const alt = [...par.anvendelser(h), ...par.godtAtVide(h), ...par.faq(h).flatMap((f) => [f.question, f.answer])].join(" ");
      expect(alt, par.slug).not.toMatch(/—|NaN|undefined|Infinity/);
      // A decimal point in Danish copy means a number escaped the formatter.
      expect(alt, par.slug).not.toMatch(/\d\.\d{1,2}(?!\d)/);
    }
  });

  test("tabellen har mindst otte rækker og standardværdien", () => {
    for (const par of OMREGN_PAR) {
      expect(par.tabel.length, par.slug).toBeGreaterThanOrEqual(8);
      expect(par.tabel, par.slug).toContain(par.standard);
      expect(parTabel(par).every((r) => Number.isFinite(r.til))).toBe(true);
    }
  });

  test("relaterede links peger på par eller kendte sider, aldrig på siden selv", () => {
    for (const par of OMREGN_PAR) {
      const links = relateredeLinks(par);
      expect(links.length, par.slug).toBeGreaterThanOrEqual(3);
      for (const l of links) {
        expect(l.href).not.toBe(`/omregn/${par.slug}`);
        if (!l.href.startsWith("/omregn/")) expect(SIDE_TITLER[l.href], l.href).toBeDefined();
      }
    }
  });

  test("siderne, parrene linker til, linker tilbage via RelatedCalculators", () => {
    expect(parSomLinkerTil("/temperatur").map((p) => p.slug).sort()).toEqual(["celsius-til-fahrenheit", "fahrenheit-til-celsius"]);
    expect(parSomLinkerTil("/procent")).toEqual([]);
    const sider = new Set(OMREGN_PAR.flatMap((p) => p.relaterede.filter((r) => r.startsWith("/"))));
    for (const side of sider) {
      expect(parSomLinkerTil(side).length, side).toBeGreaterThan(0);
      // RelatedCalculators renders the back links for `current`; a page
      // without it would give the pairs a one-way link again.
      const kilde = readFileSync(join(__dirname, "..", "app", "[domain]", side.slice(1), "page.tsx"), "utf8");
      expect(kilde, side).toContain("<RelatedCalculators current=");
      expect(kilde.includes(`"${side}"`) || kilde.includes(`"${side.slice(1)}"`), side).toBe(true);
    }
  });

  test("hubben grupperer alle par efter dimension", () => {
    const grupper = parPrDimension();
    expect(grupper.flatMap((g) => g.par)).toHaveLength(OMREGN_PAR.length);
    for (const g of grupper) for (const p of g.par) expect(parDimension(p)).toBe(g.dimension);
  });

  test("faktor er størrelsen af én fra-enhed i til-enheden", () => {
    expect(faktor("tomme", "cm")).toBeCloseTo(2.54, 12);
    expect(faktor("cm", "tomme")).toBeCloseTo(1 / 2.54, 12);
  });
});

describe("ruter", () => {
  test("parsiderne og de nye tidsværktøjer findes kun på det danske site", () => {
    const se = getDomainConfigByLocale("se");
    const da = getDomainConfigByLocale("da");
    for (const sti of ["/omregn/tommer-til-cm", "/stopur", "/timer", "/pomodoro"]) {
      expect(getRouteDecision(se, sti), sti).toEqual({ type: "not-found" });
      expect(getRouteDecision(da, sti), sti).toEqual({ type: "allow" });
    }
  });
});
