import { render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { AarVaelger } from "./AarVaelger";

function Vaelger({ start, valg }: { start: number; valg: readonly number[] }) {
  const [aar, setAar] = useState(start);
  return (
    <>
      <AarVaelger aar={aar} valg={valg} onChange={setAar} />
      <output data-testid="valgt">{aar}</output>
    </>
  );
}

describe("AarVaelger and ?aar=", () => {
  afterEach(() => {
    window.history.replaceState({}, "", "/");
  });

  test("a link with ?aar=2027 opens the calculator on 2027", () => {
    window.history.replaceState({}, "", "/su?aar=2027");
    render(<Vaelger start={2026} valg={[2026, 2027]} />);
    expect(screen.getByTestId("valgt").textContent).toBe("2027");
    expect(screen.getByRole("radio", { name: "2027" })).toBeChecked();
  });

  test("without the parameter the page default stays selected", () => {
    window.history.replaceState({}, "", "/su");
    render(<Vaelger start={2026} valg={[2026, 2027]} />);
    expect(screen.getByTestId("valgt").textContent).toBe("2026");
  });

  test("a year the selector does not offer is ignored", () => {
    window.history.replaceState({}, "", "/su?aar=2031");
    const onChange = vi.fn();
    render(<AarVaelger aar={2026} valg={[2026, 2027]} onChange={onChange} />);
    expect(onChange).not.toHaveBeenCalled();
  });

  test("the parameter is applied once, so the reader can switch back", () => {
    window.history.replaceState({}, "", "/su?aar=2027");
    render(<Vaelger start={2026} valg={[2026, 2027]} />);
    screen.getByRole("radio", { name: "2026" }).click();
    expect(screen.getByTestId("valgt").textContent).toBe("2026");
  });
});
