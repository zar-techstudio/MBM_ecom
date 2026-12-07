"use client";

import Link from "next/link";
import { useState } from "react";
import type { Points } from "@/lib/account";
import { usePoints, useRules } from "@/lib/account-data";
import { formatINR } from "@/lib/site";
import { LoyaltyCard } from "../LoyaltyCard";
import { AccountShell, Chevron, day } from "./AccountShell";
import { TierPanel } from "./TierPanel";

const KIND: Record<Points["history"][number]["kind"], string> = {
  earn: "Earned",
  take_back: "Taken back (return)",
  use: "Used",
  give_back: "Given back",
  expire: "Expired",
  adjust: "Adjusted",
};

/** My rewards: the member card, the rules in one line, the numbers, and the full history. */
export function RewardsView() {
  return (
    <AccountShell title="My rewards" intro="Your points, what they’re worth, and every bill that earned them.">
      {(me) => <Rewards name={me.name} phone={me.phone} />}
    </AccountShell>
  );
}

function Rewards({ name, phone }: { name: string | null; phone: string | null }) {
  const p = usePoints(true);
  const rules = useRules(true);
  const [all, setAll] = useState(false);
  if (p === undefined) return <p className="ac-muted">Loading…</p>;
  if (p === null) return <p className="ac-muted">Your points couldn’t be loaded just now. Please try again in a moment.</p>;

  const worth = p.balance * p.point_value_paise;
  const pending = p.pending ?? 0;
  const list = all ? p.history : p.history.slice(0, 8);

  return (
    <>
      {/* Desktop (account.css): the card on the left, the numbers and history beside it. */}
      <div className="ac-dash">
        <div className="ac-dash-card">
          <LoyaltyCard
            name={name}
            phone={phone}
            points={p.balance}
            worthPaise={worth}
            pending={p.pending}
            pendingUntil={p.pending_until}
            memberCode={p.member_code}
            tier={rules?.tiers?.enabled ? p.tier : undefined}
          />
          <TierPanel points={p} rules={rules?.tiers} />
        </div>
        <div className="ac-dash-main">
          <div className="ac-note">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
            </svg>
            <p>
              <strong>Use your points at checkout</strong>
              {p.min_bill_paise ? ` on orders from ${formatINR(p.min_bill_paise)}` : ""}
              {p.max_share_bps ? `, for up to ${p.max_share_bps / 100}% of the order` : ""}. Earn 1 point for every{" "}
              {formatINR(p.earn_per_paise)} you spend, online or at the showroom.
            </p>
          </div>

          <nav className="ac-links3" aria-label="About points">
            <Link href="/policies/points#earning-points">Ways to earn</Link>
            <Link href="/policies/points#using-points">Ways to use</Link>
            <Link href="/policies/points">How it works</Link>
          </nav>

          <section className="ac-section" aria-label="Points summary">
            <h2>Points summary</h2>
            <dl className="ac-sum">
              <div>
                <dt>Available now</dt>
                <dd>{p.balance}</dd>
              </div>
              {pending ? (
                <div>
                  <dt>On the way{p.pending_until ? ` (usable from ${day(p.pending_until, false)})` : ""}</dt>
                  <dd>{pending}</dd>
                </div>
              ) : null}
              {pending ? (
                <div>
                  <dt>Total, with points on the way</dt>
                  <dd>{p.balance + pending}</dd>
                </div>
              ) : null}
              <div className="is-total">
                <dt>Worth today</dt>
                <dd>{formatINR(worth)}</dd>
              </div>
            </dl>
            {p.next_expiry_at && p.next_expiry_points ? (
              <p className="ac-warn">
                {p.next_expiry_points} points expire on {day(p.next_expiry_at)}. Use them before then.
              </p>
            ) : null}
            {p.expiry_months ? <p className="ac-muted">Points last {p.expiry_months} months from the bill that earned them.</p> : null}
          </section>

          <section className="ac-section" aria-label="Points history">
            <h2>Points history</h2>
            {p.history.length ? (
              <>
                <ul className="ac-hist">
                  {list.map((h, i) => (
                    <li key={i}>
                      <span className="ac-row-text">
                        <strong>
                          {KIND[h.kind] ?? h.kind}
                          {h.order ? ` · order ${h.order}` : h.bill ? ` · bill ${h.bill}` : ""}
                        </strong>
                        <span>
                          {h.order ? "Online" : h.bill ? "Showroom" : ""}
                          {h.order || h.bill ? " · " : ""}
                          {day(h.at)}
                        </span>
                      </span>
                      <span className={`ac-delta ${h.points < 0 ? "is-minus" : "is-plus"}`}>
                        {h.points > 0 ? "+" : ""}
                        {h.points}
                      </span>
                    </li>
                  ))}
                </ul>
                {p.history.length > 8 ? (
                  <button type="button" className="ac-btn is-line ac-center" onClick={() => setAll(!all)}>
                    {all ? "Show less" : `Show all ${p.history.length}`}
                  </button>
                ) : null}
              </>
            ) : (
              <p className="ac-muted">No points yet. Every bill, online or at the showroom, earns points.</p>
            )}
          </section>

          <Link href="/shop" className="ac-strip">
            <span>
              <strong>Shop and earn more</strong>
              <small>1 point for every {formatINR(p.earn_per_paise)} you spend</small>
            </span>
            <Chevron />
          </Link>
        </div>
      </div>
    </>
  );
}
