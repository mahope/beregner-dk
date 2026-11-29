import { buildDageTilHubMetadata, DageTilHubRoute } from "@/components/DageTilHub";

// The answer follows today's date: rebuilt in the background at most five
// minutes after it goes stale (ISR) instead of rendered per request.
export const revalidate = 300;

const HUB = "/dage-til";

export async function generateMetadata() {
  return buildDageTilHubMetadata(HUB, new Date());
}

export default async function DageTilHubPage() {
  return DageTilHubRoute({ prefix: HUB });
}
