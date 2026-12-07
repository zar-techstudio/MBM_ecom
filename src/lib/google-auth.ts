import "server-only";

/*
 * "Continue with Google" (WEBSITE.md 2, W2). Google proves the email on this site's server; the ERP
 * then gives a session the same way as for an email code (WEBSITE.md 6, item 20). The Google keys
 * are Worker secrets (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET), never sent to page scripts.
 * Redirect links registered with Google: <site>/api/auth/google/callback (live and localhost:3100).
 */

export const GOOGLE_COOKIE = "mbg"; // state, PKCE verifier and where to go back, for 10 minutes
export const CALLBACK_PATH = "/api/auth/google/callback";

export const googleKeys = () => {
  const id = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  return id && secret ? { id, secret } : null;
};

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const randomToken = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
export async function challengeOf(verifier: string) {
  return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
}

/** Only a path on this site ("/checkout"), never another site. */
export const safeNext = (v: string | null | undefined) => (v && /^\/(?![/\\])/.test(v) ? v.slice(0, 200) : "/account");

/** Back to the page, with a flag the page reads (and removes) to finish signing in or say what went wrong. */
export function backTo(origin: string, next: string, flag: "google" | "google-error") {
  const url = new URL(next, origin);
  url.searchParams.set(flag === "google" ? "signin" : "signin_error", "google");
  return url;
}

export type GoogleUser = { email: string; google_id: string; name: string | null };

/**
 * Swap the code from Google for the signed-in person's ID token. The token comes straight from
 * Google over HTTPS, so its claims are checked (audience, issuer, expiry, verified email) without
 * fetching Google's signing keys (OpenID Connect Core 3.1.3.7).
 */
export async function googleUser(code: string, verifier: string, redirectUri: string): Promise<GoogleUser | null> {
  const keys = googleKeys();
  if (!keys) return null;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: keys.id,
      client_secret: keys.secret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const { id_token } = (await res.json()) as { id_token?: string };
  const part = id_token?.split(".")[1];
  if (!part) return null;
  const c = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(part.replace(/-/g, "+").replace(/_/g, "/")), (ch) => ch.charCodeAt(0)))) as {
    aud?: string;
    iss?: string;
    exp?: number;
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
  };
  const ok =
    c.aud === keys.id &&
    (c.iss === "https://accounts.google.com" || c.iss === "accounts.google.com") &&
    (c.exp ?? 0) * 1000 > Date.now() &&
    c.email_verified === true &&
    Boolean(c.sub && c.email);
  return ok ? { email: c.email!.toLowerCase(), google_id: c.sub!, name: c.name?.trim() || null } : null;
}
