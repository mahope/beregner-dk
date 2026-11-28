import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// On the frozen non-Danish site InputField renders LegacyInputField, a
// next/dynamic chunk so Danish pages never download it. In production it is
// server-rendered, i.e. present on first paint. jsdom has no SSR, so dynamic()
// would render nothing until a tick later and every synchronous query on a
// Swedish render would miss the field. Tests get the real module synchronously.
vi.mock("@/components/legacy/lazy", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/components/legacy/lazy")>();
  const inputField = await import("@/components/legacy/InputField");
  return { ...original, LegacyInputField: inputField.default };
});
