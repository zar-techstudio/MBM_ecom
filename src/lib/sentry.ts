/*
 * Error reports to Sentry (project "mbm-website", studio account; launch plan W4). A small
 * reporter instead of Sentry's SDK: nothing extra loads for shoppers, and it runs the same on the
 * Cloudflare Worker and in the browser. Browser errors go through this site (/api/report), so ad
 * blockers that block sentry.io don't hide them; server errors are sent from instrumentation.ts.
 * Only the live site reports. The DSN is public by design (it can only send reports).
 */
export const SENTRY_DSN = "https://9508f66609e881771e23fefd9a176fa2@o4512403802292224.ingest.us.sentry.io/4512561729241088";

const dsn = new URL(SENTRY_DSN);
const projectId = dsn.pathname.replace(/\//g, "");
/** Where Sentry takes reports for this project. */
export const SENTRY_ENVELOPE_URL = `${dsn.protocol}//${dsn.host}/api/${projectId}/envelope/?sentry_key=${dsn.username}&sentry_version=7`;

type Frame = { function?: string; filename?: string; lineno?: number; colno?: number; in_app: boolean };

/** Stack lines from Chrome ("at fn (file:1:2)") and Firefox/Safari ("fn@file:1:2"), oldest call first. */
function framesOf(stack: string | undefined): Frame[] {
  if (!stack) return [];
  const frames: Frame[] = [];
  for (const line of stack.split("\n").slice(0, 50)) {
    const m = /^\s*at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?\s*$/.exec(line) ?? /^\s*(.*?)@(.+?):(\d+):(\d+)\s*$/.exec(line);
    if (!m) continue;
    const filename = m[2];
    frames.push({
      function: m[1] || "?",
      filename,
      lineno: Number(m[3]),
      colno: Number(m[4]),
      in_app: !/node_modules|chrome-extension:|moz-extension:|safari-extension:/.test(filename),
    });
  }
  return frames.reverse();
}

const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

export type ReportContext = {
  side: "browser" | "server";
  /** How it was caught: "onerror", "unhandledrejection", "error-screen", "request". */
  how: string;
  url?: string;
  userAgent?: string;
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
};

/** One error as a Sentry envelope (the text Sentry's envelope endpoint takes). */
export function sentryEnvelope(error: unknown, ctx: ReportContext) {
  const err = error instanceof Error ? error : null;
  const digest = typeof error === "object" && error !== null && "digest" in error ? String((error as { digest: unknown }).digest) : undefined;
  const event = {
    event_id: randomId(),
    timestamp: Date.now() / 1000,
    platform: "javascript",
    level: "error",
    environment: "production",
    exception: {
      values: [
        {
          type: err?.name || "Error",
          value: (err?.message || String(error)).slice(0, 2000),
          stacktrace: { frames: framesOf(err?.stack) },
          mechanism: { type: ctx.how, handled: ctx.how === "error-screen" },
        },
      ],
    },
    ...(ctx.url ? { request: { url: ctx.url, headers: ctx.userAgent ? { "User-Agent": ctx.userAgent } : {} } } : {}),
    tags: { side: ctx.side, ...(digest ? { digest } : {}), ...ctx.tags },
    extra: ctx.extra ?? {},
  };
  const header = { event_id: event.event_id, sent_at: new Date().toISOString(), dsn: SENTRY_DSN };
  return `${JSON.stringify(header)}\n${JSON.stringify({ type: "event" })}\n${JSON.stringify(event)}`;
}

/** The live site only: no reports from this computer, previews or the workers.dev address. */
export const reportsOn = (host: string) => host === "maqdoomsbigmall.com" || host === "www.maqdoomsbigmall.com";
