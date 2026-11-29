import Link from "next/link";
import LommeregnerBeregner from "@/components/LommeregnerBeregner";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { LOMMEREGNER_FAKTA } from "@/lib/lommeregner";
import { getPageData } from "@/lib/page-data";
import { regn } from "@/lib/page-data-tilfaeldig";
import { generatePageMetadata } from "@/lib/page-helpers";

export async function generateMetadata() {
  return generatePageMetadata("lommeregner");
}

const FUNKTIONER = [
  { tast: "x²", betyder: "Tallet i anden", eksempel: "7²", svar: regn("7^2") },
  { tast: "xʸ", betyder: "Potens", eksempel: "2^10", svar: regn("2^10") },
  { tast: "√", betyder: "Kvadratrod", eksempel: "√144", svar: regn("√144") },
  { tast: "sin, cos, tan", betyder: "Trigonometri (grader eller radianer)", eksempel: "cos(60) i grader", svar: regn("cos(60)") },
  { tast: "log", betyder: "Titalslogaritme", eksempel: "log(100)", svar: regn("log(100)") },
  { tast: "ln", betyder: "Naturlig logaritme", eksempel: "ln(e²)", svar: regn("ln(e^2)") },
  { tast: "π og e", betyder: "Konstanterne pi og Eulers tal", eksempel: "2π", svar: regn("2π") },
];

const GENVEJE = [
  { tast: "0-9 , .", virkning: "Tal og decimalkomma" },
  { tast: "+ − * / ^ %", virkning: "Regnearter, potens og procent" },
  { tast: "( )", virkning: "Parenteser" },
  { tast: "Enter eller =", virkning: "Giver resultatet" },
  { tast: "Backspace", virkning: "Sletter det sidste" },
  { tast: "Esc eller Delete", virkning: "Rydder" },
  { tast: "S, C, T", virkning: "sin, cos og tan" },
  { tast: "L, G, R, P", virkning: "ln, log, kvadratrod og π" },
];

