import { createClient, type FejlsporEvent } from "./fejlspor";

// Public ingest DSN for MinBeregner.
const DEFAULT_DSN =
  "https://c7cdb0180c524aad8266807af5e5c533@fejlspor.mahoje.dk/22";

export function createAppFejlspor(
  browser = false,
  clean?: (event: FejlsporEvent) => Promise<{ event_id: string }>,
) {
  return createClient({
    app: "minberegner",
    dsn: process.env.NEXT_PUBLIC_FEJLSPOR_DSN?.trim() ?? DEFAULT_DSN,
    environment: process.env.NODE_ENV,
    release: browser
      ? process.env.NEXT_PUBLIC_FEJLSPOR_RELEASE
      : process.env.FEJLSPOR_RELEASE || process.env.NEXT_PUBLIC_FEJLSPOR_RELEASE,
    browser,
    clean,
    // Keep compiled code locations without including the origin or filesystem prefix.
    // Turbopack names chunks after routes and packages, such as `[root-of-the-server]__…` and `…_@scope_name_…`.
    // An @ is only kept where such a scope can begin, so that an ordinary email address is not.
    frameFilename: (filename) =>
      /(?:\/_next\/static\/|\/\.next\/server\/)(?!\/)(?:[/_](?:@|%40)(?=[a-z\d-]+_)|[\w./~()[\]-]|%5[BD])+$|^node:[\w/.-]+$/.exec(
        filename.startsWith(".next/server/") ? `/${filename}` : filename,
      )?.[0] ?? "[redacted]",
    ignoreError: (message) => /router state header/i.test(message),
    beacon: process.env.NEXT_PUBLIC_FEJLSPOR_COOKIE_FREE_INGEST === "1",
  });
}
