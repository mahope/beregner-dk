"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * A <Link> that prefetches when the visitor points at, touches or focuses it,
 * not when it scrolls into view. Use it in long link lists: a plain <Link>
 * there downloads the data and JavaScript of every visible page up front.
 */
export function IntentLink(props: Omit<ComponentProps<typeof Link>, "prefetch" | "onMouseEnter" | "onTouchStart" | "onFocus">) {
  const [intent, setIntent] = useState(false);
  const prefetchNow = () => setIntent(true);
  return (
    <Link
      {...props}
      prefetch={intent ? null : false}
      onMouseEnter={prefetchNow}
      onTouchStart={prefetchNow}
      onFocus={prefetchNow}
    />
  );
}
