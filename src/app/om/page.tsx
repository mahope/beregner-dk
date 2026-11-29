import { ArrowRight, Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { AboutPageSchema } from "@/components/StructuredData";
import { showsCookieConsent } from "@/lib/ads";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import type { DomainConfig } from "@/lib/domain-config";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import { getOmFakta } from "@/lib/om-fakta";
import { OG_IMAGE } from "@/lib/page-helpers";
import { UDGIVER } from "@/lib/udgiver";

/** Danish title and description: under 60 and 155 characters (tested). */
// The title names the site itself, so it is used with `absolute` (no layout suffix).
export function daOmMeta(siteName: string): { title: string; description: string } {
  const title = `Om ${siteName}: hvem står bag, kilder og metode`;
  return {
    title,
    description: `${siteName} drives af ${UDGIVER.firma}, CVR ${UDGIVER.cvr}. Se hvor satserne kommer fra, hvornår de skifter, og hvordan du melder en fejl.`,
  };
}

function daMetadata(dc: DomainConfig): Metadata {
  const { title, description } = daOmMeta(dc.siteName);
  return {
    title: { absolute: title },
    description,
    openGraph: {
      images: OG_IMAGE,
      title,
      description,
      url: `${dc.baseUrl}/om`,
      type: "website",
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: {
      canonical: `${dc.baseUrl}/om`,
    },
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const dc = await getCurrentDomainConfig();
  const locale = await getLocale();
  if (locale === "da") return daMetadata(dc);
  const title = `Om ${dc.siteName}`;
  const desc =
    locale === "se"
      ? `Läs om ${dc.siteName} - gratis beräkningsverktyg online för ekonomi, hälsa och vardag. 100% gratis, ingen inloggning, inga inmatningar sparas i vår databas.`
      : `Læs om ${dc.siteName} - gratis online beregnere til økonomi, sundhed og hverdag. 100% gratis, ingen login, og dine input gemmes ikke i vores database.`;
  return {
    title,
    description: desc,
    openGraph: {
      images: OG_IMAGE,
      title,
      description:
        locale === "se"
          ? `Gratis beräkningsverktyg online från ${dc.siteName}.`
          : `Gratis online beregnere fra ${dc.siteName}.`,
      url: `${dc.baseUrl}/om`,
      type: "website",
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: {
      canonical: `${dc.baseUrl}/om`,
    },
  };
}

const datoFormat = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Copenhagen",
});

function datoDa(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : datoFormat.format(d);
}

/** "a, b og c" */
function opremsning(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} og ${items[items.length - 1]}`;
}

const linkClass = "font-medium text-accent underline underline-offset-2 hover:no-underline";

function Afsnit({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10 scroll-mt-24">
      <h2 id={id} className="text-xl font-semibold leading-snug text-ink sm:text-2xl">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-ink-2">{children}</div>
    </section>
  );
}

/** Term and description rows on hairlines: the ledger look of the result breakdowns. */
function Raekker({ rows, label }: { rows: Array<{ term: ReactNode; text: ReactNode }>; label: string }) {
  return (
    <dl aria-label={label} className="divide-y divide-line border-y border-line">
      {rows.map((row, i) => (
        <div key={i} className="grid gap-1 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
          <dt className="font-semibold text-ink">{row.term}</dt>
          <dd className="min-w-0">{row.text}</dd>
        </div>
      ))}
    </dl>
  );
}

function DaContent({ baseUrl }: { baseUrl: string }) {
  const fakta = getOmFakta();
  const { title, description } = daOmMeta("MinBeregner.dk");
  const annoncerMedSamtykke = showsCookieConsent("da");
  const afsender = `${UDGIVER.firma} v/ ${UDGIVER.ansvarlig}`;
  const mailFejl = `mailto:${UDGIVER.email}?subject=${encodeURIComponent("Fejl i en sats")}`;

  return (
    <article data-om-da="">
      <AboutPageSchema
        url={`${baseUrl}/om`}
        name={title}
        description={description}
        organization={{
          legalName: UDGIVER.firma,
          founder: UDGIVER.ansvarlig,
          taxID: UDGIVER.cvr,
          email: UDGIVER.email,
        }}
      />

      <header>
        <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
          Om MinBeregner.dk
        </h1>
        <p className="mt-2 text-base text-ink-2 sm:text-lg">
          {`Gratis beregnere til skat, løn, ydelser og hverdag. Siden drives af ${afsender}, og satserne er læst i officielle kilder.`}
        </p>
      </header>

      <dl aria-label="MinBeregner.dk i tal" className="mt-6 divide-y divide-line rounded-lg border border-line bg-surface">
        <div className="flex items-baseline justify-between gap-4 px-4 py-3">
          <dt className="text-ink-2">Beregnere på sitet</dt>
          <dd data-fakta="beregnere" className="font-semibold tabular-nums text-ink">
            {fakta.beregnere.toLocaleString("da-DK")}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 px-4 py-3">
          <dt className="text-ink-2">Kildelinks bag satserne</dt>
          <dd data-fakta="kilder" className="font-semibold tabular-nums text-ink">
            {fakta.kilder.toLocaleString("da-DK")}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 px-4 py-3">
          <dt className="text-ink-2">Satser senest kontrolleret</dt>
          <dd data-fakta="kontrolleret" className="whitespace-nowrap font-semibold tabular-nums text-ink">
            <time dateTime={fakta.senestKontrolleret}>{datoDa(fakta.senestKontrolleret)}</time>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 px-4 py-3">
          <dt className="text-ink-2">Satserne gælder for</dt>
          <dd data-fakta="aar" className="font-semibold tabular-nums text-ink">
            {AKTIVT_AAR}
          </dd>
        </div>
      </dl>

      <Afsnit id="hvem" title="Hvem står bag">
        <p>
          {`MinBeregner.dk drives af ${afsender}, CVR ${UDGIVER.cvr}. ${UDGIVER.ansvarlig} er ansvarlig for indholdet.`}{" "}
          Du kan se virksomheden i{" "}
          <a href={UDGIVER.cvrUrl} className={linkClass} target="_blank" rel="noopener noreferrer">
            CVR-registeret
          </a>
          .
        </p>
        <p>
          Sitet er gratis at bruge. Nogle beregnere har links til banker og andre partnere. De er markeret med
          &quot;Annonce&quot;, og vi kan få betaling, hvis du vælger et produkt via linket. Det ændrer ikke, hvordan
          beregningerne regner.
        </p>
      </Afsnit>

      <Afsnit id="metode" title="Sådan bliver tallene til">
        <p>
          Hver sats står ét sted i koden sammen med et link til den officielle side, den er læst på, og datoen for,
          hvornår den sidst blev efterprøvet. Lige nu er det {fakta.kilder.toLocaleString("da-DK")} links fordelt på{" "}
          {fakta.domaener.length} websteder: {opremsning(fakta.domaener)}. Satserne er kontrolleret mellem{" "}
          <time dateTime={fakta.foersteKontrol}>{datoDa(fakta.foersteKontrol)}</time> og{" "}
          <time dateTime={fakta.senestKontrolleret}>{datoDa(fakta.senestKontrolleret)}</time>.
        </p>
        <p>
          Udregningerne er dækket af automatiske tests, som kører ved hver ændring af koden. Flere beregnere viser
          deres kilder og kontroldato nederst under{" "}
          <strong className="font-semibold text-ink">Kilder og senest kontrolleret</strong>.
        </p>
      </Afsnit>

      <Afsnit id="opdateringer" title="Hvornår satserne skifter">
        <p>
          Nye satser lægges ind, når myndighederne har offentliggjort dem. Indtil da regner beregnerne med
          satserne for {AKTIVT_AAR}.
        </p>
        <Raekker
          label="Datoer for nye satser"
          rows={[
            {
              term: "1. januar",
              text: "Skat, fradrag, AM-bidrag og de fleste ydelser får nye satser ved årsskiftet.",
            },
            {
              term: "Første mandag i januar",
              text: "Dagpengesatsen skifter fra årets første mandag, ikke fra 1. januar.",
            },
            {
              term: "1. september",
              text: "Et nyt ferieår begynder. Det styrer, hvornår feriepenge optjenes og bruges.",
            },
            {
              term: "Når en lov ændres",
              text: "Ændres en regel midt i året, kontrollerer vi satserne igen, når ændringen træder i kraft.",
            },
          ]}
        />
      </Afsnit>

      <Afsnit id="begraensninger" title="Det kan en beregner ikke">
        <p>
          Resultaterne er vejledende og ikke rådgivning. De bygger på de tal, du skriver, og på de almindelige regler.
          Din egen sag kan have detaljer, som en beregner ikke kender. Spørg den, der afgør sagen:
        </p>
        <Raekker
          label="Hvem du skal spørge"
          rows={[
            {
              term: "Skat og fradrag",
              text: (
                <>
                  Skattestyrelsen på{" "}
                  <a href="https://skat.dk" className={linkClass} target="_blank" rel="noopener noreferrer">
                    skat.dk
                  </a>
                  , fx om din forskudsopgørelse.
                </>
              ),
            },
            {
              term: "Ydelser",
              text: (
                <>
                  Udbetaling Danmark via{" "}
                  <a href="https://www.borger.dk" className={linkClass} target="_blank" rel="noopener noreferrer">
                    borger.dk
                  </a>{" "}
                  om boligstøtte, børne- og ungeydelse, barsel og folkepension.
                </>
              ),
            },
            { term: "Dagpenge", text: "Din a-kasse." },
            {
              term: "SU",
              text: (
                <>
                  <a href="https://www.su.dk" className={linkClass} target="_blank" rel="noopener noreferrer">
                    su.dk
                  </a>{" "}
                  eller dit uddannelsessted.
                </>
              ),
            },
            { term: "Lån og pension", text: "Din bank, dit realkreditinstitut eller dit pensionsselskab." },
          ]}
        />
      </Afsnit>

      <Afsnit id="privatliv" title="Dit privatliv">
        <p>
          Det, du skriver i en beregner, bliver regnet ud i din browser og gemmes ikke i en database. Der er ingen
          login. Statistikken er cookiefri (Umami) og tæller sidevisninger, ikke personer. Deler du en beregning, står
          dine tal i linket.{" "}
          {annoncerMedSamtykke
            ? "Annoncer fra Google vises kun, hvis du har sagt ja til dem, og du kan ændre dit valg under Cookieindstillinger nederst på siden."
            : "Vi viser ikke annoncer fra Google i dag. Kommer de, vises de kun, hvis du siger ja til dem."}{" "}
          Læs mere i{" "}
          <Link href="/privatlivspolitik" className={linkClass}>
            privatlivspolitikken
          </Link>{" "}
          og{" "}
          <Link href="/cookiepolitik" className={linkClass}>
            cookiepolitikken
          </Link>
          .
        </p>
      </Afsnit>

      <Afsnit id="fejl" title="Fandt du en forkert sats?">
        <p>
          Skriv til <a href={`mailto:${UDGIVER.email}`} className={linkClass}>{UDGIVER.email}</a>. Skriv hvilken side
          det gælder, hvilket tal du mener er forkert, og gerne et link til kilden. Så kan vi tjekke tallet og rette
          det. Forslag til nye beregnere er også velkomne.
        </p>
        <p>
          <a
            href={mailFejl}
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 py-2 font-medium text-on-accent hover:opacity-90"
          >
            <Mail aria-hidden="true" className="size-5 shrink-0" />
            Meld en fejl i en sats
          </a>
        </p>
      </Afsnit>

      <nav aria-labelledby="kategorier" className="mt-10">
        <h2 id="kategorier" className="text-xl font-semibold leading-snug text-ink sm:text-2xl">
          Find en beregner
        </h2>
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {fakta.kategorier.map((k) => (
            <li key={k.slug}>
              <Link
                href={`/kategori/${k.slug}`}
                data-kategori={k.slug}
                className="group flex min-h-12 items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2"
              >
                <span className="min-w-0 flex-1 font-medium text-ink group-hover:underline">{k.name}</span>
                <span className="text-sm tabular-nums text-ink-3">{k.antal} beregnere</span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          <Link href="/" className={linkClass}>
            Se alle {fakta.beregnere.toLocaleString("da-DK")} beregnere på forsiden
          </Link>
        </p>
      </nav>
    </article>
  );
}

function SeContent() {
  return (
    <>
      <h1 className="text-3xl font-bold mb-6">Om Beräknare.se</h1>

      <div className="prose max-w-none">
        <p className="text-lg text-gray-600 mb-8">
          Beräknare.se är Sveriges samling av gratis beräkningsverktyg online för
          ekonomi, hälsa och vardag. Vi gör det enkelt att få överblick över allt
          från din lön till dina elkostnader.
        </p>

        <h2>Vårt uppdrag</h2>
        <p>
          Vi tror att alla ska ha tillgång till användbara verktyg utan att
          behöva betala eller lämna ut personuppgifter. Därför är alla våra beräkningsverktyg:
        </p>
        <ul>
          <li><strong>100% gratis</strong> - inga premiumfunktioner eller dolda avgifter</li>
          <li><strong>Utan inloggning</strong> - du behöver inte skapa ett konto</li>
          <li><strong>Privat</strong> - beräkningarna sker lokalt, och uppgifter sparas inte i vår databas. Query-baserade dellänkar kan skickas när de öppnas; externa delningstjänster mottar länken när du väljer dem</li>
          <li><strong>Uppdaterade</strong> - med de senaste svenska satserna och reglerna</li>
        </ul>

        <h2>Våra beräkningsverktyg</h2>
        <p>Vi erbjuder beräkningsverktyg inom följande kategorier:</p>

        <h3>Ekonomi</h3>
        <ul>
          <li><Link href="/moms">Momsberäknare</Link> - lägg till och dra av 25% moms</li>
          <li><Link href="/procent">Procentberäknare</Link> - beräkna procent</li>
          <li><Link href="/valuta">Valutaomvandlare</Link> - omvandla mellan valutor</li>
        </ul>

        <h3>Bostad och lån</h3>
        <ul>
          <li><Link href="/bolanekalkylator">Bolån</Link> - beräkna bolånekostnad</li>
          <li><Link href="/lanekalkylator">Lånekalkylator</Link> - generell lånekalkylator</li>
          <li><Link href="/billan">Billån</Link> - beräkna billånekostnad</li>
          <li><Link href="/konsumtionslan">Konsumtionslån</Link> - beräkna lånekostnad</li>
          <li><Link href="/rantekalkylator">Ränteberäknare</Link> - beräkna ränta och amortering</li>
          <li><Link href="/sparkalkylator">Sparande</Link> - se ränta-på-ränta-effekten</li>
        </ul>

        <h3>Hälsa</h3>
        <ul>
          <li><Link href="/bmi">BMI-beräknare för vuxna</Link> - kontrollera ditt Body Mass Index</li>
          <li><Link href="/kalorier">Kaloriräknare</Link> - beräkna ditt dagliga kaloribehov</li>
        </ul>

        <h3>Vardag och praktiskt</h3>
        <ul>
          <li><Link href="/elkalkylator">Elberäknare</Link> - se vad dina apparater kostar</li>
          <li><Link href="/bransle">Bränsle</Link> - beräkna transportkostnader</li>
          <li><Link href="/bil">Bil</Link> - beräkna bilens totala kostnader</li>
          <li><Link href="/timpris">Timprisberäknare</Link> - hitta din frilans-timpris</li>
          <li><Link href="/kvadratmeter">Kvadratmeter</Link> - beräkna ytor</li>
          <li><Link href="/datum">Datumberäknare</Link> - beräkna dagar mellan datum</li>
          <li><Link href="/alder">Åldersberäknare</Link> - beräkna din exakta ålder</li>
          <li><Link href="/tidskalkylator">Tidsberäknare</Link> - beräkna tid mellan tidpunkter</li>
          <li><Link href="/tidszon">Tidszonsberäknare</Link> - se klockan i andra länder</li>
        </ul>

        <h2>Noggrannhet och ansvarsfriskrivning</h2>
        <p>
          Våra beräkningsverktyg ger <strong>goda uppskattningar</strong> baserade på officiella
          satser och formler. Dina faktiska belopp kan variera beroende på din specifika situation.
        </p>
        <p>
          Beräkningsverktygen är enbart för <strong>informationsändamål</strong> och ersätter inte
          professionell rådgivning. Vid tveksamheter bör du alltid konsultera de officiella källorna:
        </p>
        <ul>
          <li><a href="https://skatteverket.se" target="_blank" rel="noopener noreferrer">skatteverket.se</a> - för skatteinformation</li>
          <li><a href="https://forsakringskassan.se" target="_blank" rel="noopener noreferrer">forsakringskassan.se</a> - för socialförsäkring</li>
        </ul>

        <h2>Kontakt</h2>
        <p>
          Har du feedback, förslag på nya beräkningsverktyg, eller har du hittat ett
          fel? Vi vill gärna höra från dig!
        </p>
        <p>
          Du kan kontakta oss på:{" "}
          <a href="mailto:kontakt@minberegner.dk">kontakt@minberegner.dk</a>
        </p>

        <h2>Teknisk information</h2>
        <p>
          Beräknare.se är byggt med <strong>modern teknologi</strong> för att säkerställa snabb
          laddning och bra användarupplevelse:
        </p>
        <ul>
          <li>Next.js 15 med React 19</li>
          <li>TypeScript för bättre kodkvalitet</li>
          <li>Tailwind CSS för responsiv design</li>
          <li>Integritetsanpassad analys (Plausible och Umami — inga personuppgifter, inga cookies)</li>
          <li>Beräkningar sker lokalt i din webbläsare; uppgifter sparas inte i vår databas. Query-baserade dellänkar kan skickas när de öppnas och externa delningstjänster mottar länken när du väljer dem</li>
        </ul>
      </div>
    </>
  );
}

export default async function OmPage() {
  const locale = await getLocale();
  const dc = await getCurrentDomainConfig();
  const breadcrumbName = `Om ${dc.siteName}`;

  return (
    <div className="max-w-3xl mx-auto">
      <Breadcrumbs items={[{ name: breadcrumbName, href: "/om" }]} />
      {locale === "se" ? <SeContent /> : <DaContent baseUrl={dc.baseUrl} />}
    </div>
  );
}
