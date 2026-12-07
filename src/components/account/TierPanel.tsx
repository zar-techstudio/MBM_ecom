"use client";

import Link from "next/link";
import type { Points } from "@/lib/account";
import type { TierRules } from "@/lib/catalogue";
import { formatINR } from "@/lib/site";
import { TIER_NAME, earnBps, times } from "@/lib/tiers";

/**
 * The member's level under the card: Silver or Gold and what it gives, and how far the next level
 * is (paid in the last 12 months). Nothing until the ERP sends the level and the rules.
 */
export function TierPanel({ points: p, rules }: { points: Points; rules: TierRules | null | undefined }) {
  if (!rules?.enabled || !p.tier) return null;
  const tier = p.tier;
  const spend = p.spend_12m_paise ?? 0;
  const next = p.next_tier && p.next_tier !== "none" && p.next_tier_from_paise ? p.next_tier : null;
  const goal = next ? (p.next_tier_from_paise ?? 0) : 0;
  const pct = next && goal ? Math.min(100, Math.round((spend / goal) * 100)) : 100;
  const goldPerks = `first to buy new MAHIB pieces online${rules.gold_early_days ? ` (${rules.gold_early_days === 1 ? "1 day" : `${rules.gold_early_days} days`} early)` : ""} and free alterations at the showroom`;

  return (
    <section className={`ac-tier is-${tier}`} aria-label="Your level">
      <div className="ac-tier-head">
        <span className="ac-tier-chip">{tier === "none" ? "Member" : `${TIER_NAME[tier]} member`}</span>
        <span className="ac-tier-rate">
          {tier === "none" ? "Points on every bill" : `${times(earnBps(tier, rules))} points on every bill`}
        </span>
      </div>
      {next ? (
        <>
          <div className="ac-tier-bar" role="progressbar" aria-label={`On the way to ${TIER_NAME[next]}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="ac-tier-next">
            Pay <strong>{formatINR(Math.max(0, goal - spend))}</strong> more within 12 months to become{" "}
            <strong>{TIER_NAME[next]}</strong>: {times(earnBps(next, rules))} points
            {next === "gold" ? `, ${goldPerks}` : ""}.
          </p>
          <p className="ac-tier-small">
            {formatINR(spend)} paid in the last 12 months, showroom and online together. <Link href="/policies/points#silver-and-gold">How levels work</Link>
          </p>
        </>
      ) : tier === "gold" ? (
        <p className="ac-tier-next">
          Thank you for being one of our best customers: you are {goldPerks}.{" "}
          <Link href="/policies/points#silver-and-gold">How levels work</Link>
        </p>
      ) : null}
    </section>
  );
}
