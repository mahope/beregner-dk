import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import Boernepenge2027 from "./Boernepenge2027";

/** Expected values as read on borger.dk and svmn.dk on 22 December 2026. */
describe("Børnepenge 2027", () => {
  const tekst = renderToStaticMarkup(<Boernepenge2027 />);

  test("shows the payment dates, moved to the weekday before a weekend", () => {
    expect(tekst).toContain("20. januar, 20. april, 20. juli og 20. oktober");
    expect(tekst).toContain(
      "20. januar, 19. februar, 19. marts, 20. april, 20. maj, 18. juni, 20. juli, 20. august, 20. september, 20. oktober, 19. november og 20. december",
    );
    expect(tekst).toContain("februar, marts, juni og november");
  });

  test("shows both years' official rates and the difference per year", () => {
    for (const t of ["5.370 kr.", "5.478 kr.", "4.248 kr.", "4.332 kr.", "3.342 kr.", "3.408 kr.", "1.114 kr.", "1.136 kr.", "961.100 kr.", "989.100 kr."]) {
      expect(tekst).toContain(t);
    }
    // 4 × 108, 4 × 84, 4 × 66 and 12 × 22.
    for (const t of ["432 kr.", "336 kr.", "264 kr."]) expect(tekst).toContain(`<td>${t}</td>`);
  });

  test("links the official sources with the date they were read", () => {
    expect(tekst).toContain("https://www.borger.dk/familie-og-boern/familieydelser-oversigt/boerne-ungeydelse");
    expect(tekst).toContain("https://svmn.dk/tal-og-metode/satser/");
    expect(tekst).toContain("læst 22. december 2026");
  });
});
