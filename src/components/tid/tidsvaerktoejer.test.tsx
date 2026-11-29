import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { LocaleProvider } from "@/components/LocaleProvider";
import OmregnParBeregner from "@/components/OmregnParBeregner";
import { getDomainConfig } from "@/lib/domain-config";
import NedtaellingUr from "./NedtaellingUr";
import PomodoroVaerktoej from "./PomodoroVaerktoej";
import StopurVaerktoej from "./StopurVaerktoej";
import TimerVaerktoej from "./TimerVaerktoej";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const VAERKTOEJER = [
  ["stopur", StopurVaerktoej],
  ["timer", TimerVaerktoej],
  ["pomodoro", PomodoroVaerktoej],
  ["nedtaelling", NedtaellingUr],
] as const;

describe("ingen hydreringsfejl", () => {
  // The server renders at one moment and the browser hydrates at another. If
  // the first render read the clock, the two HTML strings would differ.
  test.each(VAERKTOEJER)("%s renderer det samme uanset klokken", (_navn, Komponent) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-31T22:59:58Z"));
    const foer = renderToString(<Komponent />);
    vi.setSystemTime(new Date("2027-06-15T08:00:00Z"));
    const efter = renderToString(<Komponent />);
    expect(efter).toBe(foer);
  });

  test("startvisningerne står i serverens HTML", () => {
    expect(renderToString(<StopurVaerktoej />)).toContain("00:00,00");
    expect(renderToString(<TimerVaerktoej />)).toContain("05:00");
    expect(renderToString(<PomodoroVaerktoej />)).toContain("25:00");
    expect(renderToString(<NedtaellingUr />)).toContain("Vælg en dato");
  });
});

describe("stopur", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T12:00:00Z"));
  });

  test("mellemrum starter og stopper, og tiden kommer fra uret", () => {
    render(<StopurVaerktoej />);
    act(() => {
      fireEvent.keyDown(window, { key: " " });
    });
    act(() => {
      vi.setSystemTime(new Date("2026-11-28T12:01:05.250Z"));
    });
    act(() => {
      fireEvent.keyDown(window, { key: " " });
    });
    expect(screen.getByTestId("stopur-visning").textContent).toBe("01:05,25");
    expect(screen.getByRole("button", { name: /Fortsæt/ })).toBeTruthy();
  });

  test("mellemrum i et felt eller på en knap starter ikke uret", () => {
    render(<StopurVaerktoej />);
    const knap = screen.getByRole("button", { name: /Start/ });
    act(() => {
      fireEvent.keyDown(knap, { key: " " });
    });
    expect(screen.getByRole("button", { name: /Start/ })).toBeTruthy();
  });

  test("omgange vises med nyeste øverst", () => {
    render(<StopurVaerktoej />);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    });
    for (const t of ["12:00:10Z", "12:00:15Z"]) {
      act(() => {
        vi.setSystemTime(new Date(`2026-11-28T${t}`));
      });
      act(() => {
        fireEvent.click(screen.getByRole("button", { name: /Omgang/ }));
      });
    }
    const raekker = screen.getAllByRole("row").slice(1);
    // In-progress lap first, then lap 2 (5 s, fastest), then lap 1 (10 s).
    expect(raekker[1].textContent).toContain("00:05,00");
    expect(raekker[1].textContent).toContain("Hurtigst");
    expect(raekker[2].textContent).toContain("00:10,00");
    expect(raekker[2].textContent).toContain("Langsomst");
  });
});

describe("timer", () => {
  test("hurtigvalg sætter tiden, og den går ned fra sluttidspunktet", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T12:00:00Z"));
    render(<TimerVaerktoej />);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "10 min." }));
    });
    expect(screen.getByTestId("timer-visning").textContent).toBe("10:00");
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    });
    act(() => {
      vi.setSystemTime(new Date("2026-11-28T12:03:30Z"));
      vi.advanceTimersByTime(250);
    });
    expect(screen.getByTestId("timer-visning").textContent).toBe("06:30");
  });

  test("viser at tiden er gået, når sluttidspunktet er nået", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T12:00:00Z"));
    render(<TimerVaerktoej />);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "1 min." }));
    });
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    });
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByTestId("timer-visning").textContent).toBe("00:00");
    expect(screen.getAllByText(/Tiden er gået/).length).toBeGreaterThan(0);
  });

  test("+1 min. på en kørende timer tæller videre ned fra den nye rest", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T12:00:00Z"));
    render(<TimerVaerktoej />);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    });
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByTestId("timer-visning").textContent).toBe("04:50");
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Læg et minut til" }));
    });
    expect(screen.getByTestId("timer-visning").textContent).toBe("05:50");
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByTestId("timer-visning").textContent).toBe("05:20");
  });

  test("felterne er låst, mens timeren kører, så et tastetryk ikke nulstiller den", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T12:00:00Z"));
    render(<TimerVaerktoej />);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    });
    const minutter = screen.getByLabelText("Minutter") as HTMLInputElement;
    expect(minutter.closest("fieldset")?.disabled).toBe(true);
    act(() => {
      fireEvent.change(minutter, { target: { value: "30" } });
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByTestId("timer-visning").textContent).toBe("04:50");
    expect(screen.getByRole("button", { name: /Pause/ })).toBeTruthy();
  });

  test("+1 min. på en timer, der ikke er startet, opdaterer felterne", () => {
    render(<TimerVaerktoej />);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Læg et minut til" }));
    });
    expect((screen.getByLabelText("Minutter") as HTMLInputElement).value).toBe("6");
    expect(screen.getByTestId("timer-visning").textContent).toBe("06:00");
  });
});

const medSprog = (el: React.ReactNode) => (
  <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
    {el}
  </LocaleProvider>
);

describe("omregner", () => {
  test("byt om beholder tallet og vender retningen", () => {
    render(medSprog(<OmregnParBeregner fra="tomme" til="cm" standard={55} />));
    expect(screen.getByText("55 tommer = 139,7 cm")).toBeTruthy();
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Byt om/ }));
    });
    expect(screen.getByText("139,7 cm = 55 tommer")).toBeTruthy();
  });

  test("temperatur tillader minusgrader", () => {
    render(medSprog(<OmregnParBeregner fra="fahrenheit" til="celsius" standard={-40} />));
    expect(screen.getByText("-40 °F = -40 °C")).toBeTruthy();
  });
});
