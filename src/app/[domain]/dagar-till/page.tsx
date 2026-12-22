import { buildDageTilHubMetadata, DageTilHubRoute } from "@/components/DageTilHub";

// Swedish page, frozen: kept per request as before the domain segment.
export const dynamic = "force-dynamic";

const HUB = "/dagar-till";

export async function generateMetadata() {
  return buildDageTilHubMetadata(HUB, new Date());
}

export default async function DagarTillHubPage() {
  return DageTilHubRoute({ prefix: HUB });
}
