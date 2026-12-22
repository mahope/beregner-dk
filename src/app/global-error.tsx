"use client";

import { useEffect, useState } from "react";
import { LocaleProvider } from "@/components/LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";
import ErrorPage from "./[domain]/error";

export default function GlobalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  const [domain, setDomain] = useState(() => getDomainConfig(""));

  useEffect(() => {
    setDomain(getDomainConfig(window.location.hostname));
  }, []);

  return (
    <html lang={domain.hreflangCode}>
      <body>
        <LocaleProvider locale={domain.locale} domainConfig={domain}>
          <ErrorPage {...props} />
        </LocaleProvider>
      </body>
    </html>
  );
}
