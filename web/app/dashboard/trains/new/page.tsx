import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { TrainForm } from "@/app/dashboard/trains/train-form"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { ADMIN_ROLE, OPERATOR_ROLE } from "@/lib/roles"

export const metadata: Metadata = {
  title: "Add a train | Railway Express",
  description: "Add a train, its route, and the fare and seat count per class.",
}

export default async function NewTrainPage() {
  await requireDashboardRole(OPERATOR_ROLE, ADMIN_ROLE)

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/trains"
        className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to all trains
      </Link>

      <TrainForm />
    </div>
  )
}
