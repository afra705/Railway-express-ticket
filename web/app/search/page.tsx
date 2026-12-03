import type { Metadata } from "next"
import { TrainFront } from "lucide-react"

import { listTrains } from "@/app/all-api/train"
import Navbar from "@/app/home/Navbar"
import {
  DEFAULT_TRAIN_SEARCH_VALUES,
  TrainSearchForm,
  type TrainSearchValues,
} from "@/components/search/train-search-form"

export const metadata: Metadata = {
  title: "Search trains | Railway Express",
  description: "Search trains in detail.",
}

function readParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? ""
  return value ?? ""
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams

  let trainCount: number | null = null

  try {
    const response = await listTrains()
    trainCount = response.data.length
  } catch {
    trainCount = null
  }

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
            Choose your departure station, destination, and travel date.
          </p>
        </header>

        <div className="mt-8 max-w-4xl">
          <TrainSearchForm
            key={`${initialValues.from}|${initialValues.to}|${initialValues.date}`}
            initialValues={initialValues}
          />

          <p
            role="status"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-muted-foreground"
          >
            <TrainFront
              className="size-4 shrink-0 text-primary"
              strokeWidth={2}
              aria-hidden="true"
            />
            {trainCount === null ? (
              <span>Train count is unavailable right now.</span>
            ) : (
              <span>
                <span className="font-semibold text-foreground">
                  {trainCount}
                </span>{" "}
                {trainCount === 1 ? "train" : "trains"} in total
              </span>
            )}
          </p>
        </div>
      </main>
    </div>
  )
}
