"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useLocaleOptional } from "@/components/LocaleProvider";
import { type AdPosition, getAdSenseSlot, hasAdFreePrefix, showsAds } from "@/lib/ads";
import { fromDomainSegmentPath } from "@/lib/domain-segment";

// Public path: prerendered pages see `/minberegner.dk/…` on the server.
function usePublicPathname() {
  const pathname = usePathname();
  return pathname ? fromDomainSegmentPath(pathname) : pathname;
}

/*
 * The only place with AdSense code (src/lib/ads-source.test.ts).
 *
 * Consent: Google's CMP (Privacy & messaging, TCF v2.3). The AdSense tag below
 * shows the published GDPR message itself and holds ad requests until the
 * visitor has chosen, so we never gate the script on our own banner.
 *
 * Speed: the tag is inserted after the first render, when the browser is idle
 * or at the first scroll or interaction, whichever comes first. Never in
 * <head>. Each slot reserves its full height in the server HTML.
 */

const AD_CLIENT = "ca-pub-1902871361369866";
const SCRIPT_URL = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`;
/** requestIdleCallback timeout: load at the latest this long after hydration. */
export const IDLE_TIMEOUT_MS = 4000;
const INTERACTION_EVENTS = ["scroll", "pointerdown", "keydown", "touchstart"] as const;

type AdQueue = { push: (request: Record<string, never>) => unknown };
type GoogleFc = {
  callbackQueue?: Array<Record<string, () => void>>;
  showRevocationMessage?: () => void;
};

declare global {
  interface Window {
    adsbygoogle?: AdQueue;
    googlefc?: GoogleFc;
  }
}

let scriptInserted = false;
let cancelScheduled: (() => void) | undefined;

function insertScript() {
  cancelScheduled?.();
  if (scriptInserted) return;
  scriptInserted = true;
  const script = document.createElement("script");
  script.src = SCRIPT_URL;
  script.async = true;
  script.crossOrigin = "anonymous";
  script.onerror = () => {
    // Blocked by an ad blocker or offline: the calculator must not care.
    script.remove();
    scriptInserted = false;
  };
  document.head.append(script);
}

/** Inserts the AdSense tag once: after load on idle (with a timeout), or at the first interaction. */
export function scheduleAdSenseScript() {
  if (scriptInserted || cancelScheduled) return;
  const onInteraction = () => insertScript();
  const listenerOptions = { passive: true, capture: true } as const;
  let idleHandle: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const requestIdle = () => {
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(insertScript, { timeout: IDLE_TIMEOUT_MS });
    } else {
      timer = setTimeout(insertScript, IDLE_TIMEOUT_MS);
    }
  };

  cancelScheduled = () => {
    cancelScheduled = undefined;
    for (const type of INTERACTION_EVENTS) window.removeEventListener(type, onInteraction, listenerOptions);
    window.removeEventListener("load", requestIdle);
    if (idleHandle !== undefined) window.cancelIdleCallback?.(idleHandle);
    if (timer !== undefined) clearTimeout(timer);
  };

  for (const type of INTERACTION_EVENTS) window.addEventListener(type, onInteraction, listenerOptions);
  // Idle time before the load event still competes with the page's own
  // resources. Wait for load, then for the first idle period.
  if (document.readyState === "complete") requestIdle();
  else window.addEventListener("load", requestIdle, { once: true });
}

/** Test hook: forget the module state between tests. */
export function resetAdSenseScriptForTests() {
  cancelScheduled?.();
  scriptInserted = false;
}

function AdUnit({ slot }: { slot: string }) {
  const adRef = useRef<HTMLModElement>(null);
  const requested = useRef<HTMLModElement>(null);

  useEffect(() => {
    const ad = adRef.current;
    if (!ad || requested.current === ad) return;
    requested.current = ad;
    // The queue is a plain array until the tag loads, then AdSense drains it.
    const queue: AdQueue = window.adsbygoogle ?? ([] as Record<string, never>[]);
    window.adsbygoogle = queue;
    try {
      queue.push({});
    } catch {
      // En afvist eller blokeret annonce må ikke påvirke beregneren.
    }
    scheduleAdSenseScript();
  }, []);

  return (
    <ins
      ref={adRef}
      className="adsbygoogle"
      style={{ display: "block", marginInline: "auto", width: 250, height: 250 }}
      data-ad-client={AD_CLIENT}
      data-ad-slot={slot}
    />
  );
}

/**
 * A reserved ad slot. The height is fixed per breakpoint and rendered on the
 * server, so an ad that loads late, or never, cannot shift the layout.
 * Renders nothing off the Danish domain, on ad-free paths, or with
 * NEXT_PUBLIC_ADSENSE_ENABLED=0.
 */
export function AdSlot({ position = "result" }: { position?: AdPosition }) {
  const locale = useLocaleOptional()?.locale;
  const pathname = usePublicPathname();
  if (!showsAds(locale, pathname)) return null;
  const slot = getAdSenseSlot(position);
  if (!slot) return null;
  return (
    <div
      data-ad-slot-reserved={position}
      className="mt-8 flex h-[18rem] flex-col items-center overflow-hidden md:h-[19rem] md:justify-center print:hidden"
    >
      <p className="mb-1 text-xs text-ink-3">Annonce</p>
      <AdUnit key={slot} slot={slot} />
    </div>
  );
}

function showRevocationMessage() {
  window.googlefc?.showRevocationMessage?.();
}

/** Footer link that reopens Google's consent message, so consent can be withdrawn. */
export function AdSettingsButton({ label }: { label: string }) {
  const pathname = usePublicPathname();
  if (pathname && hasAdFreePrefix(pathname)) return null;
  return (
    <button
      type="button"
      className="min-h-8 text-left underline underline-offset-2 transition-colors hover:text-ink"
      onClick={() => {
        // Google's documented pattern: queue the call until the CMP API exists.
        const fc: GoogleFc = window.googlefc ?? {};
        window.googlefc = fc;
        fc.callbackQueue ??= [];
        fc.callbackQueue.push({ CONSENT_API_READY: showRevocationMessage });
        // Pages without a slot have not loaded the tag yet. This click asks for it.
        insertScript();
      }}
    >
      {label}
    </button>
  );
}
