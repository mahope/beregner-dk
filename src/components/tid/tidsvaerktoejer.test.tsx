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

describe("pomodoro", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T12:00:00Z"));
  });

  const visning = () => screen.getByTestId("pomodoro-visning").textContent;

  test("med autostart går fokus over i en kørende kort pause", () => {
    render(<PomodoroVaerktoej />);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    });
    act(() => {
      vi.advanceTimersByTime(25 * 60_000 + 1_000);
    });
    expect(screen.getByText(/Næste: pomodoro 2 af 4/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Pause/ })).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    // 5 min. pause, of which about a minute has passed.
    expect(visning()).toMatch(/^0(3:5\d|4:0\d)$/);
    expect(screen.getByText(/1 pomodoro færdig/)).toBeTruthy();
  });

  test("uden autostart venter den korte pause på Start", () => {
    render(<PomodoroVaerktoej />);
    act(() => {
      fireEvent.click(screen.getByRole("checkbox", { name: "Start næste fase automatisk" }));
    });
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    });
    act(() => {
      vi.advanceTimersByTime(25 * 60_000 + 1_000);
    });
    expect(screen.getByText(/Næste: pomodoro 2 af 4/)).toBeTruthy();
    expect(visning()).toBe("05:00");
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(visning()).toBe("05:00");
    expect(screen.getByRole("button", { name: /^Start$/ })).toBeTruthy();
  });

  test("efter fire pomodoros kommer den lange pause", () => {
    render(<PomodoroVaerktoej />);
    for (let i = 0; i < 7; i++) {
      act(() => {
        fireEvent.click(screen.getByRole("button", { name: /Spring over/ }));
      });
    }
    expect(screen.getByText("Lang pause efter et helt sæt")).toBeTruthy();
    expect(visning()).toBe("15:00");
  });

  test("et tømt felt gør ikke fasen til 1 minut", () => {
    render(<PomodoroVaerktoej />);
    act(() => {
      fireEvent.change(screen.getByLabelText("Fokus"), { target: { value: "" } });
    });
    expect(visning()).toBe("25:00");
    act(() => {
      fireEvent.change(screen.getByLabelText("Fokus"), { target: { value: "40" } });
    });
    expect(visning()).toBe("40:00");
  });
});

describe("nedtælling", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // 13:00 in Copenhagen.
    vi.setSystemTime(new Date("2026-11-28T12:00:00Z"));
  });
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  const tal = () => Array.from(document.querySelectorAll("[data-tid-visning]")).map((el) => el.textContent);

  test("læser et delt link med dato, klokkeslæt og navn", () => {
    window.history.replaceState(null, "", "/nedtaelling?dato=2026-12-24&tid=18:00#navn=Julefrokost");
    render(medSprog(<NedtaellingUr />));
    expect(screen.getByText("Julefrokost")).toBeTruthy();
    // 24 December 18:00 CET is 26 days and 5 hours after 28 November 13:00.
    expect(tal()).toEqual(["26", "05", "00", "00"]);
    expect(screen.getByRole("button", { name: "Nytår" }).getAttribute("aria-pressed")).toBe("false");
  });

  test("stop fryser tallene, og start tæller videre fra uret", () => {
    window.history.replaceState(null, "", "/nedtaelling?dato=2026-11-28&tid=14:00");
    render(medSprog(<NedtaellingUr />));
    expect(tal()).toEqual(["0", "01", "00", "00"]);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Stop/ }));
    });
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(tal()).toEqual(["0", "01", "00", "00"]);
    expect(screen.getByText(/Nedtællingen er stoppet/)).toBeTruthy();
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    });
    expect(tal()).toEqual(["0", "00", "59", "50"]);
  });

  test("viser at tiden er nået for en dato, der er passeret", () => {
    window.history.replaceState(null, "", "/nedtaelling?dato=2026-11-01");
    render(medSprog(<NedtaellingUr />));
    expect(screen.getByText("Tiden er nået")).toBeTruthy();
  });

  test("hurtigvalget er kun markeret, indtil datoen ændres", () => {
    render(medSprog(<NedtaellingUr />));
    const nytaar = screen.getByRole("button", { name: "Nytår" });
    expect(nytaar.getAttribute("aria-pressed")).toBe("true");
    act(() => {
      fireEvent.change(screen.getByLabelText("Dato"), { target: { value: "2027-01-02" } });
    });
    expect(nytaar.getAttribute("aria-pressed")).toBe("false");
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
