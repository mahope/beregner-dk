import type { Metadata } from "next";
import Link from "next/link";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { Artikel2027, BlogSide, type FaqPunkt, KortSvar, RelateredeIndlaeg } from "@/components/blog/Artikel2027";
import { blog2027Metadata } from "@/components/blog/blog-2027-metadata";
import {
  AARSSKIFTE,
  BLOG_AAR,
  bruttoFoerAm,
  EKSEMPLER,
  FORRIGE_AAR,
  foreloebig,
  forskelKr,
  GAMLE,
  kr,
  NYE,
  pct,
  retning,
  suEksempel,
} from "@/lib/blog-2027";

const SLUG = "su-2027-satser-og-regler";

export async function generateMetadata(): Promise<Metadata> {
  return blog2027Metadata(SLUG);
}

const su = NYE.su;
const gl = GAMLE.su;
const am = NYE.skat.amBidrag;

const udeboende = suEksempel(BLOG_AAR);
const udeboendeFoer = suEksempel(FORRIGE_AAR);

const fribeloebMaaned = su.freeAllowance.videregaaendeWithSu;
const maksLoenMaaned = bruttoFoerAm(fribeloebMaaned, am);

const faq: FaqPunkt[] = [
  {
    question: `Hvor meget er SU i ${BLOG_AAR}?`,
    answer: `Som udeboende på en videregående uddannelse får du ${kr(su.udeboende)} om måneden før skat i ${BLOG_AAR}. Som hjemmeboende får du ${kr(su.homewardBase)} i grundsats og op til ${kr(su.homewardMaximum)} afhængigt af dine forældres indkomst.`,
  },
  {
    question: `Hvor meget stiger SU'en i ${BLOG_AAR}?`,
    answer: `Udeboende-satsen ${retning(su.udeboende, gl.udeboende)} fra ${kr(gl.udeboende)} til ${kr(su.udeboende)}, altså ${forskelKr(su.udeboende, gl.udeboende)} om måneden. Satserne gælder fra ${AARSSKIFTE}.`,
  },
  {
    question: `Hvad er fribeløbet for SU i ${BLOG_AAR}?`,
    answer: `På en videregående uddannelse er fribeløbet ${kr(fribeloebMaaned)} pr. måned med SU, regnet efter AM-bidrag. Det svarer til en løn på cirka ${kr(maksLoenMaaned)} før AM-bidrag i hver SU-måned.`,
  },
  {
    question: `Hvor meget kan man låne i SU-lån i ${BLOG_AAR}?`,
    answer: `Du kan låne ${kr(su.loan.ordinaryMonthly)} om måneden i almindeligt SU-lån. Er du forsørger, kan du låne ${kr(su.loan.parentMonthly)} ekstra, og i slutfasen af uddannelsen kan du låne ${kr(su.loan.finalMonthly)} om måneden.`,
  },
  {
    question: "Hvad er renten på SU-lån?",
    answer: `Mens du studerer, er renten ${pct(su.loan.duringStudyRate)} om året. Efter studiet følger renten diskontoen plus et tillæg, i dag ${pct(su.loan.afterGraduationRate)}${foreloebig("su.loan.afterGraduationRate")}.`,
  },
  {
    question: "Betaler man skat af SU?",
    answer: "Ja. SU er skattepligtig indkomst, men der betales ikke AM-bidrag af den. Bruger du ikke hele dit personfradrag, kan du få SU'en udbetalt med lav eller ingen skat.",
  },
];

