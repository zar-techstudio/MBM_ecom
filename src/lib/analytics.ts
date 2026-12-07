import { reportsOn } from "./sentry";

/**
 * Visitor analytics with PostHog (owner, 8 Dec 2026): pages, taps, heatmaps and session recordings,
 * only after the visitor taps Accept on the cookie banner (CookieBanner). Nothing loads before that,
 * and only on the live site. Switched off until launch day: set ANALYTICS_ON to true then
 * (WEBSITE.md 5.7). The project key is public by design (write-only), like Sentry's DSN.
 */
export const ANALYTICS_ON = false;

const KEY = "phc_rnPn486xc8BbgTCK4f2CTqMZ5RX9ALfRSZzkL8avE7D9";
const CHOICE_KEY = "mbm-cookies";
/** Fired to open the cookie banner again ("Cookie choices" in the footer). */
export const COOKIE_CHOICES_EVENT = "mbm-cookie-choices";

export type CookieChoice = "yes" | "no";

export function readChoice(): CookieChoice | null {
  try {
    const v = localStorage.getItem(CHOICE_KEY);
    return v === "yes" || v === "no" ? v : null;
  } catch {
    return null;
  }
}

export function saveChoice(choice: CookieChoice) {
  try {
    localStorage.setItem(CHOICE_KEY, choice);
  } catch {
    // private windows may refuse storage; the banner simply asks again next visit
  }
}

let posthog: typeof import("posthog-js").default | null = null;

/** Loads PostHog (its own file, so shoppers who say no never download it) and starts it. */
export async function startAnalytics() {
  if (!ANALYTICS_ON || !reportsOn(window.location.hostname)) return;
  if (posthog) return posthog.opt_in_capturing();
  posthog = (await import("posthog-js")).default;
  posthog.init(KEY, {
    api_host: "https://us.i.posthog.com",
    ui_host: "https://us.posthog.com",
    // anonymous visitors only: we never tell PostHog who a shopper is
    person_profiles: "identified_only",
    capture_pageview: "history_change",
    capture_pageleave: true,
    disable_surveys: true,
    session_recording: {
      // nothing typed is recorded, and the text of the account, checkout, order and invoice pages
      // (names, mobiles, addresses, amounts) shows as blocks in recordings
      maskAllInputs: true,
      maskTextSelector: "main.ac, main.co, .ph-mask",
    },
  });
}

/** After "No thanks": stops PostHog if it was running and forgets this browser. */
export function stopAnalytics() {
  if (!posthog) return;
  posthog.opt_out_capturing();
  posthog.reset();
}
