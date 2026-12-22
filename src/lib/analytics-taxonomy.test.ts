import { describe, expect, it } from "vitest";
import {
  EVENT_SCHEMA,
  cleanEventData,
  cleanPath,
  isCleanEvent,
} from "./analytics-taxonomy";
import { bucketAge, bucketAmount, bucketSeconds } from "./analytics-buckets";

/** Something a visitor could type: a salary, a CPR-like run, a weight. */
const RAW_NUMBERS = [
  523417, 47.5, 0.8, "523417", "523.417", "12,5", "4 000", "0101901234",
  // A raw number inside an id, and a raw number dressed up as an interval.
  "loen 523417", "loen-523417", "523417-523417",
];

describe("bucket helpers", () => {
  it("puts amounts in fixed intervals", () => {
    expect(bucketAmount(523417, 100000)).toBe("500000-599999");
    expect(bucketAmount(99999, 100000)).toBe("0-99999");
    expect(bucketAmount(100000, 100000)).toBe("100000-199999");
    expect(bucketAmount(1999999, 100000)).toBe("1900000-1999999");
    expect(bucketAmount(2000000, 100000)).toBe("2000000+");
    expect(bucketAmount(-1, 100000)).toBeUndefined();
    expect(bucketAmount(Number.NaN, 100000)).toBeUndefined();
  });

  it("puts ages in 10-year intervals", () => {
    expect(bucketAge(34)).toBe("30-39");
    expect(bucketAge(40)).toBe("40-49");
    expect(bucketAge(9)).toBe("0-9");
    expect(bucketAge(95)).toBe("90+");
  });

  it("puts durations in coarse second intervals", () => {
    expect(bucketSeconds(0)).toBe("0-4");
    expect(bucketSeconds(4999)).toBe("0-4");
    expect(bucketSeconds(5000)).toBe("5-9");
    expect(bucketSeconds(29000)).toBe("10-29");
    expect(bucketSeconds(61000)).toBe("60-119");
    expect(bucketSeconds(299999)).toBe("120-299");
    expect(bucketSeconds(3600000)).toBe("300+");
  });
});

describe("cleanEventData", () => {
  it("drops events outside the taxonomy", () => {
    expect(cleanEventData("noget_nyt", { a: "b" })).toBeNull();
  });

  it("drops properties the event does not declare", () => {
    expect(cleanEventData("nulstil", { side: "/bmi", loen: "x" })).toEqual({ side: "/bmi" });
  });

  it("keeps interval strings and drops raw numbers on interval properties", () => {
    expect(cleanEventData("beregning_udført", { loen_spand: "500000-599999" })).toEqual({ loen_spand: "500000-599999" });
    expect(cleanEventData("beregning_udført", { loen_spand: "2000000+" })).toEqual({ loen_spand: "2000000+" });
    expect(cleanEventData("beregning_udført", { loen_spand: 523417 })).toEqual({});
    expect(cleanEventData("beregning_udført", { loen_spand: "523417" })).toEqual({});
  });

  it("never accepts a number-like value as an identifier", () => {
    expect(cleanEventData("foerste_interaktion", { felt: "bruttoloen" })).toEqual({ felt: "bruttoloen" });
    for (const raw of RAW_NUMBERS) expect(cleanEventData("foerste_interaktion", { felt: raw })).toEqual({});
    expect(cleanEventData("foerste_interaktion", { felt: "a@b.dk" })).toEqual({});
  });

  it("only accepts intervals whose low end is below the high end", () => {
    expect(cleanEventData("beregning_udført", { tid_s: "0-4" })).toEqual({ tid_s: "0-4" });
    expect(cleanEventData("beregning_udført", { tid_s: "41-41" })).toEqual({});
    expect(cleanEventData("beregning_udført", { tid_s: "9-5" })).toEqual({});
  });

  it("keeps ids with a short number, such as a year", () => {
    expect(cleanEventData("ad_clicked", { placering: "skat-2026" })).toEqual({ placering: "skat-2026" });
  });

  it("caps counts and rejects fractions", () => {
    expect(cleanEventData("beregning_opsummering", { genberegninger: 3 })).toEqual({ genberegninger: 3 });
    expect(cleanEventData("beregning_opsummering", { genberegninger: 523417 })).toEqual({ genberegninger: "20+" });
    expect(cleanEventData("beregning_opsummering", { genberegninger: 2.5 })).toEqual({});
  });

  it("strips query, hash and long digit runs from paths", () => {
    expect(cleanPath("/bmi?vaegt=82#s=abc")).toBe("/bmi");
    expect(cleanPath("/kontakt/0101901234")).toBe("/kontakt/_");
    expect(cleanPath("/dage-til/2027")).toBe("/dage-til/2027");
    expect(cleanPath("https://x.dk/a")).toBeUndefined();
  });

  it("only accepts declared enum values", () => {
    expect(cleanEventData("scroll_depth", { depth: 50 })).toEqual({ depth: 50 });
    expect(cleanEventData("scroll_depth", { depth: 51 })).toEqual({});
    expect(cleanEventData("tema_skiftet", { tema: "dark" })).toEqual({ tema: "dark" });
    expect(cleanEventData("tema_skiftet", { tema: "pink" })).toEqual({});
  });
});

describe("the taxonomy as a whole", () => {
  const events = Object.entries(EVENT_SCHEMA) as [string, Record<string, unknown>][];

  it("lets no raw number through on any property of any event", () => {
    for (const [event, props] of events) {
      for (const prop of Object.keys(props)) {
        for (const raw of RAW_NUMBERS) {
          const out = cleanEventData(event, { [prop]: raw }) ?? {};
          // A count may turn into "20+"; nothing may pass through as typed.
          expect(out[prop], `${event}.${prop} accepted ${raw}`).not.toBe(raw);
          if (typeof out[prop] === "string") expect(out[prop]).not.toContain(String(raw));
        }
      }
    }
  });

  it("isCleanEvent flags payloads that carry an unbucketed number", () => {
    expect(isCleanEvent("beregning_udført", { side: "/loen-efter-skat", loen_spand: "400000-499999" })).toBe(true);
    expect(isCleanEvent("beregning_udført", { side: "/loen-efter-skat", loen_spand: 480000 })).toBe(false);
    expect(isCleanEvent("beregning_udført", { side: "/loen-efter-skat", loen: 480000 })).toBe(false);
    expect(isCleanEvent("ukendt", {})).toBe(false);
  });
});
