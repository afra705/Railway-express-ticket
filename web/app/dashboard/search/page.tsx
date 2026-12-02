import type { Metadata } from "next"
import { Search } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export const metadata: Metadata = {
  title: "Search trains | Railway Express",
}

export default function SearchTrainsPage() {
  return (
    <DashboardPlaceholder
      icon={Search}
      title="Search trains"
      description="Find trains by origin station, destination station and travel date, then compare classes, fares and seats."
      requirements="FR-SRCH-1 and FR-SRCH-2"
    />
  )
}
