import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import BlogArticleSchema from "@/components/BlogArticleSchema";

test("a blog post sends a BreadcrumbList from the front page via /blog", () => {
  const html = renderToStaticMarkup(
    <BlogArticleSchema slug="hvordan-beregner-man-moms" title="Moms" description="Om moms" />
  );
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    (match) => JSON.parse(match[1])
  );
  const trail = blocks.find((block) => block["@type"] === "BreadcrumbList");

  expect(trail?.itemListElement).toEqual([
    { "@type": "ListItem", position: 1, name: "Forside", item: "https://minberegner.dk" },
    { "@type": "ListItem", position: 2, name: "Blog", item: "https://minberegner.dk/blog" },
    { "@type": "ListItem", position: 3, name: "Moms" },
  ]);
});
