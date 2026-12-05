"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Minus, Plus, Users } from "lucide-react"

import type { TrainClassKey, TrainRecord } from "@/app/all-api/train"
import { BookingSteps } from "@/components/booking/booking-steps"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { saveBookingDraft, type BookingDraft } from "@/lib/booking-draft"
import {
  formatDuration,
  formatJourneyDate,
  getDurationMinutes,
} from "@/lib/datetime"
import {
  calculateFare,
  formatTaka,
  TRAIN_CLASS_DESCRIPTIONS,
  TRAIN_CLASS_LABELS,
} from "@/lib/train-fare"
import { cn } from "@/lib/utils"

/**
 * The booking mockup allows up to four passengers per booking. The API has no
 * group-size limit yet, so keep the UI limit in one place.
 */
const MAX_PASSENGERS = 4

type TripBookingProps = {
  train: TrainRecord
  from: string
  to: string
  date: string
  distanceKm: number | null
  defaultClass?: TrainClassKey
}

/**
 * Demo seat inventory: marks a stable set of seats as taken so the seat map
 * looks realistic. Replace this with real availability once bookings exist.
 */
function getDemoUnavailableSeats(seed: string, seatCount: number) {
  const unavailable = new Set<number>()
  let hash = 0

  for (const character of seed) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }

  for (let seat = 1; seat <= seatCount; seat += 1) {
    if ((hash + seat * 17) % 7 === 0) unavailable.add(seat)
  }

  return unavailable
}