export default async function LommeregnerPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("lommeregner", "da")!;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/lommeregner`}
        category={pageData.schemaCategory}
        siteName={domainConfig.siteName}
        currency={domainConfig.currency}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: pageData.title, href: "/lommeregner" },
            ]}
          />
        }
        title={pageData.title}
        intro="Tryk på tasterne eller skriv med tastaturet. Procent, parenteser og videnskabelige funktioner virker."
        next={[
          { href: "/procent", title: "Procentberegner", description: "Procent af et tal, rabat, stigning og fald" },
          { href: "/brok", title: "Brøkberegner", description: "Forkort brøker og omregn til decimaltal" },
          { href: "/enheder", title: "Enhedsomregner", description: "Omregn længde, vægt og rumfang" },
        ]}
        content={
          <>
            <ContentSection title="Sådan bruger du lommeregneren" defaultOpen>
              <ul>
                <li>Skriv regnestykket, og tryk på = eller Enter. Mens du skriver, står det foreløbige resultat over tallet.</li>
                <li>Tryk på en regneart lige efter et resultat for at regne videre med det. Et tal starter forfra.</li>
                <li>Skift til <strong>Videnskabelig</strong> for sin, cos, tan, log, ln, kvadratrod, potens og parenteser.</li>
                <li>Historikken viser dine udregninger, til du lukker siden. Tryk på en linje for at bruge resultatet igen.</li>
              </ul>
            </ContentSection>

            <ContentSection title="Regnearternes rækkefølge">
              <p>
                Lommeregneren følger den rækkefølge, du kender fra skolen: parenteser først, så potenser, så gange og
                division, og til sidst plus og minus. Lige stærke regnearter regnes fra venstre mod højre.
              </p>
              <ul>
                <li>2 + 3 × 4 = {regn("2+3*4")}, men (2 + 3) × 4 = {regn("(2+3)*4")}</li>
                <li>10 − 4 − 3 = {regn("10-4-3")}, fordi der regnes fra venstre</li>
                <li>2^3^2 = {regn("2^3^2")}, fordi potenser regnes fra højre (2^9)</li>
                <li>−2² = {regn("-2^2")}, men (−2)² = {regn("(-2)^2")}</li>
              </ul>
              <p>
                Et tal lige foran en parentes eller π betyder gange: 2(3 + 4) = {regn("2(3+4)")}. Mangler der
                slutparenteser til sidst, lukker lommeregneren dem for dig.
              </p>
            </ContentSection>

            <ContentSection title="Procent på lommeregneren">
              <p>
                Procenttasten følger samme regel som en almindelig lommeregner og din telefon: efter plus eller minus er
                procenten af tallet før.
              </p>
              <ul>
                <li>200 + 10 % = {regn("200 + 10 %")} (læg 10 % til)</li>
                <li>200 − 25 % = {regn("200 - 25 %")} (træk 25 % fra, fx en rabat)</li>
                <li>200 × 10 % = {regn("200 * 10 %")} (10 % af 200)</li>
                <li>50 % alene = {regn("50 %")}</li>
              </ul>
              <p>
                Pas på, hvis du flytter regnestykket over i et regneark. I Excel og Google Sheets betyder 10 % altid
                0,1, så 200 + 10 % giver dér {regn("200+0,1")} og ikke {regn("200 + 10 %")}. Skal du regne meget med procent, er
                der flere muligheder i <Link href="/procent">procentberegneren</Link>.
              </p>
            </ContentSection>

            <ContentSection title="Hvorfor nogle lommeregnere viser 0,30000000000000004">
              <p>
                Computere gemmer kommatal i totalssystemet med {LOMMEREGNER_FAKTA.doubleBits} binære cifre. Tal som 0,1
                og 0,2 kan ikke skrives præcist dér, på samme måde som 1/3 ikke kan skrives præcist som decimaltal. Lægger
                man dem sammen, bliver resultatet en anelse forkert i 17. decimal, og nogle online lommeregnere viser den
                støj.
              </p>
              <p>
                Denne lommeregner runder resultatet til {LOMMEREGNER_FAKTA.signifikanteCifre} betydende cifre, før det
                vises. Så giver 0,1 + 0,2 = {regn("0,1+0,2")} og 1 − 0,9 = {regn("1-0,9")}. Meget store og meget små tal
                vises med E: 10^20 vises som {regn("10^20")}, hvilket betyder 1 gange 10 i 20.
              </p>
            </ContentSection>

            <ContentSection title="Videnskabelige funktioner">
              <ResponsiveTable
                caption="Funktioner i videnskabelig tilstand med eksempler"
                hideCaption
                columns={[
                  { key: "tast", header: "Tast" },
                  { key: "betyder", header: "Betyder" },
                  { key: "eksempel", header: "Eksempel" },
                  { key: "svar", header: "Giver", align: "right" },
                ]}
                rows={FUNKTIONER}
              />
              <p className="mt-4">
                Vælg <strong>Grader</strong>, når vinklen er målt i grader, fx i en retvinklet trekant. Vælg{" "}
                <strong>Radianer</strong>, når opgaven regner med π. Til trekanter er der også en{" "}
                <Link href="/retvinklet-trekant">beregner for retvinklede trekanter</Link>.
              </p>
            </ContentSection>

            <ContentSection title="Tastaturgenveje">
              <ResponsiveTable
                caption="Tastaturgenveje på lommeregneren"
                hideCaption
                columns={[
                  { key: "tast", header: "Tast" },
                  { key: "virkning", header: "Gør" },
                ]}
                rows={GENVEJE}
              />
            </ContentSection>

            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/lommeregner" />
          </>
        }
        sources={{
          verifiedAt: LOMMEREGNER_FAKTA.verifiedAt,
          items: [...LOMMEREGNER_FAKTA.kilder],
          note: "Lommeregneren regner med JavaScript-tal (IEEE 754, dobbelt præcision) og egen udtryksfortolker uden eval.",
        }}
      >
        <LommeregnerBeregner />
      </CalculatorShell>
    </>
  );
}
