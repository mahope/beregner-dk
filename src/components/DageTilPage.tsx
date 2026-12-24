import { AdSlot } from "@/components/ads/AdBanner";
import { localizedPath } from "@/lib/locale-slugs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import DageTilTimer from "@/components/DageTilTimer";
import FAQ from "@/components/FAQ";
import { renderInlineMarkdown } from "@/components/inline-markdown";
import { FAQSchema } from "@/components/StructuredData";
import {
  formatTargetDate,
  formatTargetYear,
  getDageTilAnswer,
  getDageTilEvents,
  getDageTilPrefix,
  getDageTilSlugFromPathname,
  isDageTilLocale,
  resolveDageTilSlug,
  type DageTilEvent,
  type DageTilLocale,
  dageTilArm,
  dagensDatoAnker,
} from "@/lib/dage-til";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { shareImage } from "@/lib/share-image/url";
import { dageTilAarsTabel } from "@/lib/kalender";

export const units: Record<DageTilLocale, { day: string; days: string; week: string; weeks: string }> = {
  da: { day: "dag", days: "dage", week: "uge", weeks: "uger" },
  se: { day: "dag", days: "dagar", week: "vecka", weeks: "veckor" },
};

export const copy: Record<
  DageTilLocale,
  {
    answerPrefix: string;
    today: string;
    /** The line above the answer: "I dag er det" / "I dag är det". */
    todayIs: string;
    equivalent: string;
    /** Preposition before the event name: "til" in Danish, "till" in Swedish. */
    to: string;
    updated: string;
    methodHeading: string;
    methodBody: string;
    schoolEasterExample?: React.ReactNode;
    ctaHeading: string;
    ctaBody: string;
    weekday: (index: number) => string;
  }
> = {
  da: {
    schoolEasterExample: (
      <>
        <h2>Påskeferie i København med weekender</h2>
        <p>
          I Københavns Kommunes vejledende plan går ferien fra mandag den 22. marts til
          og med mandag den 29. marts 2027. Med weekenden inden er det ti fridage fra
          lørdag den 20. marts. Første skoledag er så tirsdag den 30. marts.
        </p>
        <p>
          I 2028 er perioden 10. til 17. april. Brug <Link href="/dato">datoberegneren</Link>{" "}
          fra første fridag til første skoledag for at tælle fridagene på din skole.
          Se også <Link href="/dage-til/paskedag">datoen for påskedag</Link>.
        </p>
        <p className="text-sm">
          <a href="https://www.kk.dk/borger/dagtilbud-og-skole/skole-og-fritid/vejledende-ferieplan-for-skoleaaret-i-koebenhavns-kommune">Københavns Kommunes vejledende ferieplan</a>, hentet 20. december 2026.
        </p>
      </>
    ),
    answerPrefix: "Der er",
    today: "Det er",
    todayIs: "I dag er det",
    equivalent: "Det svarer til",
    to: "til",
    updated: "Tallet er beregnet ud fra dagens dato og opdateres automatisk.",
    methodHeading: "Sådan er tallet beregnet",
    methodBody:
      "Tallet er forskellen mellem dagens dato og datoen i overskriften, målt i hele dage. Dagen i dag tælles ikke med, så der er 1 dag tilbage dagen før. Skriver du bare 1. december, juledagen eller påskedag i søgefeltet, får du samme svar. Vil du have det finere end dage, står antal timer og minutter lige under — det tæller ned på din egen ur og opdaterer sig hvert minut.",
    ctaHeading: "Andre datoer",
    ctaBody: "De næste datoer, der bliver søgt på",
    weekday: (index) =>
      ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"][index],
  },
  se: {
    answerPrefix: "Det finns",
    today: "Det är",
    todayIs: "I dag är det",
    equivalent: "Det motsvarar",
    to: "till",
    updated: "Talet räknas ut från dagens datum och uppdateras automatiskt.",
    methodHeading: "Så här räknas talet ut",
    methodBody:
      "Talet är skillnaden mellan dagens datum och datumet i rubriken, mätt i hela dagar. Dagen i dag räknas inte med, så det finns 1 dag kvar dagen innan. Skriver du bara 1 december, juldagen eller påskdagen i sökfältet får du samma svar. Vill du veta det finare än dagar står antal timmar och minuter precis under — det räknas ner på ditt eget ur och uppdateras varje minut.",
    ctaHeading: "Andra datum",
    ctaBody: "Nästa datum som blir sökta på",
    weekday: (index) =>
      ["söndag", "måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag"][index],
  },
};

