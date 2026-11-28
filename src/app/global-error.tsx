"use client";

import ErrorPage from "./error";

export default function GlobalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="da">
      <body>
        <ErrorPage {...props} />
      </body>
    </html>
  );
}
