import type { Metadata } from "next"
import { CalendarDays } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { ADMIN_ROLE, OPERATOR_ROLE } from "@/lib/roles"

export const metadata: Metadata = {
  title: "My trips | Railway Express",
}

export default async function TripsPage() {
  await requireDashboardRole(OPERATOR_ROLE, ADMIN_ROLE)

  return (
    <DashboardPlaceholder
      icon={CalendarDays}
      title="My trips"
      description="Plan and maintain the dated trips that passengers can book."
    />
  )
}