export function count(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

function getAnswerText(
  event: DageTilEvent,
  locale: DageTilLocale,
  today: Date
): { headline: string; equivalent: string; target: string; targetIso: string } {
  const answer = getDageTilAnswer(event, locale, today);
  const u = units[locale];
  const target = formatTargetDate(answer.targetDate, locale);
  const weekday = copy[locale].weekday(answer.targetDate.getUTCDay());
  if (answer.isToday) {
    return {
      headline: `${copy[locale].today} ${dageTilArm(event, locale).copy.short} — 0 ${u.days}`,
      equivalent: locale === "da" ? "Der er 0 dage tilbage." : "Det finns 0 dagar kvar.",
      target: `${target} ${formatTargetYear(answer.targetDate)} ${locale === "da" ? "er" : "är"} en ${weekday}`,
      targetIso: answer.targetDate.toISOString().slice(0, 10),
    };
  }
  return {
    headline: `${copy[locale].answerPrefix} ${count(answer.days, u.day, u.days)} ${
      copy[locale].to
    } ${dageTilArm(event, locale).copy.short}`,
    equivalent:
      answer.daysLeft === 0
        ? `${copy[locale].equivalent} ${count(answer.weeks, u.week, u.weeks)}.`
        : `${copy[locale].equivalent} ${count(answer.weeks, u.week, u.weeks)} ${
            locale === "da" ? "og" : "och"
          } ${count(
            answer.daysLeft,
            u.day,
            u.days
          )}.`,
    target: `${target} ${formatTargetYear(answer.targetDate)} ${locale === "da" ? "er" : "är"} en ${weekday}`,
    targetIso: answer.targetDate.toISOString().slice(0, 10),
  };
}

const metadataCopy = {
  da: {
    title: (question: string) =>
      `${question.replace("Hvor mange dage er der til ", "Dage til ")} Nedtælling og uger`,
    description: (headline: string, target: string, tail = "Se nedtællingen i dage og uger.") =>
      `${headline.replace(" — ", ", ")}. ${target}. ${tail}`,
  },
};

export async function buildDageTilMetadata(
  prefix: string,
  slug: string,
  today: Date
): Promise<Metadata> {
  const domainConfig = await getCurrentDomainConfig();
  const { baseUrl, siteName, ogLocale } = domainConfig;
  const { locale } = domainConfig;
  if (!isDageTilLocale(locale) || getDageTilPrefix(locale) !== prefix) {
    return { robots: { index: false, follow: false } };
  }
  const dageLocale: DageTilLocale = locale;
  const event = getDageTilEvents(dageLocale).find(
    (candidate) => candidate[dageLocale]?.slug === slug
  );
  if (!event) {
    return { robots: { index: false, follow: false } };
  }
  const { headline, equivalent, target, targetIso } = getAnswerText(event, dageLocale, today);
  const canonical = `${baseUrl}${prefix}${slug}`;
  const u = units[dageLocale];
  const days = getDageTilAnswer(event, dageLocale, today).days;

  const languages: Record<string, string> = {};
  languages[getDomainConfigByLocale("da").hreflangCode] =
    `${getDomainConfigByLocale("da").baseUrl}/dage-til/${event.da.slug}`;
  // Sommerferien has no Swedish date, so there is no Swedish page to point
  // at; hreflang to a 404 would be worse than no hreflang at all.
  if (event.se) {
    languages[getDomainConfigByLocale("se").hreflangCode] =
      `${getDomainConfigByLocale("se").baseUrl}/dagar-till/${event.se.slug}`;
  }
  languages["x-default"] = languages.da;

  const { question, metaTitle, metaDescriptionTail } = dageTilArm(event, dageLocale).copy;
  const targetYear = getDageTilAnswer(event, dageLocale, today).targetDate.getUTCFullYear();
  const titleText = dageLocale === "da"
    ? metaTitle
      ? metaTitle.replace("{aar}", String(targetYear))
      : metadataCopy.da.title(question)
    : `${question} ${count(days, u.day, u.days)}`;

  return {
    title: { absolute: titleText },
    description:
      dageLocale === "da"
        ? event.id === "paaskeferien"
          ? `Se nedtællingen til skolens påskeferie. ${target}. Tæl weekenderne med, og find første skoledag efter påske.`
          : metadataCopy.da.description(headline, target, metaDescriptionTail)
        : `${headline}. ${target}. ${equivalent} Gratis nedräkning som uppdateras varje dag.`,
    openGraph: {
      title: titleText,
      description: `${headline}. ${target} (${targetIso}).`,
      url: canonical,
      type: "website",
      siteName,
      locale: ogLocale,
      images: shareImage(titleText, "/dage-til"),
    },
    twitter: {
      card: "summary_large_image",
      title: titleText,
      description: `${headline}. ${target} (${targetIso}).`,
      images: shareImage(titleText, "/dage-til"),
    },
    alternates: { canonical, languages },
  };
}

export async function DageTilRoute({
  prefix,
  slug,
}: {
  prefix: string;
  slug: string;
}) {
  const domainConfig = await getCurrentDomainConfig();
  const { locale } = domainConfig;
  const parsed = getDageTilSlugFromPathname(`${prefix}${slug}`);
  const resolved = isDageTilLocale(locale) ? resolveDageTilSlug(slug, locale) : undefined;

  // A slug in the other language, or a slug that is not one of ours, must not
  // render here — the middleware normally redirects or 404s first.
  if (
    !parsed ||
    !resolved ||
    !isDageTilLocale(locale) ||
    getDageTilPrefix(locale) !== prefix ||
    !resolved.isOwnLocale
  ) {
    notFound();
  }

  const dageLocale: DageTilLocale = locale;
  const event = resolved.event;
  const today = new Date();
  // The same anchor the day count is computed from, so the date shown is the
  // date the number was counted from — a `new Date()` here would disagree with
  // it between 00:00 and 02:00 local time.
  const iDag = dagensDatoAnker(today, dageLocale);
  const iDagIso = iDag.toISOString().slice(0, 10);
  const iDagTekst = `${formatTargetDate(iDag, dageLocale)} ${formatTargetYear(iDag)}`;
  const c = copy[dageLocale];
  const u = units[dageLocale];
  const eventCopy = dageTilArm(event, dageLocale).copy;
  const answer = getDageTilAnswer(event, dageLocale, today);
  const { headline, equivalent, target, targetIso } = getAnswerText(
    event,
    dageLocale,
    today
  );
  const others = getDageTilEvents(dageLocale).filter((e) => e.id !== event.id);
  // Årstabellen (påske, skoleferier) er kun dansk; den svenske side er frosset.
  const aarsTabel = dageLocale === "da" ? dageTilAarsTabel(event.id) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${eventCopy.question} ${count(answer.days, u.day, u.days)}`,
    description: headline,
    url: `${domainConfig.baseUrl}${prefix}${slug}`,
    dateModified: today.toISOString(),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FAQSchema items={eventCopy.faq} />
      <Breadcrumbs
        items={[
          {
            name: dageLocale === "da" ? "Hverdag" : "Vardag",
            href: `/kategori/${dageLocale === "da" ? "hverdag" : "praktisk"}`,
          },
          { name: eventCopy.question, href: `${prefix}${slug}` },
        ]}
      />

      <h1 className="text-3xl md:text-4xl font-bold mb-4">{eventCopy.question}</h1>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 md:p-8 mb-8">
        <p className="text-sm text-blue-700 dark:text-blue-300 mb-2">
          {c.todayIs}{" "}
          <time dateTime={iDagIso}>
            {c.weekday(iDag.getUTCDay())} {iDagTekst}
          </time>
        </p>
        <p className="text-3xl md:text-4xl font-bold text-blue-900 dark:text-blue-100">
          {headline}
        </p>
        <p className="text-lg text-blue-800 dark:text-blue-200 mt-2">{equivalent}</p>
        <DageTilTimer
          targetDate={answer.targetDate}
          short={eventCopy.short}
          locale={dageLocale}
        />
        <p className="text-blue-800 dark:text-blue-200 mt-2">
          <time dateTime={targetIso}>{target}</time>
        </p>
        <p className="text-sm text-blue-700 dark:text-blue-300 mt-3">{c.updated}</p>
      </div>

      <div className="mb-8">
        <AdSlot />
      </div>

      {aarsTabel && (
        <div className="mb-8 not-prose">
          <h2 className="text-2xl font-semibold mb-3">{aarsTabel.overskrift}</h2>
          <div className="mb-scroll-x">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-line-strong">
                  {aarsTabel.kolonner.map((k, i) => (
                    <th key={k} scope="col" className={`py-2 font-semibold ${i === 2 ? "text-right pl-3" : "text-left pr-3"}`}>
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {aarsTabel.raekker.map((r) => (
                  <tr key={r.aar} className="border-b border-line">
                    <th scope="row" className="py-2 pr-3 text-left font-semibold tabular-nums">{r.aar}</th>
                    <td className="py-2 pr-3 tabular-nums">{r.a}</td>
                    <td className="py-2 pl-3 text-right tabular-nums">{r.b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-ink-3">
            Se hele året med helligdage og ugenumre i{" "}
            <Link href="/kalender" className="text-accent underline underline-offset-2">kalenderen</Link>.
          </p>
        </div>
      )}

      <div className="prose dark:prose-invert max-w-none mb-8">
        <h2>{c.methodHeading}</h2>
        <p>{c.methodBody}</p>
        <ul>
          {eventCopy.facts.map((fact) => (
            <li key={fact}>{renderInlineMarkdown(fact)}</li>
          ))}
        </ul>
        {event.id === "paaskeferien" && c.schoolEasterExample}
        {dageLocale === "da" && eventCopy.links && eventCopy.links.length > 0 && (
          <>
            <h2>Se også</h2>
            <ul>
              {eventCopy.links.map((link) => (
                <li key={link.href}>
                  <Link href={localizedPath(link.href, locale)}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-8 not-prose">
        <h2 className="text-xl font-semibold mb-3 dark:text-white">{c.ctaHeading}</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{c.ctaBody}</p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
          {others.map((other) => {
            const otherCopy = dageTilArm(other, dageLocale).copy;
            const otherAnswer = getDageTilAnswer(other, dageLocale, today);
            return (
              <li key={other.id}>
                <Link
                  href={`${prefix}${dageTilArm(other, dageLocale).slug}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm hover:border-blue-300 dark:hover:border-blue-600"
                >
                  <span className="font-medium text-gray-800 dark:text-gray-100">
                    {otherCopy.short}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    {count(otherAnswer.days, u.day, u.days)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap gap-3">
          <Link
            href={localizedPath("/dato", locale)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
          >
            {dageLocale === "da" ? "Datoberegner" : "Datumräknare"}
          </Link>
          <Link
            href={localizedPath("/nedtaelling", locale)}
            className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 rounded-lg text-sm font-medium"
          >
            {dageLocale === "da" ? "Nedtæller" : "Nedräknare"}
          </Link>
        </div>
      </div>

      <FAQ items={eventCopy.faq} />
    </div>
  );
}
