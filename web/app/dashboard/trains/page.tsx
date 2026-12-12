import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Clock,
  Eye,
  MapPin,
  Pencil,
  Plus,
  Ticket,
  Trash2,
  TrainFront,
} from "lucide-react"

import {
  listTrains,
  type TrainClassKey,
  type TrainRecord,
} from "@/app/all-api/train"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { ADMIN_ROLE, OPERATOR_ROLE } from "@/lib/roles"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "My trains | Railway Express",
  description: "View every train and add new ones.",
}

const CLASS_LABELS: Record<TrainClassKey, string> = {
  economy: "Economy",
  standard: "Standard",
  premium: "Premium",
}

const savedAtFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
})

function getTotalSeats(train: TrainRecord) {
  return train.classes.reduce((total, item) => total + item.seatCount, 0)
}

function TrainRow({ train }: { train: TrainRecord }) {
  const totalSeats = getTotalSeats(train)

  return (
    <article className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <TrainFront className="size-5" strokeWidth={2} aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-lg font-semibold tracking-[-0.01em] text-foreground">
                {train.name}
              </h2>
              <Badge variant="outline">#{train.number}</Badge>
            </div>

            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                {train.origin}
              </span>
              <ArrowRight
                className="size-3.5 shrink-0 text-muted-foreground/60"
                aria-hidden="true"
              />
              <span>{train.destination}</span>
              <span
                className="text-muted-foreground/40"
                aria-hidden="true"
              >
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                {train.departureTime} – {train.arrivalTime}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <Link
            href={`/dashboard/trains/${train.id}/tickets`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <Ticket className="size-3.5" aria-hidden="true" />
            Tickets
          </Link>
          <Button variant="outline" size="sm" disabled title="Coming soon">
            <Eye className="size-3.5" aria-hidden="true" />
            View details
          </Button>
          <Button variant="outline" size="sm" disabled title="Coming soon">
            <Pencil className="size-3.5" aria-hidden="true" />
            Update
          </Button>
          <Button variant="destructive" size="sm" disabled title="Coming soon">
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-border pt-4">
        {train.classes.length === 0 ? (
          <p className="text-xs text-muted-foreground">No classes recorded</p>
        ) : (
          train.classes.map((trainClass) => (
            <Badge key={trainClass.class} variant="secondary">
              {CLASS_LABELS[trainClass.class]} · {trainClass.seatCount} seats
            </Badge>
          ))
        )}

        <div className="ml-auto flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {totalSeats > 0 && <span>{totalSeats} seats total</span>}
          <span>
            Added {savedAtFormatter.format(new Date(train.createdAt))}
          </span>
        </div>
      </div>
    </article>
  )
}

export default async function TrainsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireDashboardRole(OPERATOR_ROLE, ADMIN_ROLE)

  const { created } = await searchParams

  let trains: TrainRecord[] = []
  let loadError: string | null = null

  try {
    const response = await listTrains()
    trains = response.data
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

      {loadError ? (
        <section
          role="alert"
          className="rounded-2xl border border-destructive/25 bg-destructive/10 p-5"
        >
          <div className="flex items-start gap-3">
            <CircleAlert
              className="mt-0.5 size-4 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-destructive">
                Could not load trains
              </p>
              <p className="mt-1 text-sm text-destructive">{loadError}</p>
              <Link
                href="/dashboard/trains"
                className="mt-3 inline-flex rounded-lg text-sm font-semibold text-destructive underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                Try again
              </Link>
            </div>
          </div>
        </section>
      ) : trains.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center sm:px-10">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
            <TrainFront className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-heading text-xl font-semibold text-foreground">
            No trains yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Add the first train with its route, classes, fares, and seat counts.
          </p>
          <Link
            href="/dashboard/trains/new"
            className={cn(buttonVariants(), "mt-6 h-10 gap-1.5 px-4")}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add the first train
          </Link>
        </section>
      ) : (
        <section aria-label="Saved trains" className="space-y-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-foreground">
              {trains.length} {trains.length === 1 ? "train" : "trains"} on
              record
            </p>
            <p className="text-xs text-muted-foreground">
              View details, update, and delete are coming in the next step.
            </p>
          </div>

          <ul className="space-y-3">
            {trains.map((train) => (
              <li key={train.id}>
                <TrainRow train={train} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
