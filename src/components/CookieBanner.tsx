"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ANALYTICS_ON,
  COOKIE_CHOICES_EVENT,
  readChoice,
  saveChoice,
  startAnalytics,
  stopAnalytics,
  type CookieChoice,
} from "@/lib/analytics";

/**
 * Asks once whether the visitor allows analytics cookies (PostHog, src/lib/analytics.ts). A small
 * card above the phone tab bar, bottom left on desktop; it waits for the intro to finish. "Cookie
 * choices" in the footer opens it again. Renders nothing while ANALYTICS_ON is false.
 */
export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ANALYTICS_ON) return;
    const choice = readChoice();
    if (choice === "yes") void startAnalytics();
    let timer = 0;
    if (!choice) {
      // after the intro (if it is playing) and a moment on the page
      const wait = () => {
        timer = window.setTimeout(() => (document.querySelector(".intro") ? wait() : setOpen(true)), 1500);
      };
      wait();
    }
    const reopen = () => setOpen(true);
    window.addEventListener(COOKIE_CHOICES_EVENT, reopen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(COOKIE_CHOICES_EVENT, reopen);
    };
  }, []);

  if (!open) return null;

  const choose = (choice: CookieChoice) => {
    saveChoice(choice);
    if (choice === "yes") void startAnalytics();
    else stopAnalytics();
    setOpen(false);
  };

  return (
    <div className="cookie" role="dialog" aria-label="Cookie choices">
      <p>
        We use cookies to see how our website is used, so we can make it better. Nothing you type is recorded.{" "}
        <Link href="/policies/privacy#cookies">Privacy policy</Link>
      </p>
      <div className="cookie-actions">
        <button type="button" className="cookie-no" onClick={() => choose("no")}>
          No thanks
        </button>
        <button type="button" className="cookie-yes" onClick={() => choose("yes")}>
          Accept
        </button>
      </div>
    </div>
  );
}

/** "Cookie choices" in the footer: opens the banner again. Hidden while analytics is off. */
export function CookieChoicesLink() {
  if (!ANALYTICS_ON) return null;
  return (
    <button type="button" className="sf-footer-btn" onClick={() => window.dispatchEvent(new Event(COOKIE_CHOICES_EVENT))}>
      Cookie choices
    </button>
  );
}
