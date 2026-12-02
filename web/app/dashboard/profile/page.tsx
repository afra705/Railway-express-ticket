import type { Metadata } from "next"
import { UserRound } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export const metadata: Metadata = {
  title: "Profile | Railway Express",
}

export default function ProfilePage() {
  return (
    <DashboardPlaceholder
      icon={UserRound}
      title="Profile"
      description="Keep your name, phone number and email address up to date for tickets and confirmations."
      requirements="FR-ACC-5"
    />
  )
}
