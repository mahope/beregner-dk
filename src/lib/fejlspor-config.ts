import { createClient } from "./fejlspor";

// Public ingest DSN for MinBeregner.
const DEFAULT_DSN =
  "https://c7cdb0180c524aad8266807af5e5c533@fejlspor.mahoje.dk/22";

export function createAppFejlspor(browser = false) {
  return createClient({
    dsn: process.env.NEXT_PUBLIC_FEJLSPOR_DSN?.trim() ?? DEFAULT_DSN,
    environment: process.env.NODE_ENV,
    release: browser
      ? process.env.NEXT_PUBLIC_FEJLSPOR_RELEASE
      : process.env.FEJLSPOR_RELEASE || process.env.NEXT_PUBLIC_FEJLSPOR_RELEASE,
    browser,
    // Keep compiled code locations without including the origin or filesystem prefix.
    frameFilename: (filename) =>
      /(?:\/_next\/static\/|\/\.next\/server\/)[\w.-][\w./-]*$|^node:[\w/.-]+$/.exec(
        filename.startsWith(".next/server/") ? `/${filename}` : filename,
      )?.[0] ?? "[redacted]",
    ignoreError: (message) => /router state header/i.test(message),
    beacon: process.env.NEXT_PUBLIC_FEJLSPOR_COOKIE_FREE_INGEST === "1",
  });
}
