import type { Metadata } from "next"
import { Ticket } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export const metadata: Metadata = {
  title: "Bookings | Railway Express",
}

export default function AdminBookingsPage() {
  return (
    <DashboardPlaceholder
      icon={Ticket}
      title="Bookings"
      description="Review every booking on the platform, including references, journeys and who created them."
      requirements="FR-ADM-2"
    />
  )
}
