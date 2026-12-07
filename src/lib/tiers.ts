import type { TierRules } from "./catalogue";
import type { Tier } from "./account";

/*
 * Silver and Gold (ERP, 26 Nov 2026): levels by what a customer paid in the last 12 months, each
 * earning more points per bill. The ERP decides the level and the rates; this only words them.
 */

export const TIER_NAME: Record<Tier, string> = { none: "Member", silver: "Silver", gold: "Gold" };

/** The earn rate for a level in basis points (10000 = 1x). */
export function earnBps(tier: Tier | null | undefined, rules: TierRules | null | undefined) {
  if (!rules?.enabled) return 10000;
  return tier === "gold" ? rules.gold_earn_bps : tier === "silver" ? rules.silver_earn_bps : 10000;
}

/** "1.25×" */
export const times = (bps: number) => `${bps / 10000}×`;

/** When a new piece opens to everyone, while it is still Gold-only (else null). */
export function goldOnlyUntil(until: string | null | undefined, now = Date.now()) {
  if (!until) return null;
  const t = new Date(until);
  return t.getTime() > now ? t : null;
}

/** "9 Dec", in the shop's time zone (the same on the server and in the browser). */
export const openDay = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
