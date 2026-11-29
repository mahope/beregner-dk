import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import ElprisIDag from "@/components/energi/ElprisIDag";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { dkNu, type PriceArea } from "@/lib/energi/elpriser";
import { grundlagFor } from "@/lib/energi/elpris-i-dag-hent";
import { getElprisIDag } from "@/lib/energi/elpris-i-dag-server";
import { datoTekst, ELPRIS_SATSER, elafgiftFor, energinetFor, oereTekst, procentTekst } from "@/lib/energi/elpris-satser";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";

export async function generateMetadata() {
  return generatePageMetadata("elpris-i-dag");
}

const BLOG_ELPRIS = "/blog/elpriser-2026-beregn-dit-forbrug";

function omraadeFraUrl(v: string | string[] | undefined): PriceArea {
  const s = (Array.isArray(v) ? v[0] : v)?.toUpperCase();
  return s === "DK1" ? "DK1" : "DK2";
}

export default async function ElprisIDagPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("elpris-i-dag", "da")!;
  const params = await searchParams;
  // "Now" is taken once on the server and handed to the client, so the
  // first client render matches the HTML.
  const nuIso = new Date().toISOString();
  const idag = dkNu(new Date(nuIso)).date;
  const { data, fraFallback } = await getElprisIDag(idag);

  const s = ELPRIS_SATSER;
  const elafgift = elafgiftFor(idag);
  // Energinet's tariffs are national: quote the ones the prices are computed
  // with (live from DatahubPricelist when it answered), else the rate file.
  const grundlag = data ? grundlagFor(data.omraader.DK1, idag) : null;
  const energinet = grundlag ?? energinetFor(idag);
  const t = s.tarifTimer;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/elpris-i-dag`}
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
              { name: pageData.title, href: "/elpris-i-dag" },
            ]}
          />
        }
        title={pageData.title}
        intro="Spotprisen lige nu og time for time i dag og i morgen, med og uden afgifter."
        next={[
          { href: "/elberegner", title: "Elberegner", description: "Hvad koster dine apparater i strøm om året?" },
          { href: "/elbil-lading", title: "Elbil-lading", description: "Hvad koster en opladning med dagens elpris?" },
          { href: "/solceller", title: "Solceller", description: "Kan solceller betale sig med elprisen nu?" },
        ]}
        content={
          <>
            <ContentSection title="Hvad er med i elprisen?" defaultOpen>
              <p>
                Du betaler mere end spotprisen. Med <strong>Med afgifter og moms</strong> lægger siden disse dele oven i
                spotprisen for hver kWh:
              </p>
              <ul>
                <li>
                  <strong>Spotpris:</strong> prisen fra elbørsen for dit prisområde, fastsat dagen før for hvert kvarter.
                </li>
                <li>
                  <strong>Nettarif:</strong> betaling til netselskabet for at føre strømmen frem. Siden bruger en typisk
                  C-kunde (almindelig husstand) hos N1 i Vestdanmark og Radius i Østdanmark. Du kan slå den fra.
                </li>
                <li>
                  <strong>Energinets tariffer:</strong> nettarif for transmissionsnettet og systemtarif, i alt{" "}
                  {oereTekst(energinet.transmission + energinet.system)} øre pr. kWh i {idag.slice(0, 4)}.
                </li>
                <li>
                  <strong>Elafgift:</strong> {oereTekst(elafgift)} øre pr. kWh. Afgiften er midlertidigt sat ned til EU&apos;s
                  minimum i {s.elafgift[0].fra.slice(0, 4)} og {Number(s.elafgift[0].til.slice(0, 4)) - 1}.
                </li>
                <li>
                  <strong>Moms:</strong> {procentTekst(s.moms)} af det hele.
                </li>
              </ul>
              <p>
                Ikke med: dit elselskabs tillæg pr. kWh, faste abonnementer hos elselskab og netselskab, og rabatter. Dem
                finder du i din elaftale. Vælger du <strong>Kun spotpris</strong>, ser du den rå børspris ekskl. moms, som
                er den pris, mange apps og elselskaber viser.
              </p>
            </ContentSection>
            <ContentSection title="Hvornår kommer morgendagens priser?">
              <p>
                Elbørsen Nord Pool fastsætter priserne for hele næste døgn om formiddagen, og de offentliggøres normalt ca.
                kl. {s.offentliggoerelseTime}. Før det viser siden kun dagens priser og skriver, at morgendagens kommer. Siden
                henter nye priser ca. hvert kvarter og oftere omkring kl. {s.offentliggoerelseTime}, så du ser morgendagens
                priser kort efter, at de er udgivet.
              </p>
            </ContentSection>
            <ContentSection title="Sådan finder du de billigste timer">
              <p>
                Til opvask, vasketøj og opladning af elbil er det sjældent den enkelte billigste time, der tæller, men de
                billigste timer i træk. Siden regner hvert muligt startkvarter igennem fra nu og frem til den sidste kendte
                pris og viser den sammenhængende periode på 1, 2 og 3 timer med den laveste gennemsnitspris. Efter kl.{" "}
                {s.offentliggoerelseTime} går perioden gerne hen over midnat, fordi morgendagens priser så er kendt.
              </p>
              <p>
                Med nettarif er aftenen kl. {t.spidsFra}-{t.spidsTil} næsten altid dyrest, fordi netselskabet tager
                spidslasttarif dér. Om natten kl. {t.lavFra}-{t.lavTil} er nettariffen lavest. Derfor kan den billigste periode skifte,
                når du slår nettariffen til eller fra.
              </p>
              <p>
                Vil du regne på, hvad en opladning koster, så brug <Link href="/elbil-lading">elbil-beregneren</Link>. Vil du
                se, hvad dine apparater koster om året, så brug <Link href="/elberegner">elberegneren</Link>.
              </p>
            </ContentSection>
            <ContentSection title="Sommertid, vintertid og kvarterpriser">
              <p>
                Siden {datoTekst(s.kvarterpriserFra)} handles strøm til næste dag i kvarterer. Timeprisen på siden er
                gennemsnittet af de fire kvarterer, og du kan skifte til visning pr. kvarter. Alle tider er dansk tid. Den
                dag, vi går over til sommertid, har døgnet 23 timer, og når vi går tilbage til vintertid, har det 25 timer med
                to perioder kl. 02. Siden regner med de rigtige tidspunkter, så en periode på 3 timer altid er 3 timer.
              </p>
            </ContentSection>
            <ContentSection title="DK1 og DK2: hvilket prisområde bor du i?">
              <p>
                Danmark er delt i to prisområder ved Storebælt. <strong>DK1</strong> (Vestdanmark) er Jylland og Fyn.{" "}
                <strong>DK2</strong> (Østdanmark) er Sjælland, Lolland-Falster, Møn og Bornholm. Priserne er ofte ens, men de
                kan skille, når forbindelserne til Norge, Sverige og Tyskland er fyldt op. Dit valg gemmes i adressen, så du
                kan gemme siden som bogmærke for dit område.
              </p>
              <p>
                Læs mere om forbrug og elregning i guiden <Link href={BLOG_ELPRIS}>Elpriser 2026: beregn dit forbrug</Link>.
              </p>
            </ContentSection>
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/elpris-i-dag" />
          </>
        }
        sources={{
          verifiedAt: s.verifiedAt,
          note: (
            <p>
              Spotpriser fra Energi Data Service (datasættet DayAheadPrices, 15-minutters priser), som afløste Elspotprices
              fra {datoTekst(s.kvarterpriserFra)}. Nettarif og Energinets tariffer hentes fra DatahubPricelist; svarer den
              ikke, bruges satserne i vores satsfil.
            </p>
          ),
          items: [
            { label: "Energi Data Service: DayAheadPrices", url: s.kilder.dayAhead },
            { label: "Energi Data Service: DatahubPricelist (tariffer)", url: s.kilder.datahubPricelist },
            { label: "Skattestyrelsen: midlertidig nedsættelse af elafgiften i 2026 og 2027", url: s.kilder.elafgift },
            { label: "Energinet: aktuelle tariffer", url: s.kilder.energinetTariffer },
          ],
        }}
      >
        <ElprisIDag data={data} fraFallback={fraFallback} nuIso={nuIso} startOmraade={omraadeFraUrl(params.omraade)} />
      </CalculatorShell>
    </>
  );
}
