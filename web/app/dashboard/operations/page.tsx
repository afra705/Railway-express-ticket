import type { Metadata } from "next"
import { LayoutGrid } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export const metadata: Metadata = {
  title: "Operations dashboard | Railway Express",
}

export default function OperationsDashboardPage() {
  return (
    <DashboardPlaceholder
      icon={LayoutGrid}
      title="Operations dashboard"
      description="A starting point for operator work: trains, trips and counter activity."
      requirements="FR-OPR-1 and FR-OPR-2"
    />
  )
}
