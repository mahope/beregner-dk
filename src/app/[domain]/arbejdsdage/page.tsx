import {
  buildArbejdsdageMetadata,
  ArbejdsdageRoute,
} from "@/components/Arbejdsdage";

const STI = "/arbejdsdage";

/**
 * Arbejdsdagene og «arbejdsdage tilbage» regnes af dagens dato, så siden må
 * ikke bygges ind i tal der frosser ved `next build` — samme grund som på
 * `/dage-i-aaret` og `/dage-til`. Derfor står den i sitemap som `daily`.
 */
// The answer follows today's date: rebuilt in the background at most five
// minutes after it goes stale (ISR) instead of rendered per request.
export const revalidate = 300;

export async function generateMetadata() {
  return buildArbejdsdageMetadata(STI, new Date());
}

export default async function ArbejdsdagePage() {
  return ArbejdsdageRoute({ prefix: STI });
}
