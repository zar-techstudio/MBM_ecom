import type { Metadata } from "next";
import { Suspense } from "react";
import { PurchasesView } from "@/components/account/PurchasesView";

export const metadata: Metadata = { title: "My purchases", robots: { index: false } };

export default function PurchasesPage() {
  return (
    <Suspense>
      <PurchasesView />
    </Suspense>
  );
}
