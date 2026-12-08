"use client";

import { useEffect, useRef, useState } from "react";
import { STATES, api, refreshMe, type Address } from "@/lib/account";

const DRAFT = "mbm-address-draft";
type Draft = Partial<Record<"name" | "phone" | "line1" | "line2" | "landmark" | "city" | "state" | "pincode", string>>;

/** The half-typed new address in this tab (sessionStorage: gone when the tab closes). */
function readDraft(): Draft {
  try {
    const raw = typeof window === "undefined" ? null : sessionStorage.getItem(DRAFT);
    const d = raw ? (JSON.parse(raw) as unknown) : null;
    if (!d || typeof d !== "object") return {};
    // only filled-in text fields, so an empty draft never blanks the name and mobile we already know
    return Object.fromEntries(Object.entries(d).filter(([, v]) => typeof v === "string" && v.trim())) as Draft;
  } catch {
    return {};
  }
}
function writeDraft(d: Draft | null) {
  try {
    if (d) sessionStorage.setItem(DRAFT, JSON.stringify(d));
    else sessionStorage.removeItem(DRAFT);
  } catch {}
}

/**
 * Add or edit a delivery address. The state decides GST (Telangana: CGST+SGST, else IGST).
 *
 * Short form (owner, 8 Dec 2026, from the reels: fewer boxes, the PIN code does the work): the name
 * and mobile we already know show as one line ("Change" opens them); the PIN code fills in the city
 * and state (India Post, through /api/pincode), shown as one line; area and landmark wait behind
 * "+ Add area or landmark". Any box opens again when it is needed or a lookup finds nothing.
 */
export function AddressForm({
  initial,
  defaultName,
  defaultPhone,
  onSaved,
  onCancel,
}: {
  initial?: Partial<Address>;
  defaultName?: string | null;
  defaultPhone?: string | null;
  onSaved: (a: Address) => void;
  onCancel?: () => void;
}) {
  // A new address being typed is kept for this tab, so switching to WhatsApp for a PIN code and
  // coming back (or a reload) doesn't empty the form (phone tests, 7 Dec 2026).
  const isNew = !initial?.id;
  const [a, setA] = useState(() => ({
    name: initial?.name ?? defaultName ?? "",
    phone: initial?.phone ?? defaultPhone ?? "",
    line1: initial?.line1 ?? "",
    line2: initial?.line2 ?? "",
    landmark: initial?.landmark ?? "",
    city: initial?.city ?? "",
    state: initial?.state ?? "Telangana",
    pincode: initial?.pincode ?? "",
    ...(isNew ? readDraft() : {}),
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const knownWho = Boolean(a.name.trim() && /^\d{10}$/.test(a.phone.replace(/\D/g, "")));
  const [whoOpen, setWhoOpen] = useState(!knownWho);
  const [placeOpen, setPlaceOpen] = useState(false);
  const [looking, setLooking] = useState(false);
  const [moreOpen, setMoreOpen] = useState(Boolean(a.line2 || a.landmark));
  const lastPin = useRef(a.pincode);
  const change = (next: (x: typeof a) => typeof a) =>
    setA((x) => {
      const n = next(x);
      if (isNew) writeDraft(n);
      return n;
    });
  const set = (k: keyof typeof a) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    change((x) => ({ ...x, [k]: e.target.value }));

  // A full PIN code fills in the city and state (only when it changes, so an edit keeps its own).
  useEffect(() => {
    const pin = a.pincode;
    if (!/^[1-9]\d{5}$/.test(pin) || pin === lastPin.current) return;
    lastPin.current = pin;
    let live = true;
    const t = window.setTimeout(() => setLooking(true), 0);
    fetch(`/api/pincode?pin=${pin}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((v: { city: string; state: string } | null) => {
        if (!live) return;
        if (v) {
          change((x) => ({ ...x, city: v.city, state: v.state }));
          setPlaceOpen(false);
        } else setPlaceOpen(true);
      })
      .catch(() => live && setPlaceOpen(true))
      .finally(() => live && setLooking(false));
    return () => {
      live = false;
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a.pincode]);

  const save = async () => {
    if (!a.city.trim()) {
      setPlaceOpen(true);
      setError("Enter your city");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const saved = await api<Address>("address", { address: { ...(initial?.id ? { id: initial.id } : {}), ...a } });
      if (isNew) writeDraft(null);
      await refreshMe();
      onSaved(saved);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className="addr-form"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      {whoOpen ? (
        <div className="field-row">
          <label className="field">
            <span>Full name</span>
            <input value={a.name} onChange={set("name")} autoComplete="name" required maxLength={80} />
          </label>
          <label className="field">
            <span>Mobile</span>
            <small className="field-hint">10 digits, for the courier</small>
            <input value={a.phone} onChange={set("phone")} type="tel" inputMode="numeric" autoComplete="tel-national" required maxLength={15} />
          </label>
        </div>
      ) : (
        <p className="addr-line">
          <span>
            Deliver to <strong>{a.name}</strong> · {a.phone}
          </span>
          <button type="button" className="co-link" onClick={() => setWhoOpen(true)}>
            Change
          </button>
        </p>
      )}
      <label className="field">
        <span>PIN code</span>
        <input
          value={a.pincode}
          onChange={(e) => change((x) => ({ ...x, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) }))}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="6 digits"
          required
          pattern="\d{6}"
          title="6-digit PIN code"
        />
      </label>
      {looking ? (
        <p className="addr-line is-quiet">Finding your city…</p>
      ) : !placeOpen && a.city && a.state ? (
        <p className="addr-line">
          <span>
            {a.city}, {a.state}
          </span>
          <button type="button" className="co-link" onClick={() => setPlaceOpen(true)}>
            Change
          </button>
        </p>
      ) : placeOpen || a.city ? (
        <div className="field-row">
          <label className="field">
            <span>City</span>
            <input value={a.city} onChange={set("city")} autoComplete="address-level2" required maxLength={60} />
          </label>
          <label className="field">
            <span>State</span>
            <select value={a.state} onChange={set("state")} autoComplete="address-level1" required>
              {STATES.map((st) => (
                <option key={st}>{st}</option>
              ))}
            </select>
          </label>
        </div>
      ) : null}
      <label className="field">
        <span>House / flat, street</span>
        <small className="field-hint">e.g. 22-7-176, Moghalpura</small>
        <input value={a.line1} onChange={set("line1")} autoComplete="address-line1" required maxLength={120} />
      </label>
      {moreOpen ? (
        <div className="field-row">
          <label className="field">
            <span>Area, colony (optional)</span>
            <input value={a.line2 ?? ""} onChange={set("line2")} autoComplete="address-line2" maxLength={120} />
          </label>
          <label className="field">
            <span>Landmark (optional)</span>
            <small className="field-hint">e.g. near Charminar</small>
            <input value={a.landmark ?? ""} onChange={set("landmark")} maxLength={80} />
          </label>
        </div>
      ) : (
        <button type="button" className="co-link addr-more" onClick={() => setMoreOpen(true)}>
          + Add area or landmark (optional)
        </button>
      )}
      {error ? (
        <p className="co-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="addr-actions">
        <button className="co-btn" disabled={busy}>
          {busy ? "Saving…" : "Save address"}
        </button>
        {onCancel ? (
          <button
            type="button"
            className="co-link"
            onClick={() => {
              if (isNew) writeDraft(null);
              onCancel();
            }}
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
