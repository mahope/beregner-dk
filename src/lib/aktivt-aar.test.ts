import { expect, test, vi } from "vitest";
import { getPageData } from "./page-data";

vi.mock("./aktivt-aar", () => ({ AKTIVT_AAR: 2027 }));

test("dagpengesidens metadata, schema og FAQ følger satsåret", () => {
  const page = getPageData("dagpenge", "da")!;
  const faq = page.faqItems.map(({ question, answer }) => `${question} ${answer}`).join(" ");

  expect(page.metaTitle).toContain("2027");
  expect(page.schemaName).toContain("2027");
  expect(page.keywords.join(" ")).toContain("2027");
  expect(faq).toContain("Hvad er maxsatsen for dagpenge i 2027? I 2027");
  expect(faq).toContain("Hvad er dagpengesatsen for nyuddannet i 2027?");
  expect(faq).not.toContain("2026");
});
