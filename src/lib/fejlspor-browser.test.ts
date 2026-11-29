import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  document.querySelector('link[rel="canonical"]')?.remove();
  window.history.replaceState(null, "", "/");
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

test("resets the browser budget on back and forward path changes", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_FEJLSPOR_DSN", "https://public@example.com/42");
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response());
  vi.stubGlobal("fetch", fetchMock);
  window.history.replaceState(null, "", "/dato");
  const { captureException, onRouterTransitionStart } = await import("./fejlspor-browser");

  onRouterTransitionStart("/su");
  window.history.pushState(null, "", "/su");
  const error = new Error("same error");
  captureException(error);
  const canonical = document.createElement("link");
  canonical.rel = "canonical";
  canonical.href = "/su";
  document.head.append(canonical);
  captureException(error);
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  for (let index = 1; index < 11; index++) captureException(new Error(`error ${index}`));
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(10));

  // Next calls the hook after popstate has updated the URL.
  window.history.replaceState(null, "", "/su?view=1#results");
  onRouterTransitionStart(window.location.href);
  captureException(new Error("same path"));

  window.history.replaceState(null, "", "/dato");
  onRouterTransitionStart(window.location.href);
  captureException(error);
  window.history.replaceState(null, "", "/su");
  onRouterTransitionStart(window.location.href);
  captureException(error);

  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(12));
});
