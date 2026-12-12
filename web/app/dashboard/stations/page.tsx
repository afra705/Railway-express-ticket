import type { Metadata } from "next"
import { MapPin } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { ADMIN_ROLE } from "@/lib/roles"

export const metadata: Metadata = {
  title: "Stations | Railway Express",
}

export default async function StationsPage() {
  await requireDashboardRole(ADMIN_ROLE)

  return (
    <DashboardPlaceholder
      icon={MapPin}
      title="Stations"
      description="Maintain the stations that trains serve, along with their locations and codes."
      requirements="FR-OPR-1"
    />
  )
}
