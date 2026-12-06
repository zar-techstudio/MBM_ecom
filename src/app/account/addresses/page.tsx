import type { Metadata } from "next";
import { AddressesView } from "@/components/account/AddressesView";

export const metadata: Metadata = { title: "Addresses & messages", robots: { index: false } };

export default function AddressesPage() {
  return <AddressesView />;
}
