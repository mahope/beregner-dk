import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { InputField } from "./InputField";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";

afterEach(cleanup);

function renderIn(locale: "da" | "se", onChange: (v: number) => void) {
  const config = getDomainConfig(locale === "se" ? "beraknare.se" : "localhost");
  return render(
    <LocaleProvider locale={locale} domainConfig={config}>
      <InputField label="Vægt" value={70} onChange={onChange} step={0.01} unit="kg" />
    </LocaleProvider>,
  );
}

describe("InputField", () => {
  test("Danish pages get the redesigned text field with Danish parsing", () => {
    const onChange = vi.fn();
    renderIn("da", onChange);
    const input = screen.getByLabelText("Vægt");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("inputmode", "decimal");
    fireEvent.change(input, { target: { value: "70,5" } });
    expect(onChange).toHaveBeenLastCalledWith(70.5);
  });

  test("the frozen non-Danish site keeps the pre-redesign number field", async () => {
    const onChange = vi.fn();
    renderIn("se", onChange);
    const input = await screen.findByLabelText("Vægt");
    expect(input).toHaveAttribute("type", "number");
    expect(input).toHaveAttribute("step", "0.01");
    expect(input).not.toHaveAttribute("inputmode");
    fireEvent.change(input, { target: { value: "70.5" } });
    expect(onChange).toHaveBeenLastCalledWith(70.5);
  });
});
