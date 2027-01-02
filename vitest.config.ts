import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

// Date uses the parent process's time zone in worker threads.
process.env.TZ = "Europe/Copenhagen";

// Rate pages pick their year from SATS_DATO (see src/lib/satser/index.ts),
// which defaults to today. The suite must pass on any date: a test that
// judges an amount pins its year (`satserFor(2026)`, a mocked `aktivt-aar`)
// or derives the expectation from `satserFor(AKTIVT_AAR)`. CI also runs the
// suite on the coming switch dates (the `test` job in .github/workflows/ci.yml).

// Component tests that inspect server-rendered markup or source need no DOM.
const serverComponentTests = [
  "BlogNaesteSkridt",
  "Breadcrumbs",
  "HuslejeNettoprisindeks",
  "KlokkenIPage",
  "StructuredData",
  "heading-outline",
  "inline-markdown",
  "procent-i-synlig-tekst",
];

// Paths are globs: the brackets of the `[domain]` route segment must be
// escaped, or they match one of the letters d, o, m, a, i, n.
const browserTests = [
  "src/app/\\[domain\\]/embed/moms/page.test.tsx",
  "src/app/\\[domain\\]/aarsskifte*.test.tsx",
  "src/app/\\[domain\\]/valgt-aar.test.tsx",
  "src/app/\\[domain\\]/privatlivspolitik/page.test.tsx",
  "src/lib/ad-preference.test.ts",
  "src/lib/analytics.test.ts",
  "src/lib/analytics-tracker.test.ts",
  "src/lib/calculation-state.test.ts",
  "src/lib/fejlspor-browser.test.ts",
  "src/lib/fejlspor/index.test.ts",
  "src/components/*/**/*.test.tsx",
  `src/components/!(${serverComponentTests.join("|")}).test.tsx`,
];

// vmThreads makes jsdom's window.location non-configurable, so tests that stub it run in forks.
const locationStubTests = ["src/app/\\[domain\\]/error.test.tsx"];

// These tests change TZ during execution, which only affects Date in forks.
const timezoneTests = [
  "src/lib/pinse-intervaller.test.ts",
  "src/lib/ugedag.test.ts",
  "src/lib/trending.test.ts",
];

// The image renderer loads its WebAssembly through a URL that vmThreads cannot resolve.
const imageTests = ["src/lib/share-image/share-image.test.ts"];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "next/root-params": path.resolve(__dirname, "vitest.root-params.ts"),
    },
  },
  test: {
    globals: true,
    pool: "vmThreads",
    maxWorkers: 4,
    vmMemoryLimit: "512MB",
    testTimeout: 30000,
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: [...browserTests, ...locationStubTests, ...timezoneTests, ...imageTests],
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          environment: "jsdom",
          setupFiles: ["./vitest.setup.ts"],
          include: browserTests,
        },
      },
      {
        extends: true,
        test: {
          name: "dom-forks",
          environment: "jsdom",
          pool: "forks",
          setupFiles: ["./vitest.setup.ts"],
          include: locationStubTests,
        },
      },
      {
        extends: true,
        test: {
          name: "timezone",
          environment: "node",
          pool: "forks",
          include: timezoneTests,
        },
      },
      {
        extends: true,
        test: {
          name: "image",
          environment: "node",
          pool: "forks",
          include: imageTests,
        },
      },
    ],
  },
});
