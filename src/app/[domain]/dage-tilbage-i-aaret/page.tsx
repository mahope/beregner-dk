import {
  buildDageTilbageIAaretMetadata,
  DageTilbageIAaretRoute,
} from "@/components/DageTilbageIAaret";

const STI = "/dage-tilbage-i-aaret";

/**
 * Nedtællingen regnes af dagens dato, så siden må ikke bygges ind i tal der
 * frosser ved `next build` — samme grund som på `/dage-til`, `/dato`,
 * `/dage-i-aaret` og `/dage-mellem-datoer`. Derfor står den i sitemap som
 * `daily`.
 */
// The answer follows today's date: rebuilt in the background at most five
// minutes after it goes stale (ISR) instead of rendered per request.
export const revalidate = 300;

export async function generateMetadata() {
  return buildDageTilbageIAaretMetadata(STI, new Date());
}

export default async function DageTilbageIAaretPage() {
  return DageTilbageIAaretRoute({ prefix: STI });
}
