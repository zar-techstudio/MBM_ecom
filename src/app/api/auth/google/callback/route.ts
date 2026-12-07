import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { CALLBACK_PATH, GOOGLE_COOKIE, backTo, googleUser, safeNext } from "@/lib/google-auth";
import { erpPost, setSession } from "@/lib/shop-api";

/**
 * GET /api/auth/google/callback?code&state: Google sends the shopper back here. Check the state,
 * get the verified email from Google, ask the ERP for a session (same rules as an email code), set
 * the session cookie and go back to the page they came from.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const jar = await cookies();
  let saved: { state?: string; verifier?: string; next?: string } = {};
  try {
    saved = JSON.parse(jar.get(GOOGLE_COOKIE)?.value ?? "{}");
  } catch {}
  jar.delete({ name: GOOGLE_COOKIE, path: "/api/auth/google" });
  const next = safeNext(saved.next);
  const fail = () => NextResponse.redirect(backTo(url.origin, next, "google-error"), 303);

  const code = url.searchParams.get("code");
  if (!code || !saved.state || !saved.verifier || url.searchParams.get("state") !== saved.state) return fail();

  try {
    const user = await googleUser(code, saved.verifier, `${url.origin}${CALLBACK_PATH}`);
    if (!user) return fail();
    const ip = request.headers.get("cf-connecting-ip");
    const r = await erpPost<{ session?: string; expires_in_days?: number }>("/api/shop/google", user, ip);
    if (!r.session) return fail();
    await setSession(r.session, r.expires_in_days ?? 60);
    return NextResponse.redirect(backTo(url.origin, next, "google"), 303);
  } catch {
    return fail();
  }
}
