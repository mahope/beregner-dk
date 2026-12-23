import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, test, vi } from "vitest";
import { IntentLink } from "./IntentLink";

vi.mock("next/link", () => ({
  default: ({ prefetch, ...rest }: ComponentProps<"a"> & { prefetch?: boolean | null }) => (
    <a {...rest} data-prefetch={String(prefetch)} />
  ),
}));

describe("IntentLink", () => {
  test.each([
    ["pointer", fireEvent.mouseEnter],
    ["touch", fireEvent.touchStart],
    ["keyboard focus", fireEvent.focus],
  ])("prefetches only after %s", (_name, signal) => {
    render(<IntentLink href="/bmi">BMI</IntentLink>);
    const link = screen.getByRole("link", { name: "BMI" });
    expect(link).toHaveAttribute("data-prefetch", "false");
    signal(link);
    expect(link).toHaveAttribute("data-prefetch", "null");
  });
});
