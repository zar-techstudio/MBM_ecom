import type { Metadata } from "next";
import { ProfileView } from "@/components/account/ProfileView";

export const metadata: Metadata = { title: "My profile", robots: { index: false } };

export default function ProfilePage() {
  return <ProfileView />;
}
