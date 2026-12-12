import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { listAllTrains, type TrainRecord } from "@/app/all-api/train"
import Navbar from "@/app/home/Navbar"
import { normalizeJourneyDate, todayIsoDate } from "@/lib/datetime"
import { getDistanceKm } from "@/lib/stations"
import { isTrainClassKey } from "@/lib/train-fare"

import { TripBooking } from "./trip-booking"

export const metadata: Metadata = {
  title: "Trip details | Railway Express",
  description: "Choose a class and seats for your journey.",
}

function readParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? ""
  return value ?? ""
}

export default async function TripPage({
  params,
  searchParams,
}: {
  params: Promise<{ trainId: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { trainId } = await params
  const query = await searchParams

  let trains: TrainRecord[] = []
  let loadError = false

  try {
    const response = await listAllTrains()
    trains = response.data
  } catch {
    loadError = true
  }

  const train = trains.find((item) => item.id === trainId)

  if (loadError) {
    return (
      <div className="min-h-dvh bg-background">
        <Navbar />
        <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
            <h1 className="font-heading text-2xl font-semibold text-foreground">
              Train data is unavailable
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Check that the backend is running, then try again.
            </p>
            <Link
              href="/search"
              className="mt-5 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Back to search
            </Link>
          </div>
        </main>
      </div>
    )
  }

  if (!train) notFound()

  const from = readParam(query.from) || train.origin
  const to = readParam(query.to) || train.destination
  const date = normalizeJourneyDate(readParam(query.date)) || todayIsoDate()
  const requestedClass = readParam(query.class)
  const defaultClass = isTrainClassKey(requestedClass)
    ? requestedClass
    : undefined

  if (train.classes.length === 0) {
    return (
      <div className="min-h-dvh bg-background">
        <Navbar />
        <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
            <h1 className="font-heading text-2xl font-semibold text-foreground">
              This train is not bookable yet
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {train.name} does not have classes and fares configured. An
              operator can add them from the dashboard.
            </p>
            <Link
              href="/search"
              className="mt-5 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Back to search
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-background">
      <Navbar />
      <TripBooking
        train={train}
        from={from}
        to={to}
        date={date}
        distanceKm={getDistanceKm(from, to)}
        defaultClass={defaultClass}
      />
    </div>
  )
}
