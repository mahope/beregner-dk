import { act, type ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import DatoBeregner from "./DatoBeregner";
import LegacyDatoBeregner from "./legacy/DatoBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { type RenderTid, RenderTidProvider } from "./RenderTidProvider";
import TidszoneBeregner from "./TidszoneBeregner";
import UgenummerBeregner from "./UgenummerBeregner";
import { getDomainConfig } from "@/lib/domain-config";

vi.mock("@/lib/analytics", () => ({
  trackCalculation: vi.fn(),
  initScrollDepthTracking: vi.fn(() => () => {}),
}));

/**
 * Pages are cached HTML now (ISR), so a page can be hydrated on a later day
 * than the server rendered it. These calculators read "today"; they must
 * start from the render time in `RenderTidProvider`, or React throws a
 * hydration error (#418) for every visitor who gets yesterday's copy.
 */
const GAMMEL_RENDER: RenderTid = { nu: "2026-03-02T11:00:00.000Z", iDag: "2026-03-02" };

function side(children: ReactNode, renderTid: RenderTid) {
  return (
    <LocaleProvider locale="da" domainConfig={getDomainConfig("minberegner.dk")}>
      <RenderTidProvider value={renderTid}>{children}</RenderTidProvider>
    </LocaleProvider>
  );
}

async function hydrer(server: RenderTid, klient: RenderTid, element: ReactNode) {
  const container = document.createElement("div");
  // The server renders on the old day: its clock says so, not only the provider.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(server.nu));
  try {
    container.innerHTML = renderToString(side(element, server));
  } finally {
    vi.useRealTimers();
  }
  document.body.appendChild(container);
  const fejl: unknown[] = [];
  const spy = vi.spyOn(console, "error").mockImplementation(() => {});
  await act(async () => {
    hydrateRoot(container, side(element, klient), {
      onRecoverableError: (error) => fejl.push(error),
    });
  });
  spy.mockRestore();
  return { container, fejl };
}

afterEach(() => {
  document.body.innerHTML = "";
});

const BEREGNERE = [
  ["DatoBeregner", <DatoBeregner key="dato" />],
  ["UgenummerBeregner", <UgenummerBeregner key="uge" />],
  ["TidszoneBeregner", <TidszoneBeregner key="tz" />],
] as const;

describe("calculators that read today hydrate a cached page", () => {
  test.each(BEREGNERE)("%s: HTML from another day hydrates without errors", async (_navn, element) => {
    // The HTML was rendered in March 2026; the browser hydrates it today.
    const { fejl } = await hydrer(GAMMEL_RENDER, GAMMEL_RENDER, element);
    expect(fejl).toEqual([]);
  });

  test("the frozen Swedish date calculator hydrates a cached page too", async () => {
    const element = <LegacyDatoBeregner />;
    const container = document.createElement("div");
    const svensk = (renderTid: RenderTid) => (
      <LocaleProvider locale="se" domainConfig={getDomainConfig("beraknare.se")}>
        <RenderTidProvider value={renderTid}>{element}</RenderTidProvider>
      </LocaleProvider>
    );
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(GAMMEL_RENDER.nu));
    try {
      container.innerHTML = renderToString(svensk(GAMMEL_RENDER));
    } finally {
      vi.useRealTimers();
    }
    document.body.appendChild(container);
    const fejl: unknown[] = [];
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    await act(async () => {
      hydrateRoot(container, svensk(GAMMEL_RENDER), {
        onRecoverableError: (error) => fejl.push(error),
      });
    });
    spy.mockRestore();
    expect(fejl).toEqual([]);
  });

  test("the guard can fail: a different render day on the client is a mismatch", async () => {
    // Same component, but the client starts from another day than the HTML.
    // This is what `new Date()` in the first render did.
    const { fejl } = await hydrer(
      GAMMEL_RENDER,
      { nu: "2026-03-09T11:00:00.000Z", iDag: "2026-03-09" },
      <UgenummerBeregner />
    );
    expect(fejl.length).toBeGreaterThan(0);
  });

  test("after mount the untouched date follows the reader's clock", async () => {
    const { container } = await hydrer(GAMMEL_RENDER, GAMMEL_RENDER, <UgenummerBeregner />);
    const felt = container.querySelector<HTMLInputElement>('input[type="date"]');
    expect(felt).not.toBeNull();
    const nu = new Date();
    const iDag = `${nu.getFullYear()}-${String(nu.getMonth() + 1).padStart(2, "0")}-${String(nu.getDate()).padStart(2, "0")}`;
    expect(felt?.value).toBe(iDag);
  });
});
