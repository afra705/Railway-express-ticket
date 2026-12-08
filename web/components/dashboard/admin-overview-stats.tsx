"use client"

import { useCallback, useEffect, useState } from "react"
import {
  CalendarClock,
  CalendarDays,
  CircleAlert,
  RefreshCw,
  Ticket,
  TrendingUp,
  Wallet,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { getStatsOverview, type StatsOverview } from "@/app/all-api/stats"
import { Button } from "@/components/ui/button"
import { formatTaka } from "@/lib/train-fare"

const dayFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})

function formatDay(date: string) {
  return dayFormatter.format(new Date(`${date}T00:00:00Z`))
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Could not load dashboard statistics."
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon
  label: string
  value: string
  hint: string
}) {
  return (
    <div className="bg-card px-5 py-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <Icon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
      <p className="mt-2 font-heading text-2xl font-semibold text-foreground tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  )
}

export function AdminOverviewStats() {
  const [stats, setStats] = useState<StatsOverview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isActive = true

    getStatsOverview()
      .then(({ data }) => {
        if (isActive) setStats(data)
      })
      .catch((loadError: unknown) => {
        if (isActive) setError(getErrorMessage(loadError))
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  const retry = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const { data } = await getStatsOverview()
      setStats(data)
    } catch (loadError) {
      setError(getErrorMessage(loadError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  if (isLoading) {
    return (
      <div aria-busy="true" aria-live="polite" className="space-y-6">
        <span className="sr-only">Loading statistics…</span>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="bg-card px-5 py-4">
              <div className="h-3 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-3 h-7 w-16 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-2.5 w-28 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>

        <div className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    )
  }

  if (error || !stats) {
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
              Could not load statistics
            </p>
            <p className="mt-1 text-sm text-destructive">
              {error ?? "The statistics API returned an unexpected response."}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => void retry()}
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      </section>
    )
  }

  const cards: Array<{
    label: string
    value: string
    hint: string
    icon: LucideIcon
  }> = [
    {
      label: "Total bookings",
      value: stats.totalBookings.toLocaleString("en-US"),
      hint: "All bookings on record",
      icon: Ticket,
    },
    {
      label: "Total revenue",
      value: formatTaka(stats.totalRevenue),
      hint: "Paid bookings only",
      icon: Wallet,
    },
    {
      label: "Today's bookings",
      value: stats.todayBookings.toLocaleString("en-US"),
      hint: "Created today in Dhaka",
      icon: CalendarDays,
    },
    {
      label: "Upcoming journeys",
      value: stats.upcomingPaidJourneys.toLocaleString("en-US"),
      hint: "Paid, journey date from today",
      icon: CalendarClock,
    },
  ]

  const peakBookings = Math.max(
    ...stats.last7Days.map((day) => day.bookings),
    1
  )

  return (
    <div className="space-y-6">
      <section
        aria-label="Platform totals"
        className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4"
      >
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between gap-4 border-b border-dashed border-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
              Last 7 days
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Bookings created each day, Asia/Dhaka.
            </p>
          </div>
          <TrendingUp
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </div>

        {stats.last7Days.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground sm:px-6">
            No daily booking data yet.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {stats.last7Days.map((day) => {
              const width = (day.bookings / peakBookings) * 100

              return (
                <li
                  key={day.date}
                  className="grid grid-cols-[5.5rem_1fr_2.5rem] items-center gap-3 px-5 py-3 sm:px-6"
                >
                  <span className="text-xs font-medium text-muted-foreground">
                    {formatDay(day.date)}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 overflow-hidden rounded-full bg-muted"
                  >
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${width}%` }}
                    />
                  </span>
                  <span className="text-right text-sm font-semibold text-foreground tabular-nums">
                    {day.bookings}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
