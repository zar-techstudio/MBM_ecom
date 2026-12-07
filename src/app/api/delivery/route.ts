import { deliveryCheck } from "@/lib/extras-server";

const WINDOW_MS = 10 * 60 * 1000;
const PER_WINDOW = 30; // checks per device per 10 minutes (per server instance); each may ask the courier
const seen = new Map<string, number[]>();

/** GET /api/delivery?pin=500002&slug=… → the ERP's delivery estimate (src/lib/extras.ts), or
 * { error } in words the shopper can read. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const pin = (q.get("pin") ?? "").replace(/\D/g, "");
  const slug = (q.get("slug") ?? "").slice(0, 120) || null;
  const headers = { "Cache-Control": "no-store" };
  if (!/^[1-9]\d{5}$/.test(pin)) return Response.json({ error: "Enter a 6-digit PIN code" }, { status: 400, headers });
  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const times = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= PER_WINDOW)
    return Response.json({ error: "Too many checks. Please wait a few minutes." }, { status: 429, headers });
  seen.set(ip, [...times, now]);
  if (seen.size > 5000) seen.clear();
  const r = await deliveryCheck(pin, slug).catch(() => null);
  if (!r) return Response.json({ error: "We couldn't check that PIN code just now. Please try again." }, { status: 503, headers });
  return Response.json(r, { headers });
}
