"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, mergeAfterSignIn, refreshMe, setMe, type Me } from "@/lib/account";
import { useTurnstile } from "@/lib/turnstile";
import { CodeInput, type CodeState } from "./CodeInput";
import { PasswordField } from "./PasswordField";

// No SMS for now (owner): a mobile gets its code by WhatsApp, an email by email.
type Channel = "whatsapp" | "email";
const CHANNEL_TEXT: Record<Channel, string> = { whatsapp: "WhatsApp", email: "email" };

type Country = { code: string; dial: string; name: string };
const INDIA: Country = { code: "IN", dial: "+91", name: "India" };

// The ways and countries the ERP offers (asked once per visit).
type Options = { channels: Channel[]; countries: Country[]; google: boolean; password: boolean };
let optionsCache: Promise<Options> | null = null;
export function signInOptions() {
  optionsCache ??= api<{ channels?: string[]; countries?: Country[]; password?: boolean }>("signin-options")
    .then((o) => ({
      channels: (o.channels ?? []).filter((c): c is Channel => c === "whatsapp" || c === "email"),
      countries: o.countries?.length ? o.countries : [INDIA],
      // "Continue with Google" only once the ERP offers it (it gives the session).
      google: (o.channels ?? []).includes("google"),
      // passwords are optional; offered only once the ERP turns them on
      password: o.password === true,
    }))
    .catch(() => ({ channels: ["whatsapp"] as Channel[], countries: [INDIA], google: false, password: false }));
  return optionsCache;
}

/** After "Forgot password?" and a code: My profile opens its new-password form (no current
 * password needed for 15 minutes). From the account pages it goes there now; from checkout it
 * waits for the next visit, so paying isn't interrupted. */
export const NEW_PASSWORD_KEY = "mbm-new-password";
function askForNewPassword(go: (path: string) => void) {
  try {
    sessionStorage.setItem(NEW_PASSWORD_KEY, String(Date.now()));
  } catch {
    // storage refused: the shopper can still set one from My profile
  }
  if (window.location.pathname.startsWith("/account")) go("/account/profile");
}

/** Long enough to see the code checked, wrong or right (CodeInput); at once for "reduce motion". */
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pause = (ms: number) => new Promise((r) => window.setTimeout(r, still() ? 0 : ms));

/** A country's flag from its two letters (shown as letters where flags are not drawn). */
const flag = (code: string) => String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));

const isEmail = (v: string) => v.includes("@");
const digits = (v: string) => v.replace(/\D/g, "");
/** The number without its country code or a leading 0: 10 digits for India, 7 to 12 elsewhere. */
function localOf(v: string, c: Country) {
  const d = digits(v);
  if (c.code === "IN") return d.slice(-10);
  const dial = digits(c.dial);
  const rest = v.trim().startsWith("+") && d.startsWith(dial) ? d.slice(dial.length) : d;
  return rest.replace(/^0+/, "");
}
const mobileValid = (v: string, c: Country) => (c.code === "IN" ? localOf(v, c).length === 10 : /^\d{7,12}$/.test(localOf(v, c)));
/** What the ERP takes: 10 digits for India, + and the country code for numbers abroad. */
const fullNumber = (v: string, c: Country) => (c.code === "IN" ? localOf(v, c) : `${c.dial}${localOf(v, c)}`);

/** Google's "G", as its sign-in button guidelines ask. */
const GOOGLE_G = (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
    <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z" />
  </svg>
);

const WA = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.1L3.3 20.8l4.6-1.2A8.7 8.7 0 1 0 12 3.2z" />
    <path className="fill" d="M8.9 7.9c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.6 1 1.4 1.8 2.4 2.3.3.2.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .5-.2 1.1-.6 1.4-.5.4-1.4.7-2.3.5-1-.2-2.4-.8-3.7-2-1.3-1.2-2.1-2.6-2.3-3.5-.2-.9 0-1.7.4-2.1z" />
  </svg>
);

/**
 * Sign in with a mobile number (India or a country the ERP lists) or an email: the code comes by
 * WhatsApp (mobile) or by email, as the ERP offers. Or, once the ERP offers passwords, with the
 * same number or email and a password; "Forgot password?" signs in with a code and then asks for
 * a new one. Then (first time only) the shopper's name.
 * With mode "phone": add and confirm a mobile number on the signed-in account (needed before
 * checkout); if that number already has an account, this one joins it.
 * With mode "email": add, confirm or change the signed-in account's email (My profile); it then opens
 * this account by code, password and Google, and an empty account with that email joins this one.
 */
