import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import OmregnParBeregner from "@/components/OmregnParBeregner";
import { PopularRail } from "@/components/shell/PopularRail";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import {
  DEFINITIONER,
  ENHEDER,
  FAHRENHEIT,
  OMREGN_PAR,
  OMREGN_VERIFIED_AT,
  enhedNavn,
  findPar,
  formel,
  formatInput,
  formatVaerdi,
  kortSvar,
  omregnMeta,
  omregnSti,
  omvendtPar,
  parTabel,
  relateredeLinks,
  tekstHjaelp,
  type OmregnPar,
} from "@/lib/omregn";
import { shareImage } from "@/lib/share-image/url";

interface PageProps {
  params: Promise<{ par: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return OMREGN_PAR.map((p) => ({ par: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { par: slug } = await params;
  const par = findPar(slug);
  const domainConfig = await getCurrentDomainConfig();
  if (!par || domainConfig.locale !== "da") return { robots: { index: false, follow: false } };
  const meta = omregnMeta(par);
  // Each pair is its own canonical, never the hub or the reverse pair: they
  // answer different searches with different tables.
  const url = `${domainConfig.baseUrl}${omregnSti(par.slug)}`;
  return {
    title: { absolute: meta.metaTitle },
    description: meta.metaDescription,
    keywords: meta.keywords,
    openGraph: {
      title: meta.metaTitle,
      description: meta.metaDescription,
      url,
      type: "website",
      siteName: domainConfig.siteName,
      locale: domainConfig.ogLocale,
      images: shareImage(meta.metaTitle, "/omregn"),
    },
    twitter: { card: "summary_large_image", title: meta.metaTitle, description: meta.metaDescription, images: shareImage(meta.metaTitle, "/omregn") },
    alternates: { canonical: url, languages: { da: url, "x-default": url } },
  };
}

/** The definitions a pair's factor rests on, for "Kilder". */
function kilder(par: OmregnPar) {
  const ids = [par.fra, par.til] as string[];
  const fra = Object.entries(DEFINITIONER)
    .filter(([id]) => ids.includes(id) || (id === "hkMekanisk" && ids.includes("hk")))
    .map(([, d]) => ({ label: d.kilde, url: d.kildeUrl }));
  if (ENHEDER[par.fra].dimension === "temperatur") fra.push({ label: FAHRENHEIT.kilde, url: FAHRENHEIT.kildeUrl });
  // Metric-only pairs (ml/dl, kg, kW) rest on the SI prefixes.
  if (fra.length === 0) fra.push({ label: DEFINITIONER.hektar.kilde, url: DEFINITIONER.hektar.kildeUrl });
  return [...new Map(fra.map((k) => [k.url, k])).values()];
}

export default async function OmregnParPage({ params }: PageProps) {
  const { par: slug } = await params;
  const par = findPar(slug);
  const domainConfig = await getCurrentDomainConfig();
  if (!par || domainConfig.locale !== "da") notFound();

  const h = tekstHjaelp(par);
  const meta = omregnMeta(par);
  const omvendt = omvendtPar(par)!;
  const svar = kortSvar(par);
  const relaterede = relateredeLinks(par).filter((l) => l.href !== omregnSti(omvendt.slug));
  const url = `${domainConfig.baseUrl}${omregnSti(par.slug)}`;
  const faq = par.faq(h);
  const [forste, ...resten] = par.godtAtVide(h);

  return (
    <>
      <CalculatorSchema
        name={`${par.navn}-omregner`}
        description={meta.metaDescription}
        url={url}
        category="UtilitiesApplication"
        siteName={domainConfig.siteName}
        currency={domainConfig.currency}
      />
      <FAQSchema items={faq} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Enhedsomregner", href: "/enheder" },
              { name: par.navn, href: omregnSti(par.slug) },
            ]}
          />
        }
        title={meta.title}
        intro={
          <>
            <strong className="font-semibold text-ink">{svar}.</strong> Skriv et tal, så får du svaret med det samme. Byt om for at regne den anden vej.
          </>
        }
        rail={<PopularRail locale="da" currentHref={omregnSti(par.slug)} />}
        next={[
          { href: omregnSti(omvendt.slug), title: omvendt.navn, description: `Regn den anden vej: ${kortSvar(omvendt)}` },
          ...relaterede.slice(0, 2).map((l) => ({
            href: l.href,
            title: l.titel,
            description: l.href.startsWith("/omregn/") ? kortSvar(findPar(l.href.slice("/omregn/".length))!) : "Beslægtet beregner",
          })),
        ]}
        content={
          <>
            <ContentSection title={`Sådan omregner du ${h.fra.flertal} til ${h.til.flertal}`} defaultOpen>
              <p>
                <strong>{svar}.</strong> Formlen er <code>{formel(par)}</code>.
              </p>
              <p>{forste}</p>
            </ContentSection>
            <ContentSection title={`Tabel: ${h.fra.flertal} til ${h.til.flertal}`} defaultOpen>
              <ResponsiveTable
                caption={`${par.navn}: almindelige værdier`}
                hideCaption
                columns={[
                  { key: "fra", header: `${h.fra.flertal[0].toUpperCase()}${h.fra.flertal.slice(1)} (${h.fra.symbol})`, align: "right" },
                  { key: "til", header: `${h.til.flertal[0].toUpperCase()}${h.til.flertal.slice(1)} (${h.til.symbol})`, align: "right" },
                ]}
                rows={parTabel(par).map((r) => ({
                  fra: `${formatInput(r.fra)} ${enhedNavn(h.fra, r.fra)}`,
                  til: `${formatVaerdi(r.til, par.til)} ${enhedNavn(h.til, r.til)}`,
                }))}
              />
            </ContentSection>
            <ContentSection title={`Hvor bruges ${h.fra.flertal} til ${h.til.flertal}?`}>
              {par.anvendelser(h).map((t) => (
                <p key={t}>{t}</p>
              ))}
            </ContentSection>
            {resten.length > 0 && (
              <ContentSection title="Godt at vide">
                {resten.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </ContentSection>
            )}
            <FaqSection items={faq} />
            <ContentSection title="Beslægtede omregnere" defaultOpen>
              <ul>
                <li>
                  <Link href={omregnSti(omvendt.slug)}>{omvendt.navn}</Link>: {kortSvar(omvendt)}
                </li>
                {relaterede.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.titel}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/enheder">Alle enhedsomregnere</Link>
                </li>
              </ul>
            </ContentSection>
          </>
        }
        sources={{ verifiedAt: OMREGN_VERIFIED_AT, items: kilder(par) }}
      >
        <OmregnParBeregner fra={par.fra} til={par.til} standard={par.standard} />
      </CalculatorShell>
    </>
  );
}
