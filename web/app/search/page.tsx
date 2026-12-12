import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Clock, TrainFront } from "lucide-react"

import { listAllTrains, type TrainRecord } from "@/app/all-api/train"
import Navbar from "@/app/home/Navbar"
import { ClassFilter } from "@/components/search/class-filter"
import { TrainSearchForm } from "@/components/search/train-search-form"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  formatDuration,
  formatJourneyDate,
  getDurationMinutes,
} from "@/lib/datetime"
import { getDistanceKm } from "@/lib/stations"
import {
  calculateFare,
  formatTaka,
  isTrainClassKey,
  TRAIN_CLASS_LABELS,
} from "@/lib/train-fare"
import type { TrainClassKey } from "@/app/all-api/train"
import {
  DEFAULT_TRAIN_SEARCH_VALUES,
  type TrainSearchValues,
} from "@/lib/train-search"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Search trains | Railway Express",
  description: "Search trains in detail.",
}

function readParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? ""
  return value ?? ""
}

function normalizeStation(value: string) {
  return value.trim().toLowerCase()
}

/** Trains are matched on the route they record: origin and destination. */
function matchesRoute(train: TrainRecord, from: string, to: string) {
  const origin = normalizeStation(from)
  const destination = normalizeStation(to)

  if (origin && normalizeStation(train.origin) !== origin) return false
  if (destination && normalizeStation(train.destination) !== destination) {
    return false
  }

  return true
}

function TrainResult({
  train,
  from,
  to,
  date,
  distanceKm,
  selectedClasses,
}: {
  train: TrainRecord
  from: string
  to: string
  date: string
  distanceKm: number | null
  selectedClasses: TrainClassKey[]
}) {
  const visibleClasses = train.classes.filter(
    (item) =>
      selectedClasses.length === 0 || selectedClasses.includes(item.class)
  )
  const duration = formatDuration(
    getDurationMinutes(train.departureTime, train.arrivalTime)
  )

  const query = new URLSearchParams({ from, to, date })
  if (selectedClasses.length === 1) {
    query.set("class", selectedClasses[0])
  }
  const tripHref = `/trips/${encodeURIComponent(train.id)}?${query.toString()}`

  return (
    <article className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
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
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                {train.departureTime} – {train.arrivalTime}
              </span>
              <span className="text-muted-foreground/40" aria-hidden="true">
                ·
              </span>
              <span>{duration}</span>
            </p>
          </div>
        </div>

        {visibleClasses.length > 0 ? (
          <Link
            href={tripHref}
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
          >
            Book now
          </Link>
        ) : (
          <span className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground">
            Not bookable yet
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-4 text-sm">
        <span className="font-medium text-foreground">{from}</span>
        <ArrowRight
          className="size-3.5 text-muted-foreground/60"
          aria-hidden="true"
        />
        <span className="font-medium text-foreground">{to}</span>
      </div>

      {visibleClasses.length > 0 ? (
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {visibleClasses.map((item) => (
            <div
              key={item.class}
              className="rounded-xl border border-border bg-background p-3"
            >
              <p className="text-xs font-medium text-muted-foreground">
                {TRAIN_CLASS_LABELS[item.class]}
              </p>
              <p className="mt-1 font-heading text-lg font-semibold text-foreground">
                {formatTaka(calculateFare(item, distanceKm))}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {item.seatCount} seats
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-xl border border-dashed border-border px-3 py-3 text-sm text-muted-foreground">
          Fares are not configured for this train yet.
        </p>
      )}
    </article>
  )
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams

  const initialValues: TrainSearchValues = {
    from:
      params.from === undefined
        ? DEFAULT_TRAIN_SEARCH_VALUES.from
        : readParam(params.from),
    to:
      params.to === undefined
        ? DEFAULT_TRAIN_SEARCH_VALUES.to
        : readParam(params.to),
    date:
      params.date === undefined
        ? DEFAULT_TRAIN_SEARCH_VALUES.date
        : readParam(params.date),
  }

  const selectedClasses = readParam(params.classes)
    .split(",")
    .filter(isTrainClassKey)

  let trains: TrainRecord[] = []
  let totalCount = 0
  let loadError = false

  try {
    const response = await listAllTrains()
    totalCount = response.totalData
    trains = response.data.filter((train) =>
      matchesRoute(train, initialValues.from, initialValues.to)
    )
  } catch {
    loadError = true
  }

  const visibleTrains =
    selectedClasses.length === 0
      ? trains
      : trains.filter((train) =>
          train.classes.some((item) => selectedClasses.includes(item.class))
        )

  const distanceKm = getDistanceKm(initialValues.from, initialValues.to)
  const isFiltered =
    initialValues.from.trim() !== "" || initialValues.to.trim() !== ""

  return (
    <div className="min-h-dvh bg-background">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Find a journey
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
            Search trains
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {initialValues.from} to {initialValues.to}
            {initialValues.date
              ? ` · ${formatJourneyDate(initialValues.date)}`
              : ""}
          </p>
        </header>

        <div className="mt-8">
          <TrainSearchForm
            key={`${initialValues.from}|${initialValues.to}|${initialValues.date}`}
            initialValues={initialValues}
          />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[240px_1fr] lg:items-start">
          <aside className="lg:sticky lg:top-24">
            <ClassFilter selected={selectedClasses} />
          </aside>

          <section aria-label="Train results">
            <p
              role="status"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-muted-foreground"
            >
              <TrainFront
                className="size-4 shrink-0 text-primary"
                strokeWidth={2}
                aria-hidden="true"
              />
              {loadError ? (
                <span>Train data is unavailable right now.</span>
              ) : visibleTrains.length === 0 ? (
                <span>
                  No trains {isFiltered ? "match this route" : "available"}.
                </span>
              ) : (
                <span>
                  <span className="font-semibold text-foreground">
                    {visibleTrains.length}
                  </span>{" "}
                  {isFiltered ? (
                    <>
                      of{" "}
                      <span className="font-semibold text-foreground">
                        {totalCount}
                      </span>{" "}
                      {totalCount === 1 ? "train" : "trains"}{" "}
                      {visibleTrains.length === 1 ? "matches" : "match"} your
                      search
                    </>
                  ) : (
                    <>
                      {visibleTrains.length === 1 ? "train" : "trains"} in total
                    </>
                  )}
                </span>
              )}
            </p>

            {!loadError && visibleTrains.length === 0 && (
              <p className="mt-4 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-8 text-center text-sm leading-6 text-muted-foreground">
                {selectedClasses.length > 0
                  ? "No trains match these filters. Try clearing the class filter."
                  : isFiltered
                    ? "No trains match this route. Try a different departure or destination station."
                    : "No trains are available right now."}
              </p>
            )}

            {visibleTrains.length > 0 && (
              <ul className="mt-4 space-y-3">
                {visibleTrains.map((train) => (
                  <li key={train.id}>
                    <TrainResult
                      train={train}
                      from={initialValues.from}
                      to={initialValues.to}
                      date={initialValues.date}
                      distanceKm={distanceKm}
                      selectedClasses={selectedClasses}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
