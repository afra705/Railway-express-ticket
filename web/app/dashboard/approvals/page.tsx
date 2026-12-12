import type { Metadata } from "next"
import { ClipboardCheck } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { ADMIN_ROLE } from "@/lib/roles"

export const metadata: Metadata = {
  title: "Train approvals | Railway Express",
}

export default async function TrainApprovalsPage() {
  await requireDashboardRole(ADMIN_ROLE)

  return (
    <DashboardPlaceholder
      icon={ClipboardCheck}
      title="Train approvals"
      description="Review train and schedule submissions before they become available to passengers."
    />
  )
}
