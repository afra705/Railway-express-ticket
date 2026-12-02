import type { Metadata } from "next"
import { TrainFront } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export const metadata: Metadata = {
  title: "My trains | Railway Express",
}

export default function TrainsPage() {
  return (
    <DashboardPlaceholder
      icon={TrainFront}
      title="My trains"
      description="Maintain your trains and routes, including the seat count for each class on a train."
      requirements="FR-OPR-1 and FR-INV-2"
    />
  )
}
