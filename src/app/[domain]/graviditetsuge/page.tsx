import Link from "next/link";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getPageData } from "@/lib/page-data";
import GraviditetsugeBeregner from "@/components/GraviditetsugeBeregner";
import FAQ from "@/components/FAQ";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import Sidebar from "@/components/Sidebar";

export async function generateMetadata() {
  return generatePageMetadata("graviditetsuge");
}

export default function GraviditetsugePage() {
  const pageData = getPageData("graviditetsuge", "da");
  if (!pageData) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { name: "Familie", href: "/kategori/familie" },
          { name: pageData.title, href: "/graviditetsuge" },
        ]}
      />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_300px]">
        <main>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{pageData.title}</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">{pageData.description}</p>
          <div className="mt-6">
            <GraviditetsugeBeregner />
          </div>

          <div className="prose mt-12 max-w-none dark:prose-invert">
            <h2>Hvad betyder 12+3 i din journal?</h2>
            <p>
              Tallet før plusset viser hele uger. Tallet efter viser de ekstra dage.
              Står der <strong>12+3</strong>, er du 12 uger og 3 dage henne og dermed i gang
              med din 13. graviditetsuge. Dagen efter 12+6 skifter tallet til 13+0.
            </p>
            <p>
              Skal du til scanning, så markér feltet for en anden dato og vælg dagen for
              aftalen. Så kan du sammenligne resultatet med ugeangivelsen i indkaldelsen.
            </p>
            <h2>Hvilken dato skal du vælge?</h2>
            <ul>
              <li><strong>Termin fra scanning.</strong> Vælg den dato, du har fået på fødestedet.
                Beregneren tæller tilbage fra 40+0 på terminsdagen.</li>
              <li><strong>Sidste menstruation.</strong> Brug den første blødningsdag.
                Beregneren regner 40 uger (280 dage) frem til termin.</li>
              <li><strong>Ægløsning.</strong> Værktøjet lægger 14 dage til tiden siden ægløsning,
                så resultatet følger samme tælling som ved en regelmæssig cyklus på 28 dage.</li>
            </ul>
            <p className="text-sm">
              <a href="https://www.sundhed.dk/borger/patienthaandbogen/graviditet/graviditetsguiden/?uge=40&valg=woman">Patienthåndbogen om termin</a>,{" "}
              <a href="https://praksisjordemoder.dk/viden/graviditet/udvikling/hvor-langt-er-jeg-henne/">Praksisjordemoder om uger og dage</a> og{" "}
              <a href="https://www.regionh.dk/Sundhed/fertilitet-graviditet-og-foedsel/Graviditet-og-foedsel/Sider/default.aspx">Region Hovedstaden om scanninger</a>,
              hentet 20. december 2026.
            </p>

            <h2>De tre trimestre</h2>
            <ul>
              <li>
                <strong>1. trimester (til og med uge 12):</strong> alle organer dannes. Nakkefoldscanning
                tilbydes i uge 11-14.
              </li>
              <li>
                <strong>2. trimester (uge 13-26):</strong> barnet vokser hurtigt, og de fleste kan mærke
                bevægelser. Misdannelsesscanning tilbydes omkring uge 20.
              </li>
              <li>
                <strong>3. trimester (fra uge 27):</strong> barnet modnes. Fra uge 37 regnes det som
                fuldbårent.
              </li>
            </ul>

            <h2>Er ugen præcis?</h2>
            <p>
              Ved uregelmæssig cyklus kan tidspunktet for ægløsning variere. Har du fået
              fastsat termin ved scanning eller på fertilitetsklinikken, så brug den dato.
              Spørg din jordemoder, hvis beregningen afviger fra din journal.
            </p>
            <p>
              Kender du kun din sidste menstruation? Du kan{" "}
              <Link href="/termin">beregne din termin</Link>. Brug derefter{" "}
              <Link href="/barselsplanlaegger">barselsplanlæggeren</Link> til at fordele orloven, og se
              beløbene i <Link href="/barselsdagpenge">barselsdagpenge-beregneren</Link>.
            </p>
          </div>

          <div className="mt-8">
            <FAQ items={pageData.faqItems} />
          </div>
          <CalculatorSchema
            name={pageData.schemaName}
            description={pageData.schemaDescription}
            url="https://minberegner.dk/graviditetsuge"
            category={pageData.schemaCategory}
          />
          <FAQSchema items={pageData.faqItems} />
        </main>
        <aside className="hidden lg:block">
          <Sidebar />
        </aside>
      </div>
      <RelatedCalculators current="/graviditetsuge" />
    </div>
  );
}
