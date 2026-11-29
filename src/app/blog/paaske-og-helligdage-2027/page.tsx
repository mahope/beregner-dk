import type { Metadata } from "next";
import Link from "next/link";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { Artikel2027, BlogSide, type FaqPunkt, KortSvar, RelateredeIndlaeg, RulleTabel } from "@/components/blog/Artikel2027";
import { blog2027Metadata } from "@/components/blog/blog-2027-metadata";
import {
  arbejdsdageIAar,
  BLOG_AAR,
  bevaegeligeHelligdage,
  kortDato,
  datoTekst,
  FORRIGE_AAR,
  friPerioder,
  helligdage,
  inklemteDage,
  tidligereIAaret,
  ugedagOgDato,
} from "@/lib/blog-2027";
import { helligdagAntal, IKKE_OFFICIEL_KILDE } from "@/lib/helligdage";

const SLUG = "paaske-og-helligdage-2027";

export async function generateMetadata(): Promise<Metadata> {
  return blog2027Metadata(SLUG);
}

const raekker = helligdage(BLOG_AAR);
const forrige = new Map(helligdage(FORRIGE_AAR).map((r) => [r.navn, r]));
const antal = helligdagAntal(BLOG_AAR, "da");
const arbejdsdage = arbejdsdageIAar(BLOG_AAR);
const arbejdsdageForrige = arbejdsdageIAar(FORRIGE_AAR);
const inklemte = inklemteDage(BLOG_AAR);
const perioder = friPerioder(BLOG_AAR);
const [{ periode: paaske }] = perioder;

const {
  skaertorsdag,
  langfredag,
  paaskedag: paaskedagNy,
  andenPaaskedag,
  himmelfart,
  pinsedag,
  andenPinsedag,
} = bevaegeligeHelligdage(BLOG_AAR);
const paaskedagGl = bevaegeligeHelligdage(FORRIGE_AAR).paaskedag;
const grundlovsdag = raekker.find((r) => r.navn === "Grundlovsdag");
const juleaften = raekker.find((r) => r.navn === "Juleaftensdag");

const tidligere = tidligereIAaret(paaskedagNy, paaskedagGl);

const inklemteTekst = inklemte.map((d) => ugedagOgDato(d, false)).join(", ");

const faq: FaqPunkt[] = [
  {
    question: `Hvornår er påske ${BLOG_AAR}?`,
    answer: `Påskedag er ${ugedagOgDato(paaskedagNy)}. Skærtorsdag er ${datoTekst(skaertorsdag, false)}, langfredag ${datoTekst(langfredag, false)} og anden påskedag ${datoTekst(andenPaaskedag, false)}.`,
  },
  {
    question: `Hvor mange helligdage er der i ${BLOG_AAR}?`,
    answer: `Der er ${antal.total} officielle helligdage i ${BLOG_AAR}. ${antal.paaHverdag} af dem falder på en hverdag og giver en ekstra fridag, de øvrige ${antal.paaWeekend} ligger i weekenden.`,
  },
  {
    question: `Hvornår er Kristi himmelfart ${BLOG_AAR}?`,
    answer: `Kristi himmelfartsdag er ${ugedagOgDato(himmelfart)}. Den falder altid på en torsdag, så fredagen efter er en inklemt dag, hvor én feriedag giver fire dages fri.`,
  },
  {
    question: `Hvornår er pinse ${BLOG_AAR}?`,
    answer: `Pinsedag er ${ugedagOgDato(pinsedag)}, og anden pinsedag er ${ugedagOgDato(andenPinsedag)}.`,
  },
  {
    question: `Hvilke dage er inklemte i ${BLOG_AAR}?`,
    answer: inklemte.length
      ? `I ${BLOG_AAR} er det ${inklemteTekst}. På de dage giver én feriedag en sammenhængende fri med en helligdag eller weekend på begge sider.`
      : `Der er ingen inklemte arbejdsdage i ${BLOG_AAR}.`,
  },
  {
    question: "Er grundlovsdag en fridag?",
    answer: "Grundlovsdag er ikke en officiel helligdag. Om du har fri, afhænger af din overenskomst eller ansættelseskontrakt. Mange har fri hele dagen eller fra middag.",
  },
];

