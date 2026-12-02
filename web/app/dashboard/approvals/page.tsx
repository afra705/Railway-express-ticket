import type { Metadata } from "next"
import { ClipboardCheck } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export const metadata: Metadata = {
  title: "Train approvals | Railway Express",
}

export default function TrainApprovalsPage() {
  return (
    <DashboardPlaceholder
      icon={ClipboardCheck}
      title="Train approvals"
      description="Review train and schedule submissions before they become available to passengers."
    />
  )
}
