import type { Instrumentation } from "next";
import { SENTRY_ENVELOPE_URL, sentryEnvelope } from "./lib/sentry";

/** Errors on the site's server (pages, API routes) go to Sentry; only on the live Worker. */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NODE_ENV !== "production") return;
  const header = (name: string) => {
    const v = request.headers[name];
    return Array.isArray(v) ? v[0] : v;
  };
  const host = header("host") ?? "maqdoomsbigmall.com";
  const body = sentryEnvelope(err, {
    side: "server",
    how: "request",
    url: `https://${host}${request.path}`,
    userAgent: header("user-agent"),
    tags: { route: context.routePath, route_type: context.routeType, method: request.method },
    extra: { renderSource: context.renderSource },
  });
  await fetch(SENTRY_ENVELOPE_URL, { method: "POST", body }).catch(() => {});
};
