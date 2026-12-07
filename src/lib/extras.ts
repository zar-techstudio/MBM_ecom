/**
 * Data the website is ready to show as soon as the ERP sends it (WEBSITE.md section 6, items 3, 5,
 * 21–25). Every key is optional: until the ERP adds it, the matching part of a page simply doesn't
 * show (the size finder falls back to the general charts in SizeGuide).
 */

/** One row of a size chart: the body measurement range a size fits. */
export type SizeChartRow = { size: string; label?: string | null; from: number; to: number };

/** `storefront_product.size_chart` (item 3): the chart for this product's category, or its own. */
export type SizeChart = {
  /** What is measured: chest (garments), waist, foot length or head. */
  measure: "chest" | "waist" | "foot" | "head";
  unit: "in" | "cm";
  rows: SizeChartRow[];
  note?: string | null;
};

/** `storefront_product.facts` (item 21): short facts shown as icons under the price. */
export type KeyFact = {
  kind: "fabric" | "craft" | "colour" | "occasion" | "fit" | "care" | "origin" | "work";
  label: string;
  value: string;
};

/** The extra keys a product may carry (`storefront_product` and `storefront_products`). */
export type ProductExtras = {
  size_chart?: SizeChart | null;
  facts?: KeyFact[] | null;
  /** Item 22: how many different shoppers bought it or saved it (shown from 5). */
  loved_by?: number | null;
};

/** `storefront_delivery_check(p_pincode, p_slug)` (item 5). Dates are YYYY-MM-DD. */
export type DeliveryCheck = {
  deliverable: boolean;
  cod: boolean;
  estimate_from: string | null;
  estimate_to: string | null;
  /** Plain words from the ERP when it can't deliver there (optional). */
  message?: string | null;
};

/** Extra keys in `storefront_settings.points` (items 23–25). */
export type PointsExtras = {
  /** Welcome points for a new member (item 23) and when they arrive. */
  welcome_points?: number | null;
  welcome_when?: "sign_up" | "first_order" | null;
  /** Outfit box (item 24): pieces from this many different categories in one order earn the bonus. */
  outfit_box?: { pieces: number; points: number } | null;
  /** Bonus points for paying online instead of cash on delivery (item 25). */
  pay_online_points?: number | null;
};

/** Extra keys in `storefront_me` (item 23): the welcome card, until the member has seen it. */
export type MeExtras = {
  welcome?: { points: number; status: "added" | "on_first_order"; seen: boolean } | null;
};

/** Extra keys in the checkout quote and an order (items 24–25): bonus points it earns. */
export type BonusExtras = {
  bonus_points?: { kind: "outfit_box" | "pay_online"; points: number; label: string }[] | null;
};

/** "Thu, 12 Dec" from "2026-12-12" (read as a calendar date, not a moment in time). */
export function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}
