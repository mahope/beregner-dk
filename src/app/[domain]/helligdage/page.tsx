import { buildHelligdagMetadata, HelligdagRoute } from "@/components/Helligdag";
import RelateredeArtikler from "@/components/RelateredeArtikler";
import { getCurrentDomainConfig } from "@/lib/get-locale";

const STI = "/helligdage";

/**
 * Helligdage med dato og ugedag regnes af dagens årstal, så siden må ikke
 * bygges ind i tal der fryser ved `next build` — samme grund som på
 * `/arbejdsdage` og `/dage-til`. Derfor står den i sitemap som `daily`.
 */
// The answer follows today's date: rebuilt in the background at most five
// minutes after it goes stale (ISR) instead of rendered per request.
export const revalidate = 300;

export async function generateMetadata() {
  return buildHelligdagMetadata(STI, new Date());
}

/**
 * Den danske side får returlinket til næste års helligdagsindlæg
 * (`blog-kobling.ts`). `/helgdagar` deler `HelligdagRoute`, men renderer ikke
 * blokken, og `RelateredeArtikler` viser sig kun på dansk.
 */
export default async function HelligdagPage() {
  const { locale } = await getCurrentDomainConfig();
  return (
    <>
      {await HelligdagRoute({ prefix: STI })}
      <RelateredeArtikler current="/helligdage" locale={locale} />
    </>
  );
}
