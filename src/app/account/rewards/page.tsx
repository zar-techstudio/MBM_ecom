import type { Metadata } from "next";
import { RewardsView } from "@/components/account/RewardsView";

export const metadata: Metadata = { title: "My rewards", robots: { index: false } };

export default function RewardsPage() {
  return <RewardsView />;
}
