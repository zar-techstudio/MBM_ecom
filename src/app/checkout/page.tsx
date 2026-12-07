import type { Metadata } from "next";
import { CheckoutView } from "@/components/CheckoutView";
import { getSettings } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  // Points rules, to show what the shopper's points are worth in rupees (never an amount to charge).
  const settings = await getSettings().catch(() => null);
  return <CheckoutView points={settings?.points ?? null} />;
}
