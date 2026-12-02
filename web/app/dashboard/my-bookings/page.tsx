import type { Metadata } from "next"
import { Ticket } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export const metadata: Metadata = {
  title: "My bookings | Railway Express",
}

export default function MyBookingsPage() {
  return (
    <DashboardPlaceholder
      icon={Ticket}
      title="My bookings"
      description="Review every booking you hold, open its reference and tickets, and check journey details."
      requirements="FR-TKT-1 and FR-TKT-2"
    />
  )
}
