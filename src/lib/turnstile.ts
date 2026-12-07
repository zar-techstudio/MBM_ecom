"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

/*
 * Cloudflare Turnstile on "Send code" (launch plan W2): proves a person asked, so bots can't use the
 * sign-in form to send WhatsApp or email codes to strangers. The widget waits unseen and runs when
 * a code is asked for; it shows only if Cloudflare wants the visitor to tick a box. The site's
 * server checks the pass with Cloudflare before asking the ERP to send (shop-api.ts, checkHuman).
 * Widget "MBM website" in the studio's Cloudflare account; the site key is public by design.
 */
export const TURNSTILE_SITE_KEY = "0x4AAAAAAGklol7tdeA7arIk";
/** On this computer (localhost, not a hostname on the widget) Cloudflare's test key is used instead:
 * "1x00000000000000000000AA" always passes, "3x00000000000000000000FF" always shows the tick box
 * (set NEXT_PUBLIC_TURNSTILE_DEV_KEY to try it). Pair it with the matching test secret in
 * .env.development.local (1x…AA passes, 2x…AA fails). */
const siteKey = () =>
  /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
    ? (process.env.NEXT_PUBLIC_TURNSTILE_DEV_KEY ?? "1x00000000000000000000AA")
    : TURNSTILE_SITE_KEY;

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  execute: (id: string) => void;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let script: Promise<Turnstile | null> | null = null;
function loadTurnstile() {
  script ??= new Promise((resolve) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve(window.turnstile ?? null);
    s.onerror = () => {
      script = null; // try again next time
      resolve(null);
    };
    document.head.appendChild(s);
  });
  return script;
}

/** Renders the hidden widget into `box`; `getToken()` runs it and gives a one-use pass (null if none). */
export function useTurnstile(box: RefObject<HTMLDivElement | null>) {
  const widget = useRef<{ ts: Turnstile; id: string } | null>(null);
  const waiting = useRef<((token: string | null) => void) | null>(null);

  useEffect(() => {
    let live = true;
    void loadTurnstile().then((ts) => {
      if (!live || !ts || !box.current) return;
      const answer = (token: string | null) => {
        waiting.current?.(token);
        waiting.current = null;
      };
      const id = ts.render(box.current, {
        sitekey: siteKey(),
        execution: "execute",
        appearance: "interaction-only",
        size: "flexible",
        theme: "light",
        action: "send-code",
        callback: (token: string) => answer(token),
        "error-callback": () => answer(null),
      });
      widget.current = { ts, id };
    });
    return () => {
      live = false;
      if (widget.current) widget.current.ts.remove(widget.current.id);
      widget.current = null;
    };
  }, [box]);

  return useCallback(async (): Promise<string | null> => {
    // Wait up to ~8 s for the widget to load on a slow connection.
    for (let i = 0; i < 40 && !widget.current; i++) await new Promise((r) => setTimeout(r, 200));
    const w = widget.current;
    if (!w) return null;
    const token = await new Promise<string | null>((resolve) => {
      const timer = window.setTimeout(() => resolve(null), 60_000); // a visitor ticking the box may take a while
      waiting.current = (t) => {
        window.clearTimeout(timer);
        resolve(t);
      };
      w.ts.execute(w.id);
    });
    w.ts.reset(w.id); // a pass works once; the next "Send again" gets a fresh one
    return token;
  }, []);
}
