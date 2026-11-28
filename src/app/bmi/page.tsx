import dynamic from "next/dynamic";
import Link from "next/link";
const BMIBeregner = dynamic(() => import("@/components/BMIBeregner"));
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import FAQ from "@/components/FAQ";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelateredeArtikler from "@/components/RelateredeArtikler";
import {
  CalculatorSchema,
  FAQSchema,
} from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import Sidebar from "@/components/Sidebar";
import { AffiliateBox } from "@/components/AffiliateBox";
import { partnerAdsLink } from "@/lib/partner-ads";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";

export async function generateMetadata() {
  return generatePageMetadata("bmi");
}

export default async function BMIPage() {
  const locale = await getLocale();
  // Awaited calls, not <Async /> elements, so the page also renders in tests.
  if (locale === "da") return DanishBmiPage();
  return LegacyBmiPage();
}

const DA_BMI_PROSE = (
  <>
    <p>
      BMI står for <strong>Body Mass Index</strong> og er et tal, der bruges til at vurdere, om din vægt er
      passende i forhold til din højde. BMI beregnes ved at dividere din <strong>vægt i kilogram</strong> med din{" "}
      <strong>højde i meter</strong> i anden potens. Formlen justeres ikke for alder.
    </p>
    <p>
      <strong>Formlen er:</strong> BMI = vægt (kg) / højde² (m)
    </p>
  </>
);