export function SignIn({
  title = "Sign in",
  onDone,
  mode = "signin",
  initial = "",
}: {
  title?: string;
  onDone?: (info?: { joined?: boolean }) => void;
  mode?: "signin" | "phone" | "email";
  /** What the box starts with (an email typed earlier, to confirm). */
  initial?: string;
}) {
  const phoneOnly = mode === "phone";
  const emailOnly = mode === "email";
  const adding = phoneOnly || emailOnly; // to the signed-in account, not signing in
  const router = useRouter();
  const [step, setStep] = useState<"target" | "code" | "name">("target");
  const [target, setTarget] = useState(initial);
  const [channels, setChannels] = useState<Channel[]>(["whatsapp"]);
  const [countries, setCountries] = useState<Country[]>([INDIA]);
  const [country, setCountry] = useState<Country>(INDIA);
  const [google, setGoogle] = useState(false);
  const [passwords, setPasswords] = useState(false); // the ERP offers passwords
  const [withPassword, setWithPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [reset, setReset] = useState(false); // "Forgot password?": a new one after the code
  const [code, setCode] = useState("");
  const [codeState, setCodeState] = useState<CodeState>("typing");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0); // seconds until "send again"
  const codeInput = useRef<HTMLInputElement>(null);
  const humanBox = useRef<HTMLDivElement>(null);
  const humanPass = useTurnstile(humanBox);

  useEffect(() => {
    let live = true;
    void signInOptions().then((o) => {
      if (!live) return;
      setChannels(o.channels);
      setCountries(o.countries);
      setGoogle(o.google);
      setPasswords(o.password);
    });
    // Back from Google without a session: say so once.
    const url = new URL(window.location.href);
    if (url.searchParams.get("signin_error") === "google") {
      url.searchParams.delete("signin_error");
      window.history.replaceState(window.history.state, "", url);
      window.setTimeout(() => setError("Signing in with Google didn't work. Please try again, or use a code."), 0);
    }
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  const email = emailOnly || (!phoneOnly && isEmail(target));
  const emailOffered = emailOnly || (!phoneOnly && channels.includes("email"));
  // The way the code goes for what was typed.
  const way: Channel = email ? "email" : "whatsapp";
  const sendTo = email ? target.trim() : fullNumber(target, country);
  const shown = email ? target.trim() : `${country.dial} ${localOf(target, country)}`;
  const valid = email ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(target.trim()) : mobileValid(target, country);

  /** Typing or pasting "+971 50…" picks that country (the longest matching code wins) and leaves the rest. */
  const changeTarget = (v: string) => {
    const d = digits(v);
    const match = v.trim().startsWith("+")
      ? countries.filter((c) => d.startsWith(digits(c.dial))).sort((a, b) => b.dial.length - a.dial.length)[0]
      : undefined;
    if (!match) return setTarget(v.slice(0, 120));
    if (match.dial !== country.dial) setCountry(match);
    setTarget(d.slice(digits(match.dial).length));
  };

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      const turnstile = await humanPass();
      await api("otp", {
        target: sendTo,
        channel: way,
        turnstile,
        ...(adding ? { purpose: mode } : {}),
      });
      setStep("code");
      setCode("");
      setCodeState("typing");
      setWait(30);
      window.setTimeout(() => codeInput.current?.focus(), 50);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  /** A wrong code: the ink drains with a red "!", then the boxes clear for another try. */
  const wrongCode = async (message: string) => {
    setCodeState("wrong");
    setError(message);
    await pause(950);
    setCode("");
    setCodeState("typing");
    codeInput.current?.focus();
  };

  const verify = async (value = code) => {
    if (value.length < 6 || busy) return;
    setBusy(true);
    setError(null);
    setCodeState("checking");
    try {
      if (adding) {
        const r = await api<{ ok: boolean; me?: Me; joined?: boolean; error?: string }>(
          phoneOnly ? "verify-phone" : "verify-email",
          phoneOnly ? { phone: sendTo, code: value } : { email: sendTo, code: value },
        );
        if (!r.ok) {
          await wrongCode(r.error ?? "That code didn't work. Please try again.");
          return;
        }
        setCodeState("right");
        await pause(1300);
        if (r.me) setMe(r.me);
        else await refreshMe();
        onDone?.({ joined: Boolean(r.joined) });
        return;
      }
      const r = await api<{ ok: boolean; needs_name?: boolean; error?: string }>("verify", {
        target: sendTo,
        code: value,
      });
      if (!r.ok) {
        await wrongCode(r.error ?? "That code didn't work. Please try again.");
        return;
      }
      setCodeState("right");
      await pause(1300);
      await mergeAfterSignIn();
      if (reset) askForNewPassword(router.push);
      if (r.needs_name) setStep("name");
      else onDone?.();
    } catch (e) {
      // not a wrong code (network, too many tries): keep the digits and say what happened
      setCodeState("typing");
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const saveName = async () => {
    setBusy(true);
    setError(null);
    try {
      setMe(await api<Me>("profile", { name }));
      onDone?.();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const signInWithPassword = async () => {
    setBusy(true);
    setError(null);
    try {
      const turnstile = await humanPass();
      const r = await api<{ ok: boolean; needs_name?: boolean; error?: string }>("password-signin", { target: sendTo, password, turnstile });
      if (!r.ok) {
        setError(r.error ?? "Wrong mobile number, email or password");
        return;
      }
      setPassword("");
      await mergeAfterSignIn();
      if (r.needs_name) setStep("name");
      else onDone?.();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  /** "Forgot password?": a code to the same number or email, then a new password. */
  const forgot = () => {
    setReset(true);
    setWithPassword(false);
    setPassword("");
    if (valid) void send();
  };

  const heading =
    step === "name" ? "Welcome! What should we call you?" : step === "code" && codeState === "right" ? "Verified" : step === "code" ? "Enter the code" : withPassword ? "Sign in with your password" : title;

  return (
    <div className="signin">
      {step === "name" || title ? <h2 className="co-h">{heading}</h2> : null}
      {step === "target" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void (withPassword ? signInWithPassword() : send());
          }}
        >
          <label className="field">
            <span>{emailOnly ? "Email" : phoneOnly ? "Mobile number" : emailOffered ? "Mobile number or email" : "Mobile number"}</span>
            <div className={`field-phone${email ? " is-email" : ""}`}>
              {email ? null : (
                <span className="field-cc">
                  <span aria-hidden="true">
                    {flag(country.code)} {country.dial}
                  </span>
                  <select
                    aria-label="Country code"
                    value={country.code}
                    onChange={(e) => setCountry(countries.find((c) => c.code === e.target.value) ?? INDIA)}
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name} ({c.dial})
                      </option>
                    ))}
                  </select>
                </span>
              )}
              <input
                type={emailOnly ? "email" : emailOffered ? "text" : "tel"}
                inputMode={emailOffered ? "email" : "numeric"}
                autoComplete={emailOnly ? "email" : emailOffered || withPassword ? "username" : "tel-national"}
                autoCapitalize="none"
                spellCheck={false}
                value={target}
                onChange={(e) => changeTarget(e.target.value)}
                placeholder={emailOnly ? "name@example.com" : emailOffered ? "Mobile number or email" : country.code === "IN" ? "10-digit number" : "Mobile number"}
                required
              />
            </div>
          </label>
          {withPassword ? (
            <>
              <PasswordField
                label="Password"
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
                autoFocus
                hint="Signed up with a code or Google? You don’t have a password yet: sign in that way, then set one in My profile."
              />
              <button className="co-btn signin-send" disabled={busy || !valid || !password}>
                {busy ? "Signing in…" : "Sign in"}
              </button>
              <p className="co-small signin-alt">
                <button type="button" className="co-link" onClick={forgot} disabled={busy || !valid}>
                  Forgot password?
                </button>
                {" · "}
                <button type="button" className="co-link" onClick={() => setWithPassword(false)}>
                  Use a code instead
                </button>
              </p>
            </>
          ) : (
            <>
              <p className="co-small signin-note">
                We&rsquo;ll send a one-time code by {CHANNEL_TEXT[way]}.{passwords || adding ? null : " No password needed."}
              </p>
              <button className="co-btn signin-send" disabled={busy || !valid}>
                {way === "whatsapp" ? WA : null}
                {busy ? "Sending…" : "Send Verification Code"}
              </button>
              {passwords && !adding ? (
                <p className="co-small signin-alt">
                  <button
                    type="button"
                    className="co-link"
                    onClick={() => {
                      setReset(false);
                      setError(null);
                      setWithPassword(true);
                    }}
                  >
                    Use a password instead
                  </button>
                </p>
              ) : null}
            </>
          )}
          {google && !adding ? (
            <>
              <p className="signin-or">
                <span>or</span>
              </p>
              <a className="signin-google" href={`/api/auth/google/start?next=${encodeURIComponent(window.location.pathname + window.location.search)}`}>
                {GOOGLE_G}
                Continue with Google
              </a>
            </>
          ) : null}
        </form>
      ) : step === "code" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void verify();
          }}
        >
          <p className="otp-sent">
            {codeState === "right" ? (
              adding ? (
                <>Confirmed. It&rsquo;s on your account now.</>
              ) : (
                <>You&rsquo;re signed in to MAQDOOM&rsquo;S Big Mall.</>
              )
            ) : (
              <>
                Enter the 6-digit code we sent by {CHANNEL_TEXT[way]} to <strong>{shown}</strong>
              </>
            )}
          </p>
          <CodeInput
            ref={codeInput}
            value={code}
            state={codeState}
            label={`6-digit code sent to ${shown}`}
            onChange={(v) => {
              setCode(v);
              if (error) setError(null);
              if (v.length === 6) void verify(v);
            }}
          />
          {codeState === "right" ? null : (
            <>
              <p className="otp-resend">
                <button type="button" onClick={() => void send()} disabled={busy || wait > 0}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" />
                  </svg>
                  Resend code
                </button>
                {wait > 0 ? <span>Resend in 0:{String(wait).padStart(2, "0")}</span> : null}
              </p>
              <p className="co-small otp-change">
                <button type="button" className="co-link" onClick={() => setStep("target")}>
                  {email ? "Change email" : "Change number"}
                </button>
              </p>
            </>
          )}
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveName();
          }}
        >
          <label className="field">
            <span>Your name</span>
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} autoComplete="name" required autoFocus />
          </label>
          <button className="co-btn" disabled={busy || !name.trim()}>
            {busy ? "Saving…" : "Continue"}
          </button>
        </form>
      )}
      {/* Cloudflare's check: unseen unless it asks the visitor to tick a box. */}
      <div ref={humanBox} className="signin-human" />
      {error ? (
        <p className="co-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
