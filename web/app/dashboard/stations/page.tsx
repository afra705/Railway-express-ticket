import type { Metadata } from "next"
import { MapPin } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export const metadata: Metadata = {
  title: "Stations | Railway Express",
}

export default function StationsPage() {
  return (
    <DashboardPlaceholder
      icon={MapPin}
      title="Stations"
      description="Maintain the stations that trains serve, along with their locations and codes."
      requirements="FR-OPR-1"
    />
  )
}
