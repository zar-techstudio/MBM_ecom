import { reportClientError } from "./lib/report-client";

// Browser errors that nothing caught go to Sentry (src/lib/sentry.ts). Errors a page's error
// screen shows are reported by ErrorScreen.
window.addEventListener("error", (e) => reportClientError(e.error ?? e.message, "onerror"));
window.addEventListener("unhandledrejection", (e) => reportClientError(e.reason, "unhandledrejection"));
