import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2, Plus } from "lucide-react"

import { listTrains, type ListTrainsResponse } from "@/app/all-api/train"
import { buttonVariants } from "@/components/ui/button"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { ADMIN_ROLE, OPERATOR_ROLE } from "@/lib/roles"
import { cn } from "@/lib/utils"

import { TrainsList } from "./trains-list"

export const metadata: Metadata = {
  title: "My trains | Railway Express",
  description: "View every train and add new ones.",
}

export default async function TrainsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireDashboardRole(OPERATOR_ROLE, ADMIN_ROLE)

  const { created } = await searchParams

  let initialData: ListTrainsResponse | null = null
  let loadError: string | null = null

  try {
    initialData = await listTrains({ page: 1, limit: 10 })
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Could not load trains."
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Operator workspace
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
            My trains
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Every train on record. Add a new train with its route, classes,
            fares, and seat counts.
          </p>
        </header>

        <Link
          href="/dashboard/trains/new"
          className={cn(buttonVariants(), "h-10 shrink-0 gap-1.5 px-4")}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add train
        </Link>
      </div>

      {created === "1" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm text-foreground"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>
            <span className="font-semibold">Train saved.</span> The new train is
            now in the list below.
          </p>
        </div>
      )}

      <TrainsList initialData={initialData} initialError={loadError} />
    </div>
  )
}
