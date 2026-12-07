import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { DeliveryCheck } from "./extras";

/* ERP calls for the parts in src/lib/extras.ts that are new functions, not new keys. */

function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** True when the ERP is missing the function (not added yet), rather than a real error. */
const missing = (e: { code?: string; message?: string } | null) =>
  Boolean(e && (e.code === "PGRST202" || /could not find the function|does not exist/i.test(e.message ?? "")));

let ready: { until: number; value: Promise<boolean> } | null = null;

/** Whether `storefront_delivery_check` exists yet (asked at most once a minute). Until it does,
 * the "Deliver to" box isn't shown. */
export function deliveryCheckReady(): Promise<boolean> {
  const now = Date.now();
  if (ready && ready.until > now) return ready.value;
  const value = (async () => {
    try {
      const { error } = await client().rpc("storefront_delivery_check", { p_pincode: "500002", p_slug: null });
      return !missing(error);
    } catch {
      return false;
    }
  })();
  ready = { until: now + 60_000, value };
  return value;
}

/** Delivery estimate for a PIN code (and a product, when given). null when the ERP can't answer. */
export async function deliveryCheck(pincode: string, slug: string | null): Promise<DeliveryCheck | null> {
  const { data, error } = await client().rpc("storefront_delivery_check", { p_pincode: pincode, p_slug: slug });
  if (error) return null;
  return (data as DeliveryCheck) ?? null;
}

/** Records that the member has seen the welcome card, so it never shows again on any device. */
export async function welcomeSeen(session: string) {
  const { error } = await client().rpc("storefront_welcome_seen", { p_session: session });
  return !error || missing(error);
}
