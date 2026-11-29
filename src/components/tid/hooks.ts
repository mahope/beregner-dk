"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type Genvej, genvejFor } from "@/lib/tidsvaerktoej";

/**
 * Shared browser plumbing for the time tools. The clocks themselves are pure
 * functions in `src/lib/tidsvaerktoej.ts`; these hooks only decide *when* to
 * look at the clock again and talk to the browser APIs.
 */

/**
 * The current time, refreshed while `aktiv`. Uses animation frames while the
 * tab is visible (smooth hundredths) and nothing while it is hidden: the
 * value is recomputed from `Date.now()` the moment the tab is shown again, so
 * a throttled background tab never shows a lagging clock.
 *
 * Returns 0 until the first effect has run, so the server render and the
 * first client render are identical (no hydration mismatch).
 */
export function useNu(aktiv: boolean, intervalMs = 0): number {
  const [nu, setNu] = useState(0);

  useEffect(() => {
    setNu(Date.now());
    if (!aktiv) return;
    let frame = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    const opdater = () => setNu(Date.now());
    if (intervalMs > 0) {
      timer = setInterval(opdater, intervalMs);
    } else {
      const loop = () => {
        opdater();
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    }
    const synlig = () => {
      if (document.visibilityState === "visible") opdater();
    };
    document.addEventListener("visibilitychange", synlig);
    return () => {
      cancelAnimationFrame(frame);
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", synlig);
    };
  }, [aktiv, intervalMs]);

  return nu;
}

type WakeLockSentinelLike = { release: () => Promise<void>; released?: boolean };
type WakeLockNavigator = Navigator & { wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> } };

/**
 * Keeps the screen on while `aktiv`, where the browser supports the Screen
 * Wake Lock API. The browser drops the lock when the tab is hidden, so it is
 * requested again when the tab comes back. Returns whether it is supported.
 */
export function useWakeLock(aktiv: boolean): boolean {
  const [understoettet, setUnderstoettet] = useState(false);

  useEffect(() => {
    const nav = navigator as WakeLockNavigator;
    setUnderstoettet(Boolean(nav.wakeLock));
    if (!aktiv || !nav.wakeLock) return;
    let laas: WakeLockSentinelLike | null = null;
    let faerdig = false;
    const hent = async () => {
      try {
        const ny = await nav.wakeLock!.request("screen");
        if (faerdig) await ny.release();
        else laas = ny;
      } catch {
        // Denied (battery saver, iframe policy): the tool works without it.
      }
    };
    const synlig = () => {
      if (document.visibilityState === "visible" && (!laas || laas.released)) void hent();
    };
    void hent();
    document.addEventListener("visibilitychange", synlig);
    return () => {
      faerdig = true;
      document.removeEventListener("visibilitychange", synlig);
      void laas?.release().catch(() => {});
    };
  }, [aktiv]);

  return understoettet;
}

/**
 * Space starts and stops, O records a lap, N resets. Ignored while typing in
 * a field and (for space) while a button has focus, so it never fights the
 * element the user is on. See `genvejFor`.
 */
export function useGenveje(handlinger: Partial<Record<Genvej, () => void>>): void {
  const ref = useRef(handlinger);
  ref.current = handlinger;

  useEffect(() => {
    const ved = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const mal = e.target instanceof HTMLElement ? e.target : null;
      const genvej = genvejFor(e.key, mal, e.ctrlKey || e.metaKey || e.altKey);
      const fn = genvej ? ref.current[genvej] : undefined;
      if (!fn) return;
      e.preventDefault();
      fn();
    };
    window.addEventListener("keydown", ved);
    return () => window.removeEventListener("keydown", ved);
  }, []);
}

type AudioContextCtor = typeof AudioContext;

/**
 * A short alarm made with Web Audio, so there is no sound file to download.
 * `forbered()` must be called from a click: browsers only allow audio that a
 * user gesture unlocked, and an unlocked context keeps working in a
 * background tab.
 */
export function useAlarmLyd() {
  const ctx = useRef<AudioContext | null>(null);

  const forbered = useCallback(() => {
    if (typeof window === "undefined") return;
    const Ctor: AudioContextCtor | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
    if (!Ctor) return;
    if (!ctx.current) ctx.current = new Ctor();
    void ctx.current.resume().catch(() => {});
  }, []);

  const spil = useCallback((gange = 3) => {
    const c = ctx.current;
    if (!c) return;
    const start = c.currentTime + 0.05;
    for (let i = 0; i < gange; i++) {
      for (let j = 0; j < 2; j++) {
        const t = start + i * 0.9 + j * 0.22;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "sine";
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        osc.connect(gain).connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      }
    }
  }, []);

  useEffect(() => () => void ctx.current?.close().catch(() => {}), []);

  return { forbered, spil };
}

export type NotifikationsStatus = "ukendt" | "ikke-understoettet" | "default" | "granted" | "denied";

/** Permission state for desktop notifications, and a way to ask for it. */
export function useNotifikation() {
  const [status, setStatus] = useState<NotifikationsStatus>("ukendt");

  useEffect(() => {
    setStatus(typeof Notification === "undefined" ? "ikke-understoettet" : Notification.permission);
  }, []);

  const spoerg = useCallback(async () => {
    if (typeof Notification === "undefined") return;
    try {
      setStatus(await Notification.requestPermission());
    } catch {
      setStatus(Notification.permission);
    }
  }, []);

  const send = useCallback((titel: string, tekst: string) => {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    try {
      const n = new Notification(titel, { body: tekst, tag: "minberegner-timer", requireInteraction: true });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch {
      // Some mobile browsers only allow notifications from a service worker.
    }
  }, []);

  return { status, spoerg, send };
}

/**
 * Calls `vedSlut` once when the instant `slutVed` is reached, also in a
 * background tab: a single timeout to the end (not a chain of ticks) is not
 * subject to Chrome's intensive throttling, and the visibility check catches
 * a tab that was frozen past the moment.
 */
export function useVedSlut(slutVed: number | null, vedSlut: () => void): void {
  const ref = useRef(vedSlut);
  ref.current = vedSlut;

  useEffect(() => {
    if (slutVed === null) return;
    let udloest = false;
    const tjek = () => {
      if (!udloest && Date.now() >= slutVed) {
        udloest = true;
        ref.current();
      }
    };
    const timer = setTimeout(tjek, Math.max(0, slutVed - Date.now()));
    // A backup in case the first timeout fired a few ms early.
    const interval = setInterval(tjek, 1000);
    document.addEventListener("visibilitychange", tjek);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tjek);
    };
  }, [slutVed]);
}
