"use client";

import { useEffect, useState } from "react";
import { shortDate, type DeliveryCheck as Answer } from "@/lib/extras";

const KEY = "mbm-pin";

/** The PIN code the shopper last checked, kept on this device. */
function savedPin() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

/** "Get it by Thu, 12 Dec" or "Thu, 12 Dec – Sat, 14 Dec". */
export function arrivesText(r: Answer) {
  if (!r.estimate_to) return null;
  return !r.estimate_from || r.estimate_from === r.estimate_to
    ? `Get it by ${shortDate(r.estimate_to)}`
    : `Get it ${shortDate(r.estimate_from)} – ${shortDate(r.estimate_to)}`;
}

/**
 * "Deliver to 500002 · Get it by Thu, 12 Dec" (reels, 7 Dec 2026: a date we can keep beats "5–7
 * days"). The dates come only from the ERP's courier check (`storefront_delivery_check`); the
 * page shows this box only once the ERP has it. The PIN code is remembered on this device.
 */
export function DeliveryCheck({ slug, compact = false }: { slug?: string | null; compact?: boolean }) {
  const [pin, setPin] = useState("");
  const [editing, setEditing] = useState(true);
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<{ pin: string; r: Answer } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const check = async (p: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/delivery?pin=${p}${slug ? `&slug=${encodeURIComponent(slug)}` : ""}`);
      const j = (await res.json()) as Answer & { error?: string };
      if (!res.ok || j.error) throw new Error(j.error ?? "Please try again.");
      setAnswer({ pin: p, r: j });
      setEditing(false);
      try {
        localStorage.setItem(KEY, p);
      } catch {}
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  // A PIN code checked before (on any product) is checked again for this one.
  useEffect(() => {
    const p = savedPin();
    if (!/^[1-9]\d{5}$/.test(p)) return;
    const t = window.setTimeout(() => {
      setPin(p);
      void check(p);
    }, 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const r = answer?.r;
  return (
    <div className={`dlv${compact ? " is-compact" : ""}`}>
      <svg className="dlv-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3.2v2.8h-7" />
        <circle cx="6.5" cy="17" r="1.8" />
        <circle cx="17" cy="17" r="1.8" />
      </svg>
      {editing || !answer ? (
        <form
          className="dlv-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (/^[1-9]\d{5}$/.test(pin)) void check(pin);
            else setError("Enter a 6-digit PIN code");
          }}
        >
          <label className="dlv-label" htmlFor={`dlv-${slug ?? "bag"}`}>
            Delivery date
          </label>
          <div className="dlv-row">
            <input
              id={`dlv-${slug ?? "bag"}`}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="Your PIN code"
              aria-invalid={Boolean(error)}
            />
            <button type="submit" disabled={busy}>
              {busy ? "Checking…" : "Check"}
            </button>
          </div>
          {error ? (
            <p className="dlv-error" role="alert">
              {error}
            </p>
          ) : null}
        </form>
      ) : (
        <div className="dlv-answer" role="status">
          <p>
            Deliver to <strong>{answer.pin}</strong>{" "}
            <button type="button" className="dlv-change" onClick={() => setEditing(true)}>
              Change
            </button>
          </p>
          {r && r.deliverable ? (
            <>
              {arrivesText(r) ? <p className="dlv-date">{arrivesText(r)}</p> : <p className="dlv-date">We deliver here</p>}
              <p className="dlv-meta">{r.cod ? "Cash on delivery available" : "Pay online for this PIN code (no cash on delivery)"}</p>
            </>
          ) : (
            <p className="dlv-no">{r?.message || "We can't deliver to this PIN code yet. Ask us on WhatsApp, or collect from the showroom."}</p>
          )}
        </div>
      )}
    </div>
  );
}
