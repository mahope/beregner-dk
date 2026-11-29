import { buildDageTilMetadata, DageTilRoute } from "@/components/DageTilPage";
import { getDomainConfigForSegment } from "@/lib/domain-config";
import { getDageTilSlugs } from "@/lib/dage-til";

// The answer follows today's date: rebuilt in the background at most five
// minutes after it goes stale (ISR) instead of rendered per request.
export const revalidate = 300;

const PREFIX = "/dage-til/";

interface PageProps {
  params: Promise<{ dato: string }>;
}

// Without a list, Next renders the route per request and caches nothing.
// The Danish slugs are prerendered on the Danish domain; any other slug or
// domain renders on first request and is cached after that.
export function generateStaticParams({
  params,
}: {
  params: { domain: string };
}) {
  const { locale } = getDomainConfigForSegment(params.domain);
  return locale === "da"
    ? getDageTilSlugs("da").map((dato) => ({ dato }))
    : [];
}

export async function generateMetadata({ params }: PageProps) {
  const { dato } = await params;
  return buildDageTilMetadata(PREFIX, decodeURIComponent(dato), new Date());
}

export default async function DageTilPage({ params }: PageProps) {
  const { dato } = await params;
  return DageTilRoute({ prefix: PREFIX, slug: decodeURIComponent(dato) });
}