export default function PaaskeHelligdage2027Page() {
  return (
    <BlogSide>
      <Artikel2027
        slug={SLUG}
        faq={faq}
        kilder={[
          {
            emne: "Grundlovsdag og juleaftensdag er ikke lovfæstede fridage",
            url: IKKE_OFFICIEL_KILDE.source,
            verifiedAt: IKKE_OFFICIEL_KILDE.verifiedAt,
          },
        ]}
      >
        <KortSvar
          titel={`Kort svar: helligdage ${BLOG_AAR}`}
          kolonner={["Helligdag", String(BLOG_AAR), "Ugedag", `Dato i ${FORRIGE_AAR}`]}
          intro={
            <p>
              Påskedag er <strong>{datoTekst(paaskedagNy)}</strong>. Året har {antal.total} officielle helligdage, og{" "}
              {antal.paaHverdag} af dem falder på en hverdag. Datoerne er regnet med samme kalenderlogik som vores{" "}
              helligdagsoversigt.
            </p>
          }
          raekker={raekker.map((r) => ({
            navn: r.officiel ? r.navn : `${r.navn} (ikke officiel)`,
            gammel: kortDato(r.iso),
            ny: r.ugedag,
            aendring: kortDato(forrige.get(r.navn)?.iso),
          }))}
          beregner={{ href: "/helligdage", tekst: "Se helligdagene for i år og næste år", medAar: false }}
        />

        <p className="lead">
          Helligdagene i {BLOG_AAR} falder godt for dem, der vil have lang fri. Her er alle datoer, hvornår påsken
          ligger, de inklemte dage og hvor få feriedage der skal til for at få en hel uges fri. Alle datoer er regnet
          af den samme kalender, som vores <Link href="/helligdage">oversigt over helligdage</Link> og{" "}
          <Link href="/arbejdsdage">arbejdsdagsberegneren</Link> bruger.
        </p>

        <h2>Påske {BLOG_AAR}</h2>
        <p>
          Påskedag er {ugedagOgDato(paaskedagNy)}. Det er {tidligere ? "tidligere" : "senere"} end i {FORRIGE_AAR},
          hvor påskedag var {datoTekst(paaskedagGl)}. Ud over palmesøndag har påsken fire helligdage, og tre af dem
          falder på en hverdag:
        </p>
        <ul>
          <li>Skærtorsdag: {ugedagOgDato(skaertorsdag, false)}</li>
          <li>Langfredag: {ugedagOgDato(langfredag, false)}</li>
          <li>Påskedag: {ugedagOgDato(paaskedagNy, false)}</li>
          <li>Anden påskedag: {ugedagOgDato(andenPaaskedag, false)}</li>
        </ul>
        <p>
          Tager du de {paaske.feriedage} arbejdsdage før skærtorsdag fri, har du fri fra {ugedagOgDato(paaske.fra, false)}{" "}
          til {ugedagOgDato(paaske.til, false)}: <strong>{paaske.dage} dage i træk</strong>. Vil du vide, hvor længe
          der er, så tæl dagene med <Link href="/dage-til/paskedag">nedtællingen til påske</Link>.
        </p>

        <h2>Kristi himmelfart og pinse {BLOG_AAR}</h2>
        <p>
          Kristi himmelfartsdag er {ugedagOgDato(himmelfart)}, altid en torsdag. Pinsedag er{" "}
          {ugedagOgDato(pinsedag, false)}, og anden pinsedag er {ugedagOgDato(andenPinsedag, false)}, så pinsen giver en
          lang weekend uden feriedage.
        </p>

        <h2>Inklemte dage {BLOG_AAR}</h2>
        <p>
          En inklemt dag er en arbejdsdag med en helligdag eller weekend på begge sider. Én feriedag dér giver en
          sammenhængende fri.
        </p>
        {inklemte.length ? (
          <ul>
            {inklemte.map((d) => (
              <li key={d.toISOString()}>{ugedagOgDato(d)}</li>
            ))}
          </ul>
        ) : (
          <p>Der er ingen inklemte arbejdsdage i {BLOG_AAR}.</p>
        )}

        <h2>Mest fri for færrest feriedage</h2>
        <p>
          Tabellen viser, hvor mange feriedage du skal bruge for at have fri hele perioden rundt om de tre store
          helligdagsperioder. Weekender, helligdage, grundlovsdag, juleaftensdag og nytårsaften tæller som fri.
        </p>
        <RulleTabel label={`Fri for få feriedage ${BLOG_AAR}`}>
            <thead>
              <tr>
                <th>Periode</th>
                <th>Fri fra</th>
                <th>Fri til</th>
                <th>Feriedage</th>
                <th>Dage fri i alt</th>
              </tr>
            </thead>
            <tbody>
              {perioder.map(({ navn, periode }) => (
                <tr key={navn}>
                  <td>{navn}</td>
                  <td>{ugedagOgDato(periode.fra)}</td>
                  <td>{ugedagOgDato(periode.til)}</td>
                  <td>{periode.feriedage}</td>
                  <td>{periode.dage}</td>
                </tr>
              ))}
            </tbody>
          </RulleTabel>

        <h2>Grundlovsdag og juleaftensdag</h2>
        <p>
          Grundlovsdag ({grundlovsdag ? `${grundlovsdag.ugedag} ${grundlovsdag.datoTekst}` : ""}) og juleaftensdag (
          {juleaften ? `${juleaften.ugedag} ${juleaften.datoTekst}` : ""}) er ikke officielle helligdage. Mange har fri,
          men retten følger af overenskomsten eller kontrakten, ikke af loven. Vores arbejdsdagsberegner regner dem
          som fridage, fordi de fleste arbejdspladser holder lukket.
        </p>

        <h2>Arbejdsdage i {BLOG_AAR}</h2>
        <p>
          {BLOG_AAR} har {arbejdsdage} arbejdsdage, når weekender, helligdage, grundlovsdag, juleaftensdag og
          nytårsaften er trukket fra. Det er {arbejdsdage === arbejdsdageForrige ? "det samme som" : arbejdsdage > arbejdsdageForrige ? `${arbejdsdage - arbejdsdageForrige} flere end` : `${arbejdsdageForrige - arbejdsdage} færre end`}{" "}
          i {FORRIGE_AAR}. Skal du tælle arbejdsdage mellem to datoer, så brug{" "}
          <Link href="/arbejdsdage">arbejdsdagsberegneren</Link>.
        </p>

        <h2>Typiske fejl</h2>
        <ul>
          <li>
            <strong>At regne store bededag med.</strong> Den er afskaffet som helligdag og er en almindelig
            arbejdsdag.
          </li>
          <li>
            <strong>At regne første maj som helligdag.</strong> Arbejdernes kampdag er ikke en officiel helligdag.
            Fri følger af overenskomsten.
          </li>
          <li>
            <strong>At tælle palmesøndag og påskedag som ekstra fridage.</strong> De er helligdage, men de falder
            altid på en søndag.
          </li>
          <li>
            <strong>At glemme nytårsaften.</strong> Den er ikke en helligdag, men de fleste har fri, og den er derfor
            ikke en arbejdsdag i beregneren.
          </li>
        </ul>
      </Artikel2027>

      <NaesteSkridt
        href="/helligdage"
        handling="Se alle helligdage"
        beskrivelse="Se helligdagene med dato og ugedag, og hvor mange dage der er til den næste."
        sekundaer={{ href: "/arbejdsdage", handling: "Tæl arbejdsdage mellem to datoer" }}
      />
      <RelateredeIndlaeg slug={SLUG} />
    </BlogSide>
  );
}
