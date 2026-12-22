import { buildDageTilMetadata, DageTilRoute } from "@/components/DageTilPage";
import { getDageTilSlugs } from "@/lib/dage-til";

// The answer follows today's date: rebuilt in the background at most five
// minutes after it goes stale (ISR) instead of rendered per request.
export const revalidate = 300;

const PREFIX = "/dage-til/";

interface PageProps {
  params: Promise<{ dato: string }>;
}

// The layout allows only prerendered params (`dynamicParams = false`), so
// every Danish slug is listed. The list is the same for every domain: when
// it was empty for the non-Danish ones, Next 16.4 prerendered none at all.
// The proxy never sends another domain here (it redirects or 404s first),
// and the page answers 404 for a domain without Danish countdowns.
export function generateStaticParams() {
  return getDageTilSlugs("da").map((dato) => ({ dato }));
}

export async function generateMetadata({ params }: PageProps) {
  const { dato } = await params;
  return buildDageTilMetadata(PREFIX, decodeURIComponent(dato), new Date());
}

export default async function DageTilPage({ params }: PageProps) {
  const { dato } = await params;
  return DageTilRoute({ prefix: PREFIX, slug: decodeURIComponent(dato) });
}
