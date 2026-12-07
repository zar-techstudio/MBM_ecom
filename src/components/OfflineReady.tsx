"use client";

import { useEffect } from "react";

/** Registers `public/sw.js`, which only shows `public/offline.html` when a page can't be reached
 * (no signal). Live site only: `next dev` is left without it. */
export function OfflineReady() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);
  return null;
}
