"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, refreshMe, setMe, type Me } from "@/lib/account";
import { usePoints } from "@/lib/account-data";
import { formatINR, formatMobile } from "@/lib/site";
import { PASSWORD_RULE, PasswordField, passwordProblem } from "../PasswordField";
import { NEW_PASSWORD_KEY, SignIn, signInOptions } from "../SignIn";
import { AccountShell, Chevron, SignOutButton, shopWhatsApp } from "./AccountShell";

/** My profile: details shown plainly with an Edit button, points at a glance, and the data controls.
 *  The mobile and the email are added, confirmed or changed with a code (WEBSITE.md 6, item 36). */
export function ProfileView() {
  return (
    <AccountShell title="My profile" intro="Your details and your account.">
      {(me) => <Profile me={me} />}
    </AccountShell>
  );
}

function Profile({ me }: { me: Me }) {
  const points = usePoints(true);
  const [form, setForm] = useState<{ name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // adding (or changing) the mobile or the email with a code, and what happened last
  const [adding, setAdding] = useState<"phone" | "email" | null>(null);
  const [added, setAdded] = useState<{ what: "phone" | "email"; joined: boolean } | null>(null);
  const mobile = me.phone ? formatMobile(me.phone) : null;
  const emailAction = !me.email ? "Add email" : me.email_verified ? "Change" : "Confirm";

  const open = (what: "phone" | "email") => {
    setForm(null);
    setAdded(null);
    setAdding(what);
  };

  const save = async () => {
    if (!form) return;
    setError(null);
    setSaving(true);
    try {
      // the email is changed only with a code (below), so it is sent back as it is
      setMe(await api<Me>("profile", { name: form.name, email: me.email }));
      setForm(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <section className="ac-section" aria-label="Personal details">
        <div className="ac-section-head">
          <h2>Personal details</h2>
          {form || adding ? null : (
            <button type="button" className="ac-link" onClick={() => setForm({ name: me.name ?? "" })}>
              Edit
            </button>
          )}
        </div>
        {form ? (
          <form
            className="ac-form"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <label className="field">
              <span>Name</span>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.slice(0, 80) })} autoComplete="name" required />
            </label>
            <div className="ac-form-actions">
              <button className="ac-btn" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </button>
              <button type="button" className="ac-link is-quiet" onClick={() => setForm(null)}>
                Cancel
              </button>
            </div>
            {error ? <p className="ac-error">{error}</p> : null}
          </form>
        ) : (
          <dl className="ac-details">
            <div>
              <dt>Name</dt>
              <dd>{me.name || "—"}</dd>
            </div>
            <div>
              <dt>Mobile</dt>
              <dd>
                {mobile ?? "Not added yet"}
                {mobile && me.phone_verified !== false ? <span className="ac-chip is-good">Verified</span> : null}
                {mobile || adding ? null : (
                  <button type="button" className="ac-link ac-dd-action" onClick={() => open("phone")}>
                    Add mobile number
                  </button>
                )}
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                {me.email || "Not added yet"}
                {me.email ? (
                  me.email_verified ? (
                    <span className="ac-chip is-good">Verified</span>
                  ) : (
                    <span className="ac-chip is-moving">Not confirmed</span>
                  )
                ) : null}
                {adding ? null : (
                  <button type="button" className="ac-link ac-dd-action" onClick={() => open("email")}>
                    {emailAction}
                  </button>
                )}
              </dd>
            </div>
          </dl>
        )}
        {adding ? (
          <div className="ac-add">
            <p className="ac-muted">
              {adding === "phone"
                ? "We’ll send a code by WhatsApp to confirm your number. If it already has an account with us (showroom bills or points), the two join into one."
                : me.email_verified
                  ? "We’ll send a code to your new email. After that, your old email no longer signs you in."
                  : "We’ll send a code to confirm your email. Then you can sign in with it too, and an empty account with this email joins this one."}
            </p>
            <SignIn
              key={adding}
              title=""
              mode={adding}
              initial={adding === "email" && me.email && !me.email_verified ? me.email : ""}
              onDone={(i) => {
                setAdded({ what: adding, joined: Boolean(i?.joined) });
                setAdding(null);
              }}
            />
            <button type="button" className="ac-link is-quiet" onClick={() => setAdding(null)}>
              Cancel
            </button>
          </div>
        ) : null}
        {added ? (
          <p className="ac-ok" role="status">
            {added.joined
              ? "Your accounts are now joined: everything is in this one."
              : added.what === "phone"
                ? "Mobile number added."
                : "Email confirmed. You can sign in with it now."}
          </p>
        ) : null}
        <p className="ac-muted">
          Your mobile number links your online orders and showroom bills, and your points. A confirmed email signs you in to the same account.
        </p>
      </section>

      <PasswordSection hasPassword={me.has_password === true} signInAs={signInIds(me)} />

      {points ? (
        <Link href="/account/rewards" className="ac-strip is-green">
          <span>
            <strong>{points.balance} points</strong>
            <small>worth {formatINR(points.balance * points.point_value_paise)} · see your rewards</small>
          </span>
          <Chevron />
        </Link>
      ) : null}

      <section className="ac-section" aria-label="Your data">
        <h2>Your data</h2>
        <ul className="ac-menu">
          <li>
            <Link href="/policies/privacy" className="ac-row">
              <span className="ac-row-text">
                <strong>Privacy policy</strong>
                <span>What we keep, why, and who sees it</span>
              </span>
              <Chevron />
            </Link>
          </li>
          <li>
            <a
              href={shopWhatsApp(`please delete my account and my data. My mobile number is ${mobile ?? "(not added)"}.`)}
              className="ac-row"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="ac-row-text">
                <strong className="is-danger">Delete my account</strong>
                <span>Ask us on WhatsApp; we remove your account and data, except bills the law asks us to keep.</span>
              </span>
              <Chevron />
            </a>
          </li>
        </ul>
      </section>

      <div className="ac-phone-only">
        <SignOutButton />
      </div>
    </>
  );
}

