import Link from "next/link";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { generatePageMetadata } from "@/lib/page-helpers";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { beregnBefordringsfradrag } from "@/lib/befordringsfradrag";
import { formatNumber } from "@/lib/format";
import { getPageData } from "@/lib/page-data";
import { BilforsikringAffiliate } from "@/components/AffiliateBox";
import { satserFor } from "@/lib/satser";
import AfstandsBeregner from "@/components/AfstandsBeregner";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import RegnVidere from "@/components/RegnVidere";
import { PopularRail } from "@/components/shell/PopularRail";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { ruteCacheSætning } from "@/lib/rute-cache";

const SLUG = "afstand-mellem-adresser";

/** Working days in the table; the start value in the calculator on /befordringsfradrag. */
const ARBEJDSDAGE = 225;

const heltal = (n: number) => formatNumber(n, "da", { maximumFractionDigits: 0 });

/** One-way distances as yearly driving and ordinary deduction, without bridge, outlying-area or low-income extras. */
const AFSTANDE = [10, 20, 30, 50, 75, 100].map((km) => ({
  km,
  turRetur: km * 2,
  kmPrAar: km * 2 * ARBEJDSDAGE,
  fradrag:
    beregnBefordringsfradrag({
      kmPerDag: km * 2,
      arbejdsdagePerAar: ARBEJDSDAGE,
      yderkommune: false,
      broStorebaeltTureAar: 0,
      broOeresundTureAar: 0,
      broOffentlig: false,
      indkomstFørAms: 0,
      aar: AKTIVT_AAR,
    })?.almFradragPerAar ?? 0,
}));

export async function generateMetadata() {
  return generatePageMetadata(SLUG);
}

