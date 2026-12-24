import { describe, expect, it } from "vitest";
import { aeldrecheckSideTekst, folkepensionSideTekst } from "./folkepension-tekst";
import { FORELOEBIG_TEKST } from "./satser";

const svar = (faq: { question: string; answer: string }[], start: string) =>
  faq.find((f) => f.question.startsWith(start))?.answer ?? "";

describe("foreløbig-markering på /aeldrecheck", () => {
  const t = aeldrecheckSideTekst(2027);

  it("viser helbredstillæggets offentliggjorte formuegrænse for 2027 uden markering", () => {
    expect(svar(t.faqItems, "Hvad er helbredstillæg?")).toContain("111.100 kr.");
    expect(svar(t.faqItems, "Hvad er helbredstillæg?")).not.toContain(FORELOEBIG_TEKST);
  });

  it("markerer ikke ældrecheckens offentliggjorte beløb", () => {
    expect(svar(t.faqItems, "Hvor meget er ældrechecken")).not.toContain(FORELOEBIG_TEKST);
    expect(svar(t.faqItems, "Hvad er formuegrænsen")).not.toContain(FORELOEBIG_TEKST);
    expect(t.metaDescription).not.toContain(FORELOEBIG_TEKST);
  });

  it("2026 har ingen markering", () => {
    expect(svar(aeldrecheckSideTekst(2026).faqItems, "Hvad er helbredstillæg?")).not.toContain(FORELOEBIG_TEKST);
  });
});

describe("FAQ på /folkepension", () => {
  const t = folkepensionSideTekst(2027);

  it("svarer på udbetalingen uden regneeksempel", () => {
    expect(svar(t.faqItems, "Hvornår bliver folkepensionen udbetalt?")).not.toContain("Et eksempel");
  });

  it("har regneeksemplet under modregningen", () => {
    expect(svar(t.faqItems, "Hvad sætter pensionstillægget ned?")).toContain("Et eksempel: med 150.000 kr.");
  });

  it("markerer ikke folkepensionen som foreløbig i 2027", () => {
    expect(svar(t.faqItems, "Hvad får jeg i folkepension")).not.toContain(FORELOEBIG_TEKST);
  });
});
