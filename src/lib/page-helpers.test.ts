import { describe, expect, test } from "vitest";
import { getDomainConfigByLocale } from "./domain-config";
import { localizedSlug } from "./locale-slugs";
import { buildPageMetadata, OG_IMAGE_URL } from "./page-helpers";

describe("buildPageMetadata", () => {
  test.each(["tidsberegner", "moms", "dato", "nedtaelling", "leasing"])(
    "keeps %s self-canonical with DA/SE alternates",
    (slug) => {
      for (const locale of ["da", "se"] as const) {
        const config = getDomainConfigByLocale(locale);
        const metadata = buildPageMetadata(slug, config);
        const canonical = `${config.baseUrl}/${localizedSlug(slug, locale)}`;

        expect(metadata.alternates?.canonical).toBe(canonical);
        expect(metadata.alternates?.languages).toMatchObject({
          da: `https://minberegner.dk/${slug}`,
          sv: `https://beraknare.se/${localizedSlug(slug, "se")}`,
          "x-default": `https://minberegner.dk/${slug}`,
        });
        expect(metadata.alternates?.languages).not.toHaveProperty("nb");
        expect(metadata.openGraph).toMatchObject({
          url: canonical,
          siteName: config.siteName,
          locale: config.ogLocale,
        });
        // A link shared from the site must render a preview. Every page that
        // declares its own `openGraph` overrides the layout's, so the image has
        // to be named here too — measured: 0 of 206 pages emitted og:image.
        expect(metadata.openGraph?.images).toEqual([
          {
            url: OG_IMAGE_URL,
            width: 1200,
            height: 630,
            alt: "MinBeregner.dk / Beräknare.se",
          },
        ]);
        expect((metadata.twitter as { card?: string } | undefined)?.card).toBe("summary_large_image");
        expect(metadata.twitter?.images).toEqual(metadata.openGraph?.images);
      }
    }
  );

  test.each([
    {
      locale: "da" as const,
      title: "Procentberegner: beregn procent, rabat og stigning",
      description:
        "Find procent af et tal, beregn rabatten fra en før- og efterpris, eller se, hvor meget et beløb er steget eller faldet i procent.",
    },
    {
      locale: "se" as const,
      title: "Procenträknare: 10 % av ett tal, rabatt och ökning/minskning",
      description:
        "Beräkna procent av ett tal, rabattprocent och procentuell ändring mellan två tal. T. ex. rabatten på 1125 kr ned från 9000 kr.",
    },
  ])("builds localized percentage metadata for $locale", ({ locale, title, description }) => {
    const metadata = buildPageMetadata("procent", getDomainConfigByLocale(locale));

    expect(metadata).toMatchObject({
      title: { absolute: title },
      description,
      openGraph: { title, description },
    });
  });

  test.each([
    {
      slug: "tidsberegner" as const,
      locale: "da" as const,
      title: "Tidsberegner: tid mellem to klokkeslæt i timer og minutter",
      description: "Beregn tid mellem to klokkeslæt eller datoer. Træk en pause fra, og se resultatet i timer og minutter eller som decimaltimer til din timeseddel.",
    },
    {
      slug: "tidsberegner" as const,
      locale: "se" as const,
      title: "Tidskalkylator: 08:30 till 16:45 = 8 t 15 min, dra av rast",
      description: "Beräkna hur lång tid det går mellan två klockslag. Exempel: 08:30 till 16:45 är 8 timmar och 15 minuter. Se decimaltimmar och dra av en rast.",
    },
    {
      slug: "moms" as const,
      locale: "da" as const,
      title: "Momsberegner: læg moms til, eller træk den fra",
      description: "Regn mellem priser med og uden dansk moms. Indtast et beløb, og se, hvor meget momsen udgør i kroner.",
    },
    {
      slug: "moms" as const,
      locale: "se" as const,
      title: "Momskalkylator: 1 000 kr. exkl. moms + 25 % = 1 250 kr.",
      description: "Beräkna svensk moms på 25 %, 12 % eller 6 %. Lägg till 1 000 kr. och få 1 250 kr. Dra av moms eller hitta momsandelen.",
    },
  ])("builds localized metadata for $slug in $locale", ({ slug, locale, title, description }) => {
    const metadata = buildPageMetadata(slug, getDomainConfigByLocale(locale));

    expect(metadata).toMatchObject({
      title: { absolute: title },
      description,
      openGraph: { title, description },
    });
  });

  test("links the Danish salary canonical to its Swedish slug", () => {
    const metadata = buildPageMetadata(
      "loen-efter-skat",
      getDomainConfigByLocale("da")
    );

    expect(metadata.alternates).toMatchObject({
      canonical: "https://minberegner.dk/loen-efter-skat",
      languages: {
        da: "https://minberegner.dk/loen-efter-skat",
        sv: "https://beraknare.se/lon-efter-skatt",
        "x-default": "https://minberegner.dk/loen-efter-skat",
      },
    });
  });

  test("links the Swedish salary canonical to its Danish slug", () => {
    const metadata = buildPageMetadata(
      "lon-efter-skatt",
      getDomainConfigByLocale("se")
    );

    expect(metadata.alternates).toMatchObject({
      canonical: "https://beraknare.se/lon-efter-skatt",
      languages: {
        da: "https://minberegner.dk/loen-efter-skat",
        sv: "https://beraknare.se/lon-efter-skatt",
        "x-default": "https://minberegner.dk/loen-efter-skat",
      },
    });
  });

  test("fails closed for a page without data in the active locale", () => {
    for (const [slug, locale] of [
      ["loen-efter-skat", "se"],
      ["lon-efter-skatt", "da"],
    ] as const) {
      const metadata = buildPageMetadata(slug, getDomainConfigByLocale(locale));
      expect(metadata.robots).toEqual({ index: false, follow: false });
      expect(metadata.alternates).toBeUndefined();
      expect(metadata.openGraph).toBeUndefined();
    }
  });
});
