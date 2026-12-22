import { notFound } from "next/navigation";

/**
 * Every unknown path ends here. The proxy prefixes all page paths with the
 * domain segment, so an unmatched URL is a path under `[domain]`, and the
 * root layout lives in that segment. Without this route Next would answer
 * with its bare built-in 404 outside the layout; with it, the visitor gets
 * `[domain]/not-found.tsx` with header, search and the domain's language.
 */
export default function UnknownPath(): never {
  notFound();
}
