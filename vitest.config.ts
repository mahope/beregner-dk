import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

// Date uses the parent process's time zone in worker threads.
process.env.TZ = "Europe/Copenhagen";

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

const browserTests = [
  "src/app/embed/moms/page.test.tsx",
  "src/app/error.test.tsx",
  "src/app/privatlivspolitik/page.test.tsx",
  "src/lib/analytics.test.ts",
  "src/lib/calculation-state.test.ts",
  "src/components/*/**/*.test.tsx",
  `src/components/!(${serverComponentTests.join("|")}).test.tsx`,
];

// These tests change TZ during execution, which only affects Date in forks.
const timezoneTests = [
  "src/lib/pinse-intervaller.test.ts",
  "src/lib/ugedag.test.ts",
  "src/lib/trending.test.ts",
];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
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
          exclude: [...browserTests, ...timezoneTests],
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
          name: "timezone",
          environment: "node",
          pool: "forks",
          include: timezoneTests,
        },
      },
    ],
  },
});
