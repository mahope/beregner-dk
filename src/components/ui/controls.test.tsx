import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Checkbox } from "./controls";

afterEach(cleanup);

describe("Checkbox", () => {
  test("a tap anywhere on the 44 px row toggles it", () => {
    const onChange = vi.fn();
    render(<Checkbox label="Læg spild til" description="Typisk 5-15 %." checked={false} onChange={onChange} />);
    const row = screen.getByRole("checkbox").closest("label") as HTMLElement;
    expect(row).toHaveClass("min-h-11");
    fireEvent.click(row);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test("is named by its label and described by its description", () => {
    render(<Checkbox label="Læg spild til" description="Typisk 5-15 %." checked={false} onChange={() => {}} />);
    const box = screen.getByRole("checkbox");
    expect(box).toHaveAccessibleName("Læg spild til");
    expect(box).toHaveAccessibleDescription("Typisk 5-15 %.");
  });

  test("a disabled box does not toggle", () => {
    const onChange = vi.fn();
    render(<Checkbox label="Forsørgertillæg" checked={false} disabled onChange={onChange} />);
    fireEvent.click(screen.getByRole("checkbox").closest("label") as HTMLElement);
    expect(onChange).not.toHaveBeenCalled();
  });
});
