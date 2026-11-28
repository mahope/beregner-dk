import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { InputField } from "@/components/InputField";
import { NumberInput } from "./NumberInput";

afterEach(cleanup);

function Controlled({ initial = null, onValue }: { initial?: number | null; onValue?: (v: number | null) => void }) {
  const [value, setValue] = useState<number | null>(initial);
  return (
    <>
      <NumberInput
        label="Længde"
        unit="m"
        value={value}
        onValueChange={(v) => {
          setValue(v);
          onValue?.(v);
        }}
      />
      <output data-testid="value">{value === null ? "tom" : String(value)}</output>
    </>
  );
}

describe("NumberInput", () => {
  test("is a text field with a decimal keyboard, label and unit", () => {
    render(<Controlled />);
    const input = screen.getByLabelText("Længde");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByText("m")).toHaveAttribute("aria-hidden", "true");
  });

  test("'4,5' gives 4.5, not 45", () => {
    render(<Controlled />);
    const input = screen.getByLabelText("Længde");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "4,5" } });
    expect(screen.getByTestId("value").textContent).toBe("4.5");
    fireEvent.blur(input);
    expect(input).toHaveValue("4,5");
  });

  test("'1.500.000' gives 1500000 and keeps Danish grouping after blur", () => {
    render(<Controlled />);
    const input = screen.getByLabelText("Længde");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "1500000" } });
    fireEvent.blur(input);
    expect(screen.getByTestId("value").textContent).toBe("1500000");
    expect(input).toHaveValue("1.500.000");
  });

  test("a cleared field stays empty instead of snapping to 0", () => {
    render(<Controlled initial={5000} />);
    const input = screen.getByLabelText("Længde");
    expect(input).toHaveValue("5.000");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getByTestId("value").textContent).toBe("tom");
    fireEvent.blur(input);
    expect(input).toHaveValue("");
  });

  test("typing after clearing does not keep a leading zero", () => {
    render(<Controlled initial={5000} />);
    const input = screen.getByLabelText("Længde");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.change(input, { target: { value: "15000" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("15.000");
  });

  test("shows an error for text that is not a number, after blur", () => {
    const onValue = vi.fn();
    render(<Controlled onValue={onValue} />);
    const input = screen.getByLabelText("Længde");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "12kr" } });
    expect(onValue).toHaveBeenLastCalledWith(null);
    fireEvent.blur(input);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert").textContent).not.toBe("");
  });

  test("follows outside value changes while not focused", () => {
    const { rerender } = render(<NumberInput label="Beløb" value={100} onValueChange={() => {}} />);
    rerender(<NumberInput label="Beløb" value={2500} onValueChange={() => {}} />);
    expect(screen.getByLabelText("Beløb")).toHaveValue("2.500");
  });
});

describe("InputField on NumberInput", () => {
  function Legacy() {
    const [v, setV] = useState(82);
    return (
      <>
        <InputField label="Vægt" value={v} onChange={setV} min={0} max={300} unit="kg" />
        <output data-testid="legacy">{v}</output>
      </>
    );
  }

  test("parses a decimal comma for the 11 legacy callers", () => {
    render(<Legacy />);
    const input = screen.getByLabelText("Vægt");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "82,5" } });
    expect(screen.getByTestId("legacy").textContent).toBe("82.5");
  });

  test("reports 0 for an empty field but leaves the field empty", () => {
    render(<Legacy />);
    const input = screen.getByLabelText("Vægt");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.blur(input);
    expect(screen.getByTestId("legacy").textContent).toBe("0");
    expect(input).toHaveValue("");
  });
});
