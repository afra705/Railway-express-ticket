import type { Metadata } from "next"
import { CalendarDays } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export const metadata: Metadata = {
  title: "My trips | Railway Express",
}

export default function TripsPage() {
  return (
    <DashboardPlaceholder
      icon={CalendarDays}
      title="My trips"
      description="Plan and maintain the dated trips that passengers can book."
    />
  )
}
