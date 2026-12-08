import { STATES } from "@/lib/states";

/* India Post's public PIN code directory (api.postalpincode.in). Answers are kept in memory for a
 * day; a slow or failed answer just means the shopper types the city and state themselves. */
const memory = new Map<string, { at: number; value: { city: string; state: string } | null }>();
const DAY = 24 * 3600 * 1000;
const WINDOW_MS = 10 * 60 * 1000;
const PER_WINDOW = 40;
const seen = new Map<string, number[]>();

const norm = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z]/g, "");

/** GET /api/pincode?pin=500002 → { city, state } (state as in the address form's list), or null. */
export async function GET(request: Request) {
  const pin = (new URL(request.url).searchParams.get("pin") ?? "").replace(/\D/g, "");
  const headers = { "Cache-Control": "public, max-age=86400" };
  if (!/^[1-9]\d{5}$/.test(pin)) return Response.json(null, { headers });
  const hit = memory.get(pin);
  if (hit && Date.now() - hit.at < DAY) return Response.json(hit.value, { headers });

  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const times = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= PER_WINDOW) return Response.json(null, { status: 429 });
  seen.set(ip, [...times, now]);
  if (seen.size > 5000) seen.clear();

  let value: { city: string; state: string } | null = null;
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: AbortSignal.timeout(4000) });
    const data = (await res.json()) as { Status?: string; PostOffice?: { District?: string; State?: string }[] | null }[];
    const office = data?.[0]?.Status === "Success" ? data[0].PostOffice?.[0] : null;
    const state = office?.State ? STATES.find((s) => norm(s) === norm(office.State!) || norm(s).startsWith(norm(office.State!))) : null;
    if (office?.District && state) value = { city: office.District, state };
  } catch {
    return Response.json(null, { headers: { "Cache-Control": "no-store" } });
  }
  memory.set(pin, { at: Date.now(), value });
  if (memory.size > 20000) memory.clear();
  return Response.json(value, { headers });
}
