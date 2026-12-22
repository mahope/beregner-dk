import {
  buildDageIManedenMetadata,
  DageIManedenRoute,
} from "@/components/DageIManeden";

const STI = "/dage-i-maaneden";

// The answer follows today's date: rebuilt in the background at most five
// minutes after it goes stale (ISR) instead of rendered per request.
export const revalidate = 300;

export async function generateMetadata() {
  return buildDageIManedenMetadata(STI, new Date());
}

export default async function DageIManedenPage() {
  return DageIManedenRoute({ prefix: STI });
}
