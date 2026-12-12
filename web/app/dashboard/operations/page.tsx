import type { Metadata } from "next"
import { LayoutGrid } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { ADMIN_ROLE, OPERATOR_ROLE } from "@/lib/roles"

export const metadata: Metadata = {
  title: "Operations dashboard | Railway Express",
}

export default async function OperationsDashboardPage() {
  await requireDashboardRole(OPERATOR_ROLE, ADMIN_ROLE)

  return (
    <DashboardPlaceholder
      icon={LayoutGrid}
      title="Operations dashboard"
      description="A starting point for operator work: trains, trips and counter activity."
      requirements="FR-OPR-1 and FR-OPR-2"
    />
  )
}
