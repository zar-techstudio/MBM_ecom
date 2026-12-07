"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { signOut, useAccount, type Me, type Order } from "@/lib/account";
import { clearAccountData } from "@/lib/account-data";
import { STORE, formatMobile, whatsappLink } from "@/lib/site";
import { SignIn } from "../SignIn";
import "./account.css";

/**
 * The frame of every account page: waits for the account, asks guests to sign in, and gives the
 * page its back link ("My account") and title. `children` gets the signed-in shopper.
 */
export function AccountShell({
  title,
  intro,
  back = true,
  children,
}: {
  title: string;
  intro?: string;
  back?: boolean;
  children: (me: Me) => ReactNode;
}) {
  const { status, me } = useAccount();
  useEffect(() => {
    if (status === "guest") clearAccountData();
  }, [status]);

  if (status === "unknown")
    return (
      <main className="ac">
        <div className="container ac-wrap">
          <p className="ac-muted">Loading…</p>
        </div>
      </main>
    );

  if (status === "guest" || !me)
    return (
      <main className="ac">
        <div className="container ac-wrap">
          <h1 className="ac-title">My account</h1>
          <SignIn title="Sign in to see your orders and points" />
          <p className="ac-muted">Your bag and wishlist come with you, and showroom purchases on the same number are linked.</p>
        </div>
      </main>
    );

  return (
    <main className="ac is-signed">
      <div className="container ac-wrap ac-layout">
        <AccountNav name={me.name} phone={me.phone} />
        <div className="ac-content">
          {back ? (
            <Link href="/account" className="ac-back">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 12H5m6-6-6 6 6 6" />
              </svg>
              My account
            </Link>
          ) : null}
          {title ? <h1 className="ac-title">{title}</h1> : null}
          {intro ? <p className="ac-intro">{intro}</p> : null}
          {children(me)}
        </div>
      </div>
    </main>
  );
}

/* Desktop only (account.css): every account page keeps this menu on the left, so the pages read
 * as one account area; on phones the pages link to each other as before. */
const NAV: [string, string][] = [
  ["/account", "My account"],
  ["/account/rewards", "My rewards"],
  ["/account/purchases", "My purchases"],
  ["/wishlist", "Wishlist"],
  ["/account/addresses", "Addresses & messages"],
  ["/account/profile", "My profile"],
];

function AccountNav({ name, phone }: { name: string | null; phone: string | null }) {
  const path = usePathname() || "/account";
  const first = name?.split(" ")[0];
  return (
    <aside className="ac-nav" aria-label="Account menu">
      <div className="ac-nav-who">
        <span className="ac-avatar" aria-hidden="true">
          {(first ?? "M").slice(0, 1).toUpperCase()}
        </span>
        <span>
          <strong>{name || "My account"}</strong>
          {phone ? <small>{formatMobile(phone)}</small> : null}
        </span>
      </div>
      <nav>
        <ul>
          {NAV.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className={path === href ? "is-on" : undefined} aria-current={path === href ? "page" : undefined}>
                {label}
              </Link>
            </li>
          ))}
          <li>
            <a href={shopWhatsApp("I need help with my account.")} target="_blank" rel="noopener noreferrer">
              Help on WhatsApp
            </a>
          </li>
        </ul>
      </nav>
      <SignOutButton />
    </aside>
  );
}

export function SignOutButton() {
  return (
    <button
      type="button"
      className="ac-signout"
      onClick={() => {
        clearAccountData();
        void signOut();
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10" />
      </svg>
      Sign out
    </button>
  );
}

export const shopWhatsApp = (text: string) => whatsappLink(STORE.phone, `Hello ${STORE.name}, ${text}`);

export const day = (iso: string, year = true) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) });

/** Online order progress: Confirmed, Packed, Shipped, Delivered (-1 when it never started or stopped). */
export const STEPS = ["Confirmed", "Packed", "Shipped", "Delivered"];
export const stepOf = (s: Order["status"]) =>
  s === "delivered" ? 3 : s === "shipped" ? 2 : s === "packed" ? 1 : s === "paid" || s === "placed" ? 0 : -1;
export const isOpen = (s: Order["status"]) => ["awaiting_payment", "paid", "placed", "packed", "shipped"].includes(s);

export function OrderSteps({ status }: { status: Order["status"] }) {
  const step = stepOf(status);
  if (step < 0) return null;
  return (
    <ol className="ac-steps" aria-label="Order progress">
      {STEPS.map((s, i) => (
        <li key={s} className={i < step ? "is-done" : i === step ? "is-now" : undefined}>
          <span className="ac-step-dot" aria-hidden="true" />
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}

/** A small status label: green when done, gold while moving, red when it stopped. */
export function StatusChip({ status, text }: { status: Order["status"] | "bill"; text: string }) {
  const tone =
    status === "delivered" || status === "bill"
      ? "is-good"
      : ["cancelled", "refund_due", "refunded", "returned", "payment_not_received"].includes(status)
        ? "is-stop"
        : "is-moving";
  return <span className={`ac-chip ${tone}`}>{text}</span>;
}

export const Chevron = () => (
  <svg className="ac-chev" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);