/** Danish page on the new shell (see docs/design-system.md). */
async function DanishBmiPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("bmi", "da")!;
  const skala: Array<[string, string]> = [
    ["Under 18,5", "Undervægt"],
    ["18,5 - 24,9", "Normalvægt"],
    ["25,0 - 29,9", "Overvægt"],
    ["30,0 - 34,9", "Fedme klasse I"],
    ["35,0 - 39,9", "Fedme klasse II"],
    ["40+", "Fedme klasse III (svær fedme)"],
  ];

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/bmi`}
        category={pageData.schemaCategory}
        siteName={domainConfig.siteName}
        currency={domainConfig.currency}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, href: "/bmi" }]} />
        }
        title={pageData.title}
        intro="Skriv vægt og højde. Du får dit BMI og kategorien på WHO's skala for voksne."
        rail={<Sidebar currentHref="/bmi" />}
        next={[
          { href: "/kalorier", title: "Kalorieberegner", description: "Se hvor mange kalorier du forbrænder om dagen" },
          { href: "/idealvaegt", title: "Idealvægt", description: "Find et vægtinterval, der passer til din højde" },
          { href: "/vaegttab", title: "Vægttab", description: "Beregn det kalorieunderskud, et vægttab kræver" },
        ]}
        content={
          <>
            <ContentSection title="Hvad er BMI for voksne?">
              {DA_BMI_PROSE}
              <h3>BMI-skala for voksne ifølge WHO</h3>
              <ResponsiveTable
                caption="WHO's BMI-kategorier for voksne"
                hideCaption
                columns={[
                  { key: "bmi", header: "BMI" },
                  { key: "kategori", header: "Kategori" },
                ]}
                rows={skala.map(([bmi, kategori]) => ({ bmi, kategori }))}
              />
              <p className="mt-4">
                WHO's grænser gælder for voksne over 18 år og er de samme for mænd og kvinder.
              </p>
            </ContentSection>

            <ContentSection title="BMI for børn?">
              <p>
                Dette værktøj er en BMI-beregner for voksne. Det bruger kun vægt og højde og beregner ikke børns
                percentil. Til børn skal BMI vurderes med alders- og kønsspecifikke percentiltabeller.
              </p>
              <p>
                <Link href="/blog/bmi-for-boern-saadan-tjekker-du">Læs om BMI for børn og se percentiltabeller</Link>
              </p>
            </ContentSection>

            <ContentSection title="Er BMI en pålidelig måling?">
              <p>BMI er et nyttigt screeningsværktøj, men det har begrænsninger:</p>
              <ul>
                <li>
                  <strong>Muskelmasse:</strong> Meget muskuløse personer kan have højt BMI uden at være overvægtige
                </li>
                <li>
                  <strong>Alder:</strong> BMI-formlen justeres ikke for alder. Ældre voksne kan have lavere muskelmasse,
                  hvilket påvirker BMI
                </li>
                <li>
                  <strong>Fedtfordeling:</strong> BMI fortæller ikke hvor fedtet sidder (mavefedme er mere risikabelt)
                </li>
                <li>
                  <strong>Køn:</strong> Køn indgår ikke i BMI-formlen. Værktøjet viser WHR som et råt forholdstal uden
                  kønsjustering
                </li>
              </ul>
              <h3>Andre vigtige sundhedsmål</h3>
              <p>
                Ud over BMI kan disse målinger give et <strong>bedre billede af din sundhed</strong>:
              </p>
              <ul>
                <li>
                  <strong>Taljemål:</strong> Under 94 cm for mænd, under 80 cm for kvinder
                </li>
                <li>
                  <strong>Talje-hofte-ratio:</strong> Værktøjet viser WHR som et råt forholdstal uden kønsjustering.
                  Værdien erstatter ikke en samlet vurdering fra en læge
                </li>
                <li>
                  <strong>Fedtprocent:</strong> Måles med specialudstyr
                </li>
                <li>
                  <strong>Blodtryk og kolesterol:</strong> Vigtige for hjertesundhed
                </li>
              </ul>
              <p>
                <strong>Vigtigt:</strong> Denne beregner er kun til informationsformål og erstatter ikke professionel
                medicinsk rådgivning. Konsulter altid en læge ved bekymringer om din vægt eller sundhed.
              </p>
            </ContentSection>

            <FaqSection items={pageData.faqItems} />

            <div className="mt-8 space-y-6">
              <AffiliateBox
                placement="sundhed"
                title="Sundhed & velvære"
                subtitle="Vitaminer, kosttilskud og vægttab"
                links={[{ name: "Med24", description: "Danmarks apotek på nettet — vitaminer, kosttilskud og produkter til vægttab.", url: partnerAdsLink("42807"), cta: "Se produkter hos Med24", highlight: true }]}
              />
              <AffiliateBox
                placement="sundhedsforsikring"
                title="Sundhedsforsikring"
                subtitle="Hurtig behandling uden ventetid"
                links={[{ name: "Findforsikring.dk", description: "Sammenlign sundhedsforsikringer og få hurtig adgang til behandling, fysioterapi og speciallæge uden lange ventelister.", url: partnerAdsLink("60068"), cta: "Sammenlign sundhedsforsikring", highlight: true }]}
              />
            </div>
            <RelatedCalculators current="/bmi" />
            <RelateredeArtikler current="/bmi" locale="da" />
          </>
        }
        sources={{
          items: [
            { label: "WHO: Obesity and overweight (BMI-kategorier for voksne)", url: "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight" },
          ],
        }}
      >
        <BMIBeregner shell />
      </CalculatorShell>
    </>
  );
}

/** The Swedish page, unchanged (the Swedish locale is frozen). */
async function LegacyBmiPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("bmi", locale) || getPageData("bmi", "da")!;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Main Content - Left Column */}
      <div className="flex-1 min-w-0">
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/bmi`}
        category={pageData.schemaCategory}
        siteName={domainConfig.siteName}
        currency={domainConfig.currency}
      />
      <FAQSchema items={pageData.faqItems} />
      <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, href: "/bmi" }]} />

      <h1 className="text-3xl font-bold mb-2">{pageData.title}</h1>
      <p className="text-gray-600 mb-8">
        {pageData.description}
      </p>

      <BMIBeregner />

      {locale === "da" && (
        <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-5 dark:border-blue-800 dark:bg-blue-900/20">
          <h2 className="text-lg font-semibold text-blue-950 dark:text-blue-100">BMI for børn?</h2>
          <p className="mt-2 text-sm text-blue-900 dark:text-blue-100">
            Dette værktøj er en BMI-beregner for voksne. Det bruger kun vægt og højde og
            beregner ikke børns percentil. Til børn skal BMI vurderes med alders- og
            kønsspecifikke percentiltabeller.
          </p>
          <Link
            href="/blog/bmi-for-boern-saadan-tjekker-du"
            className="mt-3 inline-block font-medium text-blue-700 underline hover:text-blue-900 dark:text-blue-200 dark:hover:text-white"
          >
            Læs BMI for børn og se percentiltabeller →
          </Link>
        </div>
      )}

      {locale === "da" && (
      <div className="mt-12 prose max-w-none">
        <h2>Hvad er BMI for voksne?</h2>
        <p>
          BMI står for <strong>Body Mass Index</strong> og er et tal, der bruges
          til at vurdere, om din vægt er passende i forhold til din højde. BMI
          beregnes ved at dividere din <strong>vægt i kilogram</strong> med din <strong>højde i meter</strong> i
          anden potens. Formlen justeres ikke for alder.
        </p>
        <p>
          <strong>Formlen er:</strong> BMI = vægt (kg) / højde² (m)
        </p>

        <h2>BMI-skala for voksne ifølge WHO</h2>
        <p>
          Verdenssundhedsorganisationen (WHO) har defineret følgende BMI-skala
          for voksne:
        </p>
        <ul>
          <li>
            <strong>Under 18,5:</strong> Undervægt
          </li>
          <li>
            <strong>18,5 - 24,9:</strong> Normalvægt
          </li>
          <li>
            <strong>25,0 - 29,9:</strong> Overvægt
          </li>
          <li>
            <strong>30,0 - 34,9:</strong> Fedme klasse I
          </li>
          <li>
            <strong>35,0 - 39,9:</strong> Fedme klasse II
          </li>
          <li>
            <strong>40+:</strong> Fedme klasse III (svær fedme)
          </li>
        </ul>

        <h2>Er BMI en pålidelig måling?</h2>
        <p>BMI er et nyttigt screeningsværktøj, men det har begrænsninger:</p>
        <ul>
          <li>
            <strong>Muskelmasse:</strong> Meget muskuløse personer kan have højt
            BMI uden at være overvægtige
          </li>
          <li>
            <strong>Alder:</strong> BMI-formlen justeres ikke for alder. Ældre voksne
            kan have lavere muskelmasse, hvilket påvirker BMI
          </li>
          <li>
            <strong>Fedtfordeling:</strong> BMI fortæller ikke hvor fedtet
            sidder (mavefedme er mere risikabelt)
          </li>
          <li>
            <strong>Køn:</strong> Køn indgår ikke i BMI-formlen. Værktøjet viser WHR som
            et råt forholdstal uden kønsjustering
          </li>
        </ul>

        <h2>Andre vigtige sundhedsmål</h2>
        <p>
          Ud over BMI kan disse målinger give et <strong>bedre billede af din sundhed</strong>:
        </p>
        <ul>
          <li>
            <strong>Taljemål:</strong> Under 94 cm for mænd, under 80 cm for
            kvinder
          </li>
          <li>
            <strong>Talje-hofte-ratio:</strong> Værktøjet viser WHR som et råt forholdstal
            uden kønsjustering. Værdien erstatter ikke en samlet vurdering fra en læge
          </li>
          <li>
            <strong>Fedtprocent:</strong> Måles med specialudstyr
          </li>
          <li>
            <strong>Blodtryk og kolesterol:</strong> Vigtige for hjertesundhed
          </li>
        </ul>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-500 p-4 my-6 not-prose">
          <p className="font-medium text-yellow-800">Vigtigt</p>
          <p className="text-yellow-700">
            Denne beregner er kun til informationsformål og erstatter ikke
            professionel medicinsk rådgivning. Konsulter altid en læge ved
            bekymringer om din vægt eller sundhed.
          </p>
        </div>
      </div>
      )}

      {locale === "se" && (
      <div className="mt-12 prose max-w-none">
        <h2>Vad är BMI för vuxna?</h2>
        <p>
          BMI står för <strong>Body Mass Index</strong> och är ett tal som används
          för att bedöma om din vikt är rimlig i förhållande till din längd. BMI
          beräknas genom att dividera din <strong>vikt i kilogram</strong> med din <strong>längd i meter</strong> i
          kvadrat. Formeln justeras inte för ålder.
        </p>
        <p>
          <strong>Formeln är:</strong> BMI = vikt (kg) / längd² (m)
        </p>

        <h2>BMI-skala för vuxna enligt WHO</h2>
        <p>
          Världshälsoorganisationen (WHO) har definierat följande BMI-skala
          för vuxna:
        </p>
        <ul>
          <li>
            <strong>Under 18,5:</strong> Undervikt
          </li>
          <li>
            <strong>18,5 - 24,9:</strong> Normalvikt
          </li>
          <li>
            <strong>25,0 - 29,9:</strong> Övervikt
          </li>
          <li>
            <strong>30,0 - 34,9:</strong> Fetma klass I
          </li>
          <li>
            <strong>35,0 - 39,9:</strong> Fetma klass II
          </li>
          <li>
            <strong>40+:</strong> Fetma klass III (svår fetma)
          </li>
        </ul>

        <h2>Är BMI ett tillförlitligt mått?</h2>
        <p>BMI är ett användbart screeningverktyg, men det har begränsningar:</p>
        <ul>
          <li>
            <strong>Muskelmassa:</strong> Mycket muskulösa personer kan ha högt
            BMI utan att vara överviktiga
          </li>
          <li>
            <strong>Ålder:</strong> BMI-formeln justeras inte för ålder. Äldre vuxna
            kan ha lägre muskelmassa, vilket påverkar BMI
          </li>
          <li>
            <strong>Fettfördelning:</strong> BMI säger inte var fettet
            sitter (bukfetma är farligare)
          </li>
          <li>
            <strong>Kön:</strong> Kön ingår inte i BMI-formeln. Verktyget visar WHR som
            ett rått förhållandetal utan könsjustering
          </li>
        </ul>

        <h2>Andra viktiga hälsomått</h2>
        <p>
          Utöver BMI kan dessa mått ge en <strong>bättre bild av din hälsa</strong>:
        </p>
        <ul>
          <li>
            <strong>Midjemått:</strong> Under 94 cm för män, under 80 cm för
            kvinnor
          </li>
          <li>
            <strong>Midja-höft-kvot:</strong> Verktyget visar WHR som ett rått förhållandetal
            utan könsjustering. Värdet ersätter inte en samlad bedömning från läkare
          </li>
          <li>
            <strong>Fettprocent:</strong> Mäts med specialutrustning
          </li>
          <li>
            <strong>Blodtryck och kolesterol:</strong> Viktiga för hjärthälsan
          </li>
        </ul>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-500 p-4 my-6 not-prose">
          <p className="font-medium text-yellow-800">Viktigt</p>
          <p className="text-yellow-700">
            Denna kalkylator är endast avsedd för informationsändamål och ersätter
            inte professionell medicinsk rådgivning. Rådgör alltid med en läkare vid
            oro för din vikt eller hälsa.
          </p>
        </div>
      </div>
      )}

      <FAQ items={pageData.faqItems} />

      <RelatedCalculators current="/bmi" />
      <RelateredeArtikler current="/bmi" locale={locale} />
      </div>

      {/* Sidebar - Right Column (Desktop only) */}
      <Sidebar currentHref="/bmi" />
    </div>
  );
}
