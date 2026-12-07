import { NextResponse } from "next/server";
import { CALLBACK_PATH, GOOGLE_COOKIE, backTo, challengeOf, googleKeys, randomToken, safeNext } from "@/lib/google-auth";

/** GET /api/auth/google/start?next=/checkout: off to Google's account chooser. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const keys = googleKeys();
  if (!keys) return NextResponse.redirect(backTo(url.origin, next, "google-error"), 303);

  const state = randomToken();
  const verifier = randomToken();
  const google = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  google.search = new URLSearchParams({
    client_id: keys.id,
    redirect_uri: `${url.origin}${CALLBACK_PATH}`,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: await challengeOf(verifier),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();

  const res = NextResponse.redirect(google, 303);
  res.cookies.set(GOOGLE_COOKIE, JSON.stringify({ state, verifier, next }), {
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: 600,
  });
  return res;
}