/**
 * An optional password, on top of codes (launch plan E4). Shown only once the ERP offers passwords.
 * The current password isn't needed for the first one, or within 15 minutes of signing in with a code.
 */
/** What opens this account with a password: the verified mobile, and the email only once it is verified
 *  (an email typed in the profile is a contact detail; WEBSITE.md 6, item 36). */
function signInIds(me: Me): { id: string | null; words: string } {
  const phone = me.phone && me.phone_verified !== false ? me.phone : null;
  const email = me.email && me.email_verified ? me.email : null;
  return {
    id: phone ?? email,
    words: phone && email ? "your mobile number or email" : phone ? "your mobile number" : email ? "your email" : "your mobile number",
  };
}

function PasswordSection({ hasPassword, signInAs }: { hasPassword: boolean; signInAs: { id: string | null; words: string } }) {
  const [offered, setOffered] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [fresh, setFresh] = useState(false); // just signed in with a code after "Forgot password?"

  useEffect(() => {
    let live = true;
    void signInOptions().then((o) => {
      if (!live) return;
      setOffered(o.password);
      // the ERP lets a new password go without the current one for 15 minutes after a code
      try {
        const at = Number(sessionStorage.getItem(NEW_PASSWORD_KEY));
        sessionStorage.removeItem(NEW_PASSWORD_KEY);
        if (o.password && at && Date.now() - at < 14 * 60_000) {
          setFresh(true);
          setOpen(true);
        }
      } catch {
        // no storage: nothing to open
      }
    });
    return () => {
      live = false;
    };
  }, []);

  if (!offered) return null;

  const close = () => {
    setOpen(false);
    setFresh(false);
    setCurrent("");
    setNext("");
    setError(null);
  };

  const save = async () => {
    const problem = passwordProblem(next);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ ok: boolean; error?: string }>("password-set", { password: next, current: current || null });
      if (!r.ok) {
        setError(r.error ?? "That password could not be saved. Please try again.");
        return;
      }
      close();
      setSaved(true);
      await refreshMe();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ac-section" aria-label="Password">
      <div className="ac-section-head">
        <h2>Password</h2>
        {open ? null : (
          <button
            type="button"
            className="ac-link"
            onClick={() => {
              setSaved(false);
              setOpen(true);
            }}
          >
            {hasPassword ? "Change" : "Set a password"}
          </button>
        )}
      </div>
      {open ? (
        <form
          className="ac-form"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          {/* tells the phone's password manager which name to save the password under, not the contact email */}
          {signInAs.id ? <input type="text" name="username" autoComplete="username" value={signInAs.id} readOnly hidden /> : null}
          {fresh ? <p className="ac-muted">You&rsquo;re signed in with a code. Choose a new password; the old one isn&rsquo;t needed.</p> : null}
          {hasPassword && !fresh ? (
            <PasswordField
              label="Current password"
              value={current}
              onChange={setCurrent}
              autoComplete="current-password"
              hint="Forgot it? Sign out, sign in with a code, and set a new one."
              autoFocus
            />
          ) : null}
          <PasswordField label="New password" value={next} onChange={setNext} autoComplete="new-password" hint={PASSWORD_RULE} autoFocus={!hasPassword || fresh} />
          <div className="ac-form-actions">
            <button className="ac-btn" disabled={busy || !next}>
              {busy ? "Saving…" : "Save password"}
            </button>
            <button type="button" className="ac-link is-quiet" onClick={close}>
              Cancel
            </button>
          </div>
          {error ? <p className="ac-error">{error}</p> : null}
        </form>
      ) : (
        <p className="ac-muted">
          {saved
            ? `Password saved. Sign in with ${signInAs.words} and this password, or with a code as before.`
            : hasPassword
              ? "You can sign in with your password or with a code."
              : "Optional. You can always sign in with a code instead."}
        </p>
      )}
    </section>
  );
}