export function TripBooking({
  train,
  from,
  to,
  date,
  distanceKm,
  defaultClass,
}: TripBookingProps) {
  const router = useRouter()

  const initialClass =
    train.classes.find((item) => item.class === defaultClass) ??
    train.classes[0]

  const [classKey, setClassKey] = useState<TrainClassKey>(initialClass.class)
  const [selectedSeats, setSelectedSeats] = useState<number[]>([])
  const [quantity, setQuantity] = useState(1)

  const selectedClass = train.classes.find((item) => item.class === classKey)
  const isSeatLevel = selectedClass?.inventoryStrategy === "seat-level"

  const passengerCount = isSeatLevel ? selectedSeats.length : quantity
  const farePerPassenger = selectedClass
    ? calculateFare(selectedClass, distanceKm)
    : 0
  const total = farePerPassenger * passengerCount

  const seatLimit = selectedClass ? Math.min(selectedClass.seatCount, 100) : 0
  const seatNumbers = Array.from({ length: seatLimit }, (_, index) => index + 1)
  const unavailableSeats = isSeatLevel
    ? getDemoUnavailableSeats(`${train.id}:${classKey}`, seatLimit)
    : new Set<number>()

  function chooseClass(nextClass: TrainClassKey) {
    setClassKey(nextClass)
    setSelectedSeats([])
    setQuantity(1)
  }

  function toggleSeat(seat: number) {
    setSelectedSeats((current) => {
      if (current.includes(seat)) {
        return current.filter((item) => item !== seat)
      }

      if (current.length >= MAX_PASSENGERS) return current

      return [...current, seat].sort((a, b) => a - b)
    })
  }

  function continueToPassengers() {
    if (!selectedClass || passengerCount === 0) return

    const draft: BookingDraft = {
      trainId: train.id,
      trainName: train.name,
      trainNumber: train.number,
      from,
      to,
      date,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      classKey,
      coach: "C",
      seatNumbers: isSeatLevel ? selectedSeats : [],
      quantity: isSeatLevel ? 0 : quantity,
      farePerPassenger,
      passengers: [],
      contact: { phone: "", email: "" },
    }

    saveBookingDraft(draft)
    router.push("/booking/passengers")
  }

  return (
    <div className="min-h-dvh bg-background">
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <BookingSteps current={2} />

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          <div className="space-y-6">
            <header className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  {train.name}
                </h1>
                <Badge variant="outline">#{train.number}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {from} to {to} · {formatJourneyDate(date)}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <div>
                  <p className="font-heading text-2xl font-semibold text-foreground">
                    {train.departureTime}
                  </p>
                  <p className="text-xs text-muted-foreground">{from}</p>
                </div>
                <div className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {formatDuration(
                      getDurationMinutes(train.departureTime, train.arrivalTime)
                    )}
                  </span>
                  <span className="h-px w-full border-t border-dashed border-border" />
                </div>
                <div className="text-right">
                  <p className="font-heading text-2xl font-semibold text-foreground">
                    {train.arrivalTime}
                  </p>
                  <p className="text-xs text-muted-foreground">{to}</p>
                </div>
              </div>
            </header>

            <section className="rounded-2xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground">
                Choose a class
              </h2>

              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {train.classes.map((item) => {
                  const isSelected = item.class === classKey

                  return (
                    <button
                      key={item.class}
                      type="button"
                      onClick={() => chooseClass(item.class)}
                      aria-pressed={isSelected}
                      className={cn(
                        "rounded-xl border p-3 text-left transition-colors",
                        isSelected
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-border bg-background hover:border-primary/40"
                      )}
                    >
                      <p className="text-sm font-medium text-foreground">
                        {TRAIN_CLASS_LABELS[item.class]}
                      </p>
                      <p className="mt-1 font-heading text-lg font-semibold text-foreground">
                        {formatTaka(calculateFare(item, distanceKm))}
                      </p>
                      <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
                        {TRAIN_CLASS_DESCRIPTIONS[item.class]} ·{" "}
                        {item.seatCount} seats
                      </p>
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-foreground">
                  {isSeatLevel ? "Choose your seats" : "Number of tickets"}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Users className="size-3.5" aria-hidden="true" />
                  Up to {MAX_PASSENGERS} passengers
                </span>
              </div>

              {isSeatLevel ? (
                <>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Coach C · {seatLimit} seats
                  </p>

                  <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {seatNumbers.map((seat) => {
                      const isUnavailable = unavailableSeats.has(seat)
                      const isSelected = selectedSeats.includes(seat)

                      return (
                        <button
                          key={seat}
                          type="button"
                          disabled={isUnavailable}
                          aria-pressed={isSelected}
                          onClick={() => toggleSeat(seat)}
                          className={cn(
                            "h-10 rounded-lg border text-sm font-medium transition-colors",
                            isUnavailable
                              ? "cursor-not-allowed border-border bg-muted text-muted-foreground/50 line-through"
                              : isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-foreground hover:border-primary/50"
                          )}
                        >
                          {seat}
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-3 rounded border border-border bg-background" />
                      Available
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-3 rounded bg-primary" />
                      Selected
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-3 rounded bg-muted" />
                      Unavailable
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Economy tickets are counted. No seat number is picked.
                  </p>

                  <div className="mt-4 flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Remove one ticket"
                      disabled={quantity <= 1}
                      onClick={() =>
                        setQuantity((value) => Math.max(1, value - 1))
                      }
                    >
                      <Minus aria-hidden="true" />
                    </Button>
                    <span className="w-8 text-center font-heading text-xl font-semibold text-foreground">
                      {quantity}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Add one ticket"
                      disabled={quantity >= Math.min(MAX_PASSENGERS, seatLimit)}
                      onClick={() =>
                        setQuantity((value) =>
                          Math.min(MAX_PASSENGERS, seatLimit, value + 1)
                        )
                      }
                    >
                      <Plus aria-hidden="true" />
                    </Button>
                  </div>
                </>
              )}
            </section>
          </div>

          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle>Fare summary</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Journey date</span>
                <span className="font-medium text-foreground">
                  {formatJourneyDate(date)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Class</span>
                <span className="font-medium text-foreground">
                  {TRAIN_CLASS_LABELS[classKey]}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Coach</span>
                <span className="font-medium text-foreground">C</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">
                  {isSeatLevel ? "Seats" : "Tickets"}
                </span>
                <span className="text-right font-medium text-foreground">
                  {isSeatLevel
                    ? selectedSeats.length > 0
                      ? selectedSeats.join(", ")
                      : "Not selected"
                    : quantity}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">
                  Fare per passenger
                </span>
                <span className="font-medium text-foreground">
                  {formatTaka(farePerPassenger)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <span className="font-semibold text-foreground">
                  Grand total
                </span>
                <span className="font-heading text-xl font-semibold text-foreground">
                  {formatTaka(total)}
                </span>
              </div>
            </CardContent>

            <CardFooter>
              <Button
                type="button"
                className="w-full"
                disabled={passengerCount === 0}
                onClick={continueToPassengers}
              >
                Continue to passenger details
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  )
}