export default async function AfstandMellemAdresserPage() {
  const domainConfig = await getCurrentDomainConfig();
  const locale = domainConfig.locale;
  const pageData = getPageData(SLUG, locale) || getPageData(SLUG, "da")!;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/${SLUG}`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: pageData.title, href: `/${SLUG}` },
            ]}
          />
        }
        title={pageData.title}
        intro="Vælg to adresser, så får du kørselsafstanden i km, én vej og tur/retur."
        rail={<PopularRail locale={locale} currentHref={`/${SLUG}`} />}
        next={[
          { href: "/befordringsfradrag", title: "Kørselsfradrag", description: "Læg afstanden ind og se dit fradrag" },
          { href: "/braendstof", title: "Brændstofberegner", description: "Hvad koster turen i benzin, diesel eller strøm?" },
          { href: "/rejsebudget", title: "Rejsebudget", description: "Planlæg turen efter hvor langt der faktisk er" },
        ]}
        content={
          locale === "da" ? (
            <>
              <RegnVidere current="/afstand-mellem-adresser" />
              {/* The page ranks first with this short text visible, so it stays open. */}
              <ContentSection title="Sådan finder du afstanden mellem to adresser" defaultOpen>
                <ol>
                  <li>
                    <strong>Skriv vejadressen</strong> i feltet «Fra-adresse» og vælg den rigtige adresse
                    på listen — husnummeret skal med, ellers ved værktøjet ikke hvilken bygning du
                    mener.
                  </li>
                  <li>
                    <strong>Gør det samme i «Til-adresse».</strong> Feltet tilbyder de samme adresser,
                    uanset om du vil finde vej til arbejde, sommerhus, læge eller familien.
                  </li>
                  <li>
                    <strong>Vi spørger en kortberegner</strong> om den korteste bilrute mellem de to
                    punkter og viser afstanden i km — både én vej og tur/retur.
                  </li>
                </ol>
                <p>
                  Adresserne slås op hos <strong>Adressevælger fra Klimadatastyrelsen</strong>, og ruten
                  hentes fra en OpenStreetMap-baseret ruteberegner. Vi gemmer ikke dine adresser.
                  {" "}
                  {ruteCacheSætning()} Der skal ikke logges ind for at bruge værktøjet.
                </p>
              </ContentSection>

              <ContentSection title="Kørselsafstand er ikke luftlinje" defaultOpen>
                <p>
                  Luftlinjen mellem to adresser er næsten altid kortere end vejen — den går gennem
                  huse, skove og marker. <strong>Kørselsafstanden</strong> er den vej, bilen faktisk kan
                  køre, og det er den, du skal bruge, når afstanden skal ind i et fradrag eller i et
                  budget. Derfor spørger vi en kortberegner i stedet for at regne på to koordinater.
                </p>
                <p>
                  Krydser ruten vand, får du to tal: den korte rute uden færge og den med. Vælg den med
                  færge, hvis du faktisk skal med en færge — ellers får du et for lavt tal.
                </p>
              </ContentSection>

              <ContentSection title="Hvad du kan bruge afstanden til" defaultOpen>
                <ul>
                  <li>
                    <Link href="/befordringsfradrag">Kørselsfradraget</Link> — beregneren bruger præcis
                    samme afstand, så du kan lægge den videre ind i dit fradrag.
                  </li>
                  <li>
                    <Link href="/bil">Bilens omkostninger</Link> — hold afstand mellem hverdag og
                    ferietur ved at sammenligne dem med årets andre kørsel.
                  </li>
                  <li>
                    <Link href="/rejsebudget">Rejsebudgettet</Link> — planlæg turen efter hvor langt der
                    faktisk er.
                  </li>
                  <li>
                    <Link href="/fart">Fartberegneren</Link> — find køretiden ud fra afstanden og din
                    gennemsnitsfart.
                  </li>
                  <li>
                    <Link href="/del-regning">Del regningen</Link> — fordel udgifterne til benzin og
                    broer mellem dem, der kører med.
                  </li>
                  <li>
                    <Link href="/tidsberegner">Tidsberegneren</Link> — regn ud, hvad klokken er ved
                    ankomst, eller hvor lang tid turen tager mellem to klokkeslæt.
                  </li>
                </ul>
                <h3>Fra afstand til årlig kørsel og fradrag i {AKTIVT_AAR}</h3>
                {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
                <div className="mb-scroll-x" role="region" aria-label="Tabel" tabIndex={0}>
                  <table>
                    <thead>
                      <tr>
                        <th>Én vej</th>
                        <th>Tur/retur</th>
                        <th>Kørsel pr. år</th>
                        <th>Fradrag pr. år</th>
                      </tr>
                    </thead>
                    <tbody>
                      {AFSTANDE.map((r) => (
                        <tr key={r.km}>
                          <td>{`${r.km} km`}</td>
                          <td>{`${r.turRetur} km`}</td>
                          <td>{`${heltal(r.kmPrAar)} km`}</td>
                          <td>{`${heltal(r.fradrag)} kr.`}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p>
                  Tabellen regner med {ARBEJDSDAGE} arbejdsdage og de almindelige satser. De første{" "}
                  {satserFor(AKTIVT_AAR).skat.koerselBundgraense} km om dagen giver ikke fradrag. Brofradrag, yderkommunesats og ekstra fradrag ved lav
                  indkomst er ikke med. Fradraget er det beløb, du trækker fra i indkomsten, ikke det
                  du sparer i skat.
                </p>
              </ContentSection>

              <BilforsikringAffiliate className="my-8" />

              <FaqSection items={pageData.faqItems} />
              <RelatedCalculators current={`/${SLUG}`} />
            </>
          ) : (
            <RelatedCalculators current={`/${SLUG}`} />
          )
        }
        sources={{
          items: [
            { label: "Adressevælger, Klimadatastyrelsen (adresser)", url: "https://dataforsyningen.dk/" },
            { label: "OpenStreetMap-bidragydere (kortdata, ODbL)", url: "https://www.openstreetmap.org/copyright" },
          ],
        }}
      >
        <AfstandsBeregner />
      </CalculatorShell>
    </>
  );
}
