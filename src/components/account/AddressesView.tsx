"use client";

import { useEffect, useState } from "react";
import { api, refreshMe, type Address, type Me } from "@/lib/account";
import { STORE, deliveryPhone } from "@/lib/site";
import { AddressForm } from "../AddressForm";
import { AccountShell, Chevron, SignOutButton, shopWhatsApp } from "./AccountShell";

/** Addresses & messages: saved address cards, the two real WhatsApp switches, and help. */
export function AddressesView() {
  return (
    <AccountShell title="Addresses & messages" intro="Where we deliver, and the WhatsApp messages you get from us.">
      {(me) => <Addresses me={me} />}
    </AccountShell>
  );
}

function Addresses({ me }: { me: Me }) {
  const [editing, setEditing] = useState<Partial<Address> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const remove = async (a: Address) => {
    if (!window.confirm("Remove this address?")) return;
    setError(null);
    try {
      await api("address-delete", { id: a.id });
      await refreshMe();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <section className="ac-section" aria-label="Saved addresses">
        <div className="ac-section-head">
          <h2>Saved addresses</h2>
          {editing ? null : (
            <button type="button" className="ac-btn is-line is-small" onClick={() => setEditing({})}>
              + Add new address
            </button>
          )}
        </div>
        {editing ? (
          <div className="ac-form">
            <AddressForm
              initial={editing}
              defaultName={me.name}
              defaultPhone={deliveryPhone(me.phone)}
              onSaved={() => setEditing(null)}
              onCancel={() => setEditing(null)}
            />
          </div>
        ) : me.addresses.length ? (
          <ul className="ac-addrs">
            {me.addresses.map((a) => (
              <li key={a.id} className={`ac-addr${a.is_default ? " is-default" : ""}`}>
                <div className="ac-addr-top">
                  <strong>{a.name}</strong>
                  {a.is_default ? <span className="ac-chip is-gold">Default</span> : null}
                </div>
                <p>
                  {[a.line1, a.line2, a.landmark].filter(Boolean).join(", ")}
                  <br />
                  {a.city}, {a.state} {a.pincode}
                </p>
                <p className="ac-addr-phone">+91 {a.phone}</p>
                <div className="ac-addr-actions">
                  <button type="button" className="ac-link" onClick={() => setEditing(a)}>
                    Edit
                  </button>
                  <button type="button" className="ac-link is-quiet" onClick={() => void remove(a)}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ac-muted">No saved addresses yet. Add one now, or at checkout.</p>
        )}
        {error ? (
          <p className="ac-error" role="alert">
            {error}
          </p>
        ) : null}
      </section>

      <WhatsAppPrefs />

      <section className="ac-section" aria-label="Help">
        <h2>Help</h2>
        <ul className="ac-menu">
          <li>
            <a href={shopWhatsApp("I need some help.")} className="ac-row" target="_blank" rel="noopener noreferrer">
              <span className="ac-row-text">
                <strong>Chat on WhatsApp</strong>
                <span>Orders, sizes, tailoring and returns</span>
              </span>
              <Chevron />
            </a>
          </li>
          <li>
            <a href={STORE.phoneHref} className="ac-row">
              <span className="ac-row-text">
                <strong>Call us</strong>
                <span>
                  {STORE.phone} · {STORE.hours}
                </span>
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

type Prefs = { order_updates: boolean; offers: boolean };

/** The two WhatsApp switches the ERP keeps: order updates, and reminders about a bag left behind. */
function WhatsAppPrefs() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    api<Prefs>("wa-prefs")
      .then((p) => live && setPrefs(p))
      .catch(() => live && setPrefs(null));
    return () => {
      live = false;
    };
  }, []);
  if (!prefs) return null;
  const change = async (next: Prefs) => {
    const before = prefs;
    setPrefs(next);
    setSaving(true);
    setError(null);
    try {
      setPrefs(await api<Prefs>("wa-prefs-set", next));
    } catch (e) {
      setPrefs(before);
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className="ac-section" id="messages" aria-label="WhatsApp messages">
      <h2>WhatsApp messages</h2>
      <ul className="ac-menu">
        <li>
          <label className="ac-row ac-switch">
            <span className="ac-row-text">
              <strong>Order updates</strong>
              <span>Order confirmed, shipped with tracking, delivered. Off means no WhatsApp messages at all.</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={prefs.order_updates}
              disabled={saving}
              onChange={(e) => void change({ ...prefs, order_updates: e.target.checked, offers: e.target.checked && prefs.offers })}
            />
          </label>
        </li>
        <li>
          <label className={`ac-row ac-switch${prefs.order_updates ? "" : " is-off"}`}>
            <span className="ac-row-text">
              <strong>Reminders about my bag</strong>
              <span>A message if you leave pieces in your bag.</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={prefs.offers}
              disabled={saving || !prefs.order_updates}
              onChange={(e) => void change({ ...prefs, offers: e.target.checked })}
            />
          </label>
        </li>
      </ul>
      <p className="ac-muted">You can also reply STOP on WhatsApp at any time.</p>
      {error ? <p className="ac-error">{error}</p> : null}
    </section>
  );
}
