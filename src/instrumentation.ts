import type { Instrumentation } from "next";
import { buildSitemap } from "./app/sitemap";
import { getAllDomainConfigs, getDomainConfig } from "./lib/domain-config";
import type { FejlsporEvent } from "./lib/fejlspor";
import { createAppFejlspor } from "./lib/fejlspor-config";
import {
  submitIndexNow,
  type IndexNowEnv,
  type IndexNowResult,
} from "./lib/indexnow";

export type { IndexNowEnv } from "./lib/indexnow";

interface DeploymentSubmissionOptions {
  env?: IndexNowEnv;
  fetchImpl?: typeof fetch;
  nodeEnv?: string;
}

export interface DeploymentSubmissionResult {
  baseUrl: string;
  result: IndexNowResult;
}

let deploymentSubmissionStarted = false;

export async function submitDeploymentIndexNow({
  env = process.env,
  fetchImpl = fetch,
  nodeEnv = process.env.NODE_ENV,
}: DeploymentSubmissionOptions = {}): Promise<DeploymentSubmissionResult[]> {
  if (nodeEnv !== "production" || env.INDEXNOW_ENABLED !== "true") {
    return [];
  }

  return Promise.all(
    getAllDomainConfigs().map(async (config) => ({
      baseUrl: config.baseUrl,
      result: await submitIndexNow(
        {
          baseUrl: config.baseUrl,
          urls: buildSitemap(config).map((entry) => String(entry.url)),
        },
        { env, fetchImpl },
      ),
    })),
  );
}

function logSubmissionResult(
  baseUrl: string,
  result: IndexNowResult,
): void {
  const host = new URL(baseUrl).hostname;
  if (result.status === "accepted") {
    console.info(
      `[indexnow] ${host}: accepted (${result.httpStatus}, ${result.urlCount} URLs)`,
    );
  } else if (result.status === "rate-limited") {
    console.warn(`[indexnow] ${host}: rate limited (429)`);
  } else if (result.status === "skipped") {
    console.warn(`[indexnow] ${host}: skipped (${result.reason})`);
  } else {
    const status = result.httpStatus ? `, HTTP ${result.httpStatus}` : "";
    console.error(`[indexnow] ${host}: failed (${result.reason}${status})`);
  }
}

export function register() {
  if (process.env.NEXT_RUNTIME === "edge") {
    return;
  }

  if (
    process.env.NODE_ENV !== "production" ||
    process.env.INDEXNOW_ENABLED !== "true" ||
    deploymentSubmissionStarted
  ) {
    return;
  }

  deploymentSubmissionStarted = true;
  void submitDeploymentIndexNow()
    .then((results) => {
      for (const { baseUrl, result } of results) {
        logSubmissionResult(baseUrl, result);
      }
    })
    .catch(() => {
      console.error("[indexnow] deployment submission failed");
    });
}

export const onRequestError: Instrumentation.onRequestError = (
  error,
  request,
  { routePath },
) => {
  const host = request.headers.host;
  // Next replaces NEXT_RUNTIME at build time, so the Edge bundle never sees the file system code.
  const clean = process.env.NEXT_RUNTIME === "edge" ? undefined : async (event: FejlsporEvent) =>
    (await import("./lib/fejlspor/server-filter")).cleanOnServer(event);
  void createAppFejlspor(false, clean).captureException(error, {
    // The filter keeps `/valuta/:par` and hides the words of `/[domain]/valuta/[par]`.
    url: routePath.replace(/^\/\[domain\](?=\/|$)/, "").replace(/\[(?:\.{3})?(\w+)\]/g, ":$1") || "/",
    locale: getDomainConfig(typeof host === "string" ? host : "").locale,
  });
};
