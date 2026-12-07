import { SENTRY_DSN, SENTRY_ENVELOPE_URL } from "@/lib/sentry";

/*
 * POST /api/report: a browser error report (a Sentry envelope from src/lib/report-client.ts),
 * passed on to Sentry. Only envelopes for this site's own project, at most 64 KB, and at most
 * 30 a minute from one address (per Worker copy), so it can't be used to send anything else.
 */
const LIMIT = 30;
const recent = new Map<string, { at: number; n: number }>();

export async function POST(request: Request) {
  const ip = request.headers.get("cf-connecting-ip") ?? "?";
  const now = Date.now();
  const r = recent.get(ip);
  if (r && now - r.at < 60_000) {
    if (++r.n > LIMIT) return new Response(null, { status: 429 });
  } else {
    if (recent.size > 5000) recent.clear();
    recent.set(ip, { at: now, n: 1 });
  }

  const body = await request.text();
  if (!body || body.length > 64_000) return new Response(null, { status: 400 });
  try {
    const header = JSON.parse(body.slice(0, body.indexOf("\n"))) as { dsn?: string };
    if (header.dsn !== SENTRY_DSN) return new Response(null, { status: 400 });
  } catch {
    return new Response(null, { status: 400 });
  }
  const res = await fetch(SENTRY_ENVELOPE_URL, { method: "POST", body }).catch(() => null);
  return new Response(null, { status: res?.ok ? 202 : 502 });
}
