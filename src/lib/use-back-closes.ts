"use client";

import { useEffect, useRef } from "react";

/**
 * Phones (reels, 7 Dec 2026: "swipe back closes the sheet, it doesn't leave the page"): while a
 * panel is open, Back or a swipe back closes it instead of leaving the page. Opening adds one step
 * to the browser history at the same address (or reuses one left by an earlier panel).
 *
 * Returns `dismiss`: use it for the panel's own close buttons, so they take that step back off and
 * Back never "does nothing". Links inside a panel just close it the normal way: going back in
 * history there could cancel the link's own navigation.
 */
export function useBackCloses(open: boolean, close: () => void) {
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  }, [close]);

  useEffect(() => {
    if (!open) return;
    // React may start a panel twice while developing; one history step is enough.
    if (!window.history.state?.mbmPanel) window.history.pushState({ ...window.history.state, mbmPanel: true }, "");
    const onPop = () => closeRef.current();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [open]);

  return () => {
    if (window.history.state?.mbmPanel) window.history.back(); // its popstate closes the panel
    else closeRef.current();
  };
}