export default function Su2027Page() {
  return (
    <BlogSide>
      <Artikel2027
        slug={SLUG}
        faq={faq}
        kilder={[
          { emne: `SU-satser ${BLOG_AAR}`, url: su.sources.udeboendeVideregaaende, verifiedAt: su.verifiedAt },
          { emne: "Fribeløb", url: su.sources.freeAllowance, verifiedAt: su.verifiedAt },
          { emne: "SU-lån", url: su.sources.loan, verifiedAt: su.verifiedAt },
          { emne: "Rente på SU-lån", url: su.sources.loanInterest, verifiedAt: su.loan.afterGraduationRateVerifiedAt },
        ]}
      >
        <KortSvar
          titel={`Kort svar: SU ${BLOG_AAR}`}
          foreloebigeFelter={["su.loan.afterGraduationRate"]}
          intro={
            <p>
              Fra {AARSSKIFTE} {retning(su.udeboende, gl.udeboende)} SU&apos;en til <strong>{kr(su.udeboende)}</strong>{" "}
              om måneden for udeboende på en videregående uddannelse. Alle beløb er pr. måned før skat.
            </p>
          }
          raekker={[
            { navn: "Udeboende", gammel: kr(gl.udeboende), ny: kr(su.udeboende), aendring: forskelKr(su.udeboende, gl.udeboende) },
            {
              navn: "Hjemmeboende, grundsats",
              gammel: kr(gl.homewardBase),
              ny: kr(su.homewardBase),
              aendring: forskelKr(su.homewardBase, gl.homewardBase),
            },
            {
              navn: "Hjemmeboende, højst",
              gammel: kr(gl.homewardMaximum),
              ny: kr(su.homewardMaximum),
              aendring: forskelKr(su.homewardMaximum, gl.homewardMaximum),
            },
            {
              navn: "Fribeløb med SU, videregående",
              gammel: kr(gl.freeAllowance.videregaaendeWithSu),
              ny: kr(su.freeAllowance.videregaaendeWithSu),
              aendring: forskelKr(su.freeAllowance.videregaaendeWithSu, gl.freeAllowance.videregaaendeWithSu),
            },
            {
              navn: "SU-lån",
              gammel: kr(gl.loan.ordinaryMonthly),
              ny: kr(su.loan.ordinaryMonthly),
              aendring: forskelKr(su.loan.ordinaryMonthly, gl.loan.ordinaryMonthly),
            },
            {
              navn: "Forsørgertillæg",
              gammel: kr(gl.singleParentSupplement),
              ny: kr(su.singleParentSupplement),
              aendring: forskelKr(su.singleParentSupplement, gl.singleParentSupplement),
            },
          ]}
          beregner={{ href: "/su", tekst: `Beregn din SU og dit fribeløb med ${BLOG_AAR}-satserne` }}
        />

        <p className="lead">
          SU&apos;en stiger igen i {BLOG_AAR}. Her er satserne for udeboende og hjemmeboende, hvor meget du må tjene ved
          siden af, og hvad du kan låne oveni. Tallene er de samme, som vores <Link href="/su">SU-beregner</Link> bruger.
        </p>

        <h2>SU-satser {BLOG_AAR} for videregående uddannelser</h2>
        <p>
          Bor du ikke hos dine forældre, får du udeboende-satsen på {kr(su.udeboende)} om måneden. Bor du hjemme, får du
          grundsatsen på {kr(su.homewardBase)} og et tillæg efter dine forældres indkomst, så du højst får{" "}
          {kr(su.homewardMaximum)}.
        </p>
        <p>
          Tillægget til hjemmeboende er fuldt, når forældrenes samlede indkomst er højst{" "}
          {kr(su.parentalIncome.maxSupplementAtOrBelow)}, og det er væk ved {kr(su.parentalIncome.noSupplementAtOrAbove)}.
          Indkomsten er fra {su.parentalIncomeYear}, og grænsen sættes ned med {kr(su.parentalIncome.siblingUnder18Deduction)}{" "}
          for hver mindreårig søskende.
        </p>
        <p>
          Er du forsørger, får du et tillæg på {kr(su.singleParentSupplement)} om måneden som enlig, eller{" "}
          {kr(su.singleParentSupplementSharedHome)}, hvis I er to forsørgere i hjemmet.
        </p>

        <h2>Fribeløb {BLOG_AAR}: så meget må du tjene</h2>
        <p>
          Fribeløbet er {kr(fribeloebMaaned)} pr. måned, du får SU, og {kr(su.freeAllowance.enrolledWithoutSu)} pr. måned,
          du er indskrevet uden SU. Det regnes efter AM-bidrag, så du kan tjene cirka {kr(maksLoenMaaned)} før AM-bidrag i
          hver SU-måned. Fribeløbet gøres op for hele året, så en travl sommer kan opvejes af måneder med mindre arbejde.
        </p>
        <p>
          Tjener du {kr(EKSEMPLER.su.loenPrMaaned)} om måneden hele året, er din løn efter AM-bidrag{" "}
          {kr(udeboende.annualWorkIncomeAfterAM)} om året. Dit fribeløb er {kr(udeboende.annualFreeAllowance)}, så du
          har {kr(udeboende.tilbage)} tilbage, før du skal betale SU tilbage. I {FORRIGE_AAR} var fribeløbet for det
          samme år {kr(udeboendeFoer.annualFreeAllowance)}.
        </p>

        <h2>SU-lån {BLOG_AAR}</h2>
        <ul>
          <li>Almindeligt SU-lån: {kr(su.loan.ordinaryMonthly)} om måneden</li>
          <li>Forsørgerlån: {kr(su.loan.parentMonthly)} om måneden oveni</li>
          <li>Slutlån i den sidste del af uddannelsen: {kr(su.loan.finalMonthly)} om måneden</li>
        </ul>
        <p>
          Renten er {pct(su.loan.duringStudyRate)} om året, mens du studerer. Efter studiet følger den diskontoen plus
          et tillæg, i dag {pct(su.loan.afterGraduationRate)}
          {foreloebig("su.loan.afterGraduationRate")}.
        </p>

        <h2>Typiske fejl</h2>
        <ul>
          <li>
            <strong>At regne fribeløbet før AM-bidrag.</strong> Fribeløbet gælder lønnen efter AM-bidrag, så du kan tjene
            lidt mere end beløbet.
          </li>
          <li>
            <strong>At se på én måned.</strong> Fribeløbet gøres op for hele kalenderåret.
          </li>
          <li>
            <strong>At glemme at fravælge SU.</strong> Ved du, at du tjener for meget, kan du sige SU-måneder fra og få
            et højere fribeløb i de måneder.
          </li>
          <li>
            <strong>At bruge {FORRIGE_AAR}-satsen.</strong> Fra {AARSSKIFTE} er udeboende-satsen {kr(su.udeboende)}.
          </li>
        </ul>
      </Artikel2027>

      <NaesteSkridt
        href="/su"
        aar={BLOG_AAR}
        handling="Beregn din SU"
        beskrivelse={`Skriv din bolig og din løn, og se din SU, dit fribeløb og dit lån med ${BLOG_AAR}-satserne.`}
      />
      <RelateredeIndlaeg slug={SLUG} />
    </BlogSide>
  );
}
