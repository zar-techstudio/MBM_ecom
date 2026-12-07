"use client";

import Link from "next/link";
import { useAccount } from "@/lib/account";
import { usePoints, useRules } from "@/lib/account-data";
import type { PointsRules } from "@/lib/catalogue";
import { TIER_NAME, earnBps, times } from "@/lib/tiers";

/** Points earned on an amount: 1 point per earn_per_paise (the ERP's rule), times the member's
 * level (bps, 10000 = 1x), whole points only. */
export function pointsFor(amountPaise: number | null | undefined, rules: PointsRules | null | undefined, bps = 10000) {
  if (!rules?.enabled || !amountPaise || !rules.earn_per_paise) return 0;
  return Math.floor((amountPaise / rules.earn_per_paise) * (bps / 10000));
}

/** A signed-in Silver or Gold member's level and earn rate (1x for everyone else). */
function useEarnRate() {
  const { status } = useAccount();
  const points = usePoints(status === "signed");
  const tier = points?.tier && points.tier !== "none" ? points.tier : null;
  const rules = useRules(Boolean(tier));
  const bps = tier ? earnBps(tier, rules?.tiers) : 10000;
  return bps > 10000 && tier ? { tier, bps } : null;
}

/** "Earn 32 points on this" under a price (product page, bag). Nothing until the ERP sends the
 * rules, or when the amount earns no points. */
export function EarnPoints({ amountPaise, rules, what = "on this" }: { amountPaise: number | null | undefined; rules: PointsRules | null | undefined; what?: string }) {
  const rate = useEarnRate();
  const pts = pointsFor(amountPaise, rules, rate?.bps);
  if (!pts || !rules) return null;
  return (
    <p className="earn-pts">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3.5 14.4 9l5.6.5-4.3 3.7 1.3 5.6L12 15.9l-5 2.9 1.3-5.6L4 9.5 9.6 9z" />
      </svg>
      <span>
        Earn <strong>{pts} points</strong> {what} (worth &#8377;{Math.round((pts * rules.point_value_paise) / 100)} on your next purchase
        {rate ? `; ${TIER_NAME[rate.tier]}: ${times(rate.bps)}` : ""}).{" "}
        <Link href="/policies/points">How points work</Link>
      </span>
    </p>
  );
}
