"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CircleAlert,
  Clock,
  Eye,
  LoaderCircle,
  MapPin,
  Pencil,
  Plus,
  Ticket,
  TrainFront,
  Trash2,
} from "lucide-react"

import {
  listTrains,
  type ListTrainsResponse,
  type TrainClassKey,
  type TrainRecord,
} from "@/app/all-api/train"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 10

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

export function TrainsList({
  initialData,
  initialError,
}: {
  initialData: ListTrainsResponse | null
  initialError: string | null
}) {
  const [result, setResult] = useState(initialData)
  const [error, setError] = useState(initialError)
  const [loading, setLoading] = useState(false)
  const [requestedPage, setRequestedPage] = useState(
    initialData?.currentPage ?? 1
  )

  async function loadPage(nextPage: number) {
    if (loading || nextPage === result?.currentPage) return

    setRequestedPage(nextPage)
    setLoading(true)
    setError(null)

    try {
      setResult(await listTrains({ page: nextPage, limit: PAGE_SIZE }))
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load trains."
      )
    } finally {
      setLoading(false)
    }
  }

  if (error) {
    return (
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
            <p className="mt-1 text-sm text-destructive">{error}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => loadPage(requestedPage)}
              disabled={loading}
            >
              Try again
            </Button>
          </div>
        </div>
      </section>
    )
  }

  if (!result || result.totalData === 0) {
    return (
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
    )
  }

  const { data, totalData, totalPages, currentPage } = result
  const firstItem = (currentPage - 1) * PAGE_SIZE + 1
  const lastItem = Math.min(currentPage * PAGE_SIZE, totalData)
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <section
      aria-label="Saved trains"
      aria-busy={loading}
      className="space-y-3"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium text-foreground">
          {totalData} {totalData === 1 ? "train" : "trains"} on record
        </p>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          {loading && (
            <LoaderCircle
              className="size-3.5 animate-spin"
              aria-hidden="true"
            />
          )}
          {loading
            ? `Loading page ${requestedPage}…`
            : `Showing ${firstItem}–${lastItem} of ${totalData}`}
        </p>
      </div>

      <ul
        className={cn(
          "space-y-3 transition-opacity",
          loading && "opacity-60"
        )}
      >
        {data.map((train) => (
          <li key={train.id}>
            <TrainRow train={train} />
          </li>
        ))}
      </ul>

      <nav
        aria-label="Train pages"
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-xs text-muted-foreground">
          Page {currentPage} of {totalPages}
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadPage(currentPage - 1)}
            disabled={currentPage <= 1 || loading}
          >
            Previous
          </Button>

          {pages.map((pageNumber) => (
            <Button
              key={pageNumber}
              variant={pageNumber === currentPage ? "default" : "outline"}
              size="sm"
              aria-current={pageNumber === currentPage ? "page" : undefined}
              aria-label={`Page ${pageNumber}`}
              onClick={() => loadPage(pageNumber)}
              disabled={loading}
            >
              {pageNumber}
            </Button>
          ))}

          <Button
            variant="outline"
            size="sm"
            onClick={() => loadPage(currentPage + 1)}
            disabled={currentPage >= totalPages || loading}
          >
            Next
          </Button>
        </div>
      </nav>
    </section>
  )
}
