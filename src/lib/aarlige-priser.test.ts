import { describe, expect, test } from "vitest";
import { BROPRISER_KILDE } from "./brokost";
import { EJENDOMSVAERDISKAT_KILDE, GRUNDSKYLD_KILDE } from "./ejendomsvaerdiskat";
import { NETTOPRISINDELS_PERIODE } from "./nettoprisindeks";
import { ORESUND_KILDE } from "./oresundsbroen";
import { PORTO_KILDE } from "./porto";
import { SVENSK_SKATT } from "./svensk-skatt";
import { danskDato, SATS_AAR, satsDato, satserFor } from "./satser";

/**
 * Price lists that change on 1 January but live outside `src/lib/satser/`.
 * On 1 January 2027 these still showed the 2026 prices, because nothing
 * failed. Add a list here when a page quotes a yearly price.
 */
const AARLIGE_PRISER = {
  "Storebælt (/brokost)": BROPRISER_KILDE,
  "Øresundsbron (/brokost)": ORESUND_KILDE,
  "dao, breve (/porto)": { ...PORTO_KILDE, source: PORTO_KILDE.priser },
  "Ejendomsværdiskat, limit and rates (/ejendomsvaerdiskat)": EJENDOMSVAERDISKAT_KILDE,
  "Grundskyld (/ejendomsvaerdiskat)": GRUNDSKYLD_KILDE,
  "Swedish income tax (/lon-efter-skatt)": SVENSK_SKATT,
};

const iDag = danskDato(satsDato());
/** The real date, not SATS_DATO: next year's prices are published in late December. */
const nu = danskDato(new Date());

describe.each(Object.entries(AARLIGE_PRISER))("%s", (_navn, kilde) => {
  test("has a source, a date and the prices of the current year", () => {
    expect(kilde.source).toMatch(/^https:\/\//);
    expect(kilde.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(kilde.aar, `read the ${nu.aar} prices at ${kilde.source}`).toBeGreaterThanOrEqual(nu.aar);
  });
});

/**
 * Statistics Denmark publishes an index around the 10th of the following month.
 * Five months leaves room for late updates and still fails before the figure is half a year old.
 */
test("the net price index (/husleje) is at most five months old", () => {
  const [aar, maaned] = NETTOPRISINDELS_PERIODE.split("M").map(Number);
  expect(nu.aar * 12 + nu.maaned - (aar * 12 + maaned)).toBeLessThanOrEqual(5);
});

test("the current year has a rate file, and from 1 December so does the next", () => {
  expect(SATS_AAR).toContain(iDag.maaned === 12 ? iDag.aar + 1 : iDag.aar);
});

describe.each([...SATS_AAR])("rate file %i", (aar) => {
  test("every group has an official source and a date", () => {
    const mangler: string[] = [];
    for (const [navn, gruppe] of Object.entries(satserFor(aar))) {
      if (typeof gruppe !== "object" || gruppe === null || Array.isArray(gruppe)) continue;
      // `skat` keeps its sources in `skatKilder`.
      if (navn === "skat") continue;
      const tekst = JSON.stringify(gruppe);
      if (!/https:\/\//.test(tekst)) mangler.push(`${navn}: source`);
      if (!/erifiedAt":"\d{4}-\d{2}-\d{2}"/.test(tekst)) mangler.push(`${navn}: verifiedAt`);
    }
    expect(mangler).toEqual([]);
  });
});
