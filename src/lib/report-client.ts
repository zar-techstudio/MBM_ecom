import { reportsOn, sentryEnvelope } from "./sentry";

/*
 * Browser errors to Sentry, through this site (/api/report). At most 5 reports per page view and
 * each message once, so one broken loop can't flood the project. Noise from browsers and
 * extensions is left out, and so is a tab left open across a deploy (ErrorScreen reloads it).
 */
const IGNORE = /ResizeObserver loop|Script error\.?$|Non-Error promise rejection captured|ChunkLoadError|Loading (CSS )?chunk|dynamically imported module|Importing a module script failed|error loading dynamically|NetworkError when attempting to fetch|Failed to fetch|Load failed|AbortError/i;

let sent = 0;
const seen = new Set<string>();

export function reportClientError(error: unknown, how: string) {
  if (typeof window === "undefined" || !reportsOn(window.location.hostname)) return;
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  const stack = error instanceof Error ? (error.stack ?? "") : "";
  if (IGNORE.test(message) || /chrome-extension:|moz-extension:|safari-extension:/.test(stack)) return;
  if (sent >= 5 || seen.has(message)) return;
  sent++;
  seen.add(message);
  const body = sentryEnvelope(error, { side: "browser", how, url: window.location.href, userAgent: navigator.userAgent });
  try {
    void fetch("/api/report", { method: "POST", body, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => {});
  } catch {}
}
