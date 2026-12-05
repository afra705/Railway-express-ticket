"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CreditCard, Info, Pencil } from "lucide-react"

import {
  BookingApiError,
  createBooking,
  type BookingPassengerInput,
} from "@/app/all-api/booking"
import { BookingSteps } from "@/components/booking/booking-steps"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getPassengerCount, useBookingDraft } from "@/lib/booking-draft"
import { formatJourneyDate } from "@/lib/datetime"
import { formatTaka, TRAIN_CLASS_LABELS } from "@/lib/train-fare"
import { cn } from "@/lib/utils"

const PAYMENT_METHODS = [
  { id: "bkash", label: "bKash", hint: "Mobile wallet", color: "#e2136e" },
  { id: "nagad", label: "Nagad", hint: "Mobile wallet", color: "#f6921e" },
  { id: "rocket", label: "Rocket", hint: "Mobile wallet", color: "#8c3494" },
  { id: "card", label: "Card", hint: "Debit or credit", color: "#1d4ed8" },
] as const

type PaymentMethod = (typeof PAYMENT_METHODS)[number]["id"]

type SaveState =
  | { status: "idle" }
  | { status: "saving" }
  | { status: "error"; message: string }

function EmptyState({
  missingPassengers = false,
}: {
  missingPassengers?: boolean
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          {missingPassengers
            ? "Passenger details are missing"
            : "No trip selected"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {missingPassengers
            ? "Add the passengers travelling on this trip before reviewing payment."
            : "Start by searching for a train and choosing your seats."}
        </p>
        <Link
          href={missingPassengers ? "/booking/passengers" : "/search"}
          className="mt-5 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {missingPassengers ? "Add passenger details" : "Search trains"}
        </Link>
      </div>
    </main>
  )
}

export function ReviewPayment() {
  const draft = useBookingDraft()
  const router = useRouter()
  const [method, setMethod] = useState<PaymentMethod>("bkash")
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" })
  const saveInFlight = useRef(false)

  if (!draft) {
    return <EmptyState />
  }

  if (draft.passengers.length === 0) {
    return <EmptyState missingPassengers />
  }

  const passengerCount = getPassengerCount(draft)
  const total = draft.farePerPassenger * passengerCount

  const saveBooking = async () => {
    if (saveInFlight.current) return

    saveInFlight.current = true

    const passengers: BookingPassengerInput[] = []

    for (const passenger of draft.passengers) {
      const age = Number(passenger.age)

      if (
        !passenger.name.trim() ||
        !Number.isInteger(age) ||
        age < 1 ||
        age > 120 ||
        passenger.gender === ""
      ) {
        saveInFlight.current = false
        setSaveState({
          status: "error",
          message: "Add valid details for every passenger before saving.",
        })
        return
      }

      passengers.push({
        name: passenger.name.trim(),
        age,
        gender: passenger.gender,
      })
    }

    setSaveState({ status: "saving" })

    try {
      const response = await createBooking({
        trainId: draft.trainId,
        trainName: draft.trainName,
        trainNumber: draft.trainNumber,
        from: draft.from,
        to: draft.to,
        date: draft.date,
        departureTime: draft.departureTime,
        arrivalTime: draft.arrivalTime,
        classKey: draft.classKey,
        coach: draft.coach,
        seatNumbers: draft.seatNumbers,
        quantity: draft.quantity,
        farePerPassenger: draft.farePerPassenger,
        passengers,
        contact: {
          phone: draft.contact.phone.trim(),
          email: draft.contact.email.trim(),
        },
      })

      router.push(`/booking/payment/${encodeURIComponent(response.bookingId)}`)
    } catch (error) {
      saveInFlight.current = false

      const message =
        error instanceof BookingApiError
          ? [error.message, ...Object.values(error.errors)].join(" ")
          : "Could not save the booking. Please try again."

      setSaveState({ status: "error", message })
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <BookingSteps current={4} />

      <header className="mt-6 max-w-2xl">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground">
          Review and pay
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Check the passenger details, then choose how you want to pay.
        </p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Passengers
              </h2>
              <Link
                href="/booking/passengers"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                Edit
              </Link>
            </div>

            <ul className="mt-3 divide-y divide-border">
              {draft.passengers.map((passenger, index) => (
                <li
                  key={`${passenger.name}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {passenger.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {passenger.age} years ·{" "}
                      {passenger.gender === "male"
                        ? "Male"
                        : passenger.gender === "female"
                          ? "Female"
                          : "Other"}
                    </p>
                  </div>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                    Passenger {index + 1}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Contact details
              </h2>
              <Link
                href="/booking/passengers"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                Edit
              </Link>
            </div>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {draft.contact.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {draft.contact.phone}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <CreditCard className="size-4 text-primary" aria-hidden="true" />
              Payment method
            </h2>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {PAYMENT_METHODS.map((paymentMethod) => (
                <label
                  key={paymentMethod.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors",
                    method === paymentMethod.id
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-background hover:border-primary/40"
                  )}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={paymentMethod.id}
                    checked={method === paymentMethod.id}
                    onChange={() => {
                      setMethod(paymentMethod.id)
                    }}
                    className="size-4 accent-primary"
                  />
                  <span
                    aria-hidden="true"
                    className="size-8 shrink-0 rounded-lg"
                    style={{ backgroundColor: paymentMethod.color }}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-foreground">
                      {paymentMethod.label}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {paymentMethod.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>

            <p className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Payment is not connected yet. Continuing saves this booking as
              unpaid and opens the payment page; no money is charged.
            </p>
          </section>
        </div>

        <Card className="lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle>Payment summary</CardTitle>
          </CardHeader>

          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="font-medium text-foreground">{draft.trainName}</p>
              <p className="text-xs text-muted-foreground">
                #{draft.trainNumber} · {draft.from} to {draft.to}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Date</span>
              <span className="font-medium text-foreground">
                {formatJourneyDate(draft.date)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Class</span>
              <span className="font-medium text-foreground">
                {TRAIN_CLASS_LABELS[draft.classKey]}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">
                {draft.seatNumbers.length > 0 ? "Seats" : "Tickets"}
              </span>
              <span className="text-right font-medium text-foreground">
                {draft.seatNumbers.length > 0
                  ? draft.seatNumbers.join(", ")
                  : draft.quantity}
              </span>
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">
                  Ticket price × {passengerCount}
                </span>
                <span className="font-medium text-foreground">
                  {formatTaka(total)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-heading text-xl font-semibold text-foreground">
                  {formatTaka(total)}
                </span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex-col items-stretch gap-3">
            <Button
              type="button"
              size="lg"
              onClick={saveBooking}
              disabled={saveState.status === "saving"}
            >
              {saveState.status === "saving"
                ? "Saving booking..."
                : "Save and continue to payment"}
            </Button>

            {saveState.status === "error" && (
              <p
                role="alert"
                className="rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
              >
                {saveState.message}
              </p>
            )}

            <Link
              href="/booking/passengers"
              className="text-center text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Back to passenger details
            </Link>
          </CardFooter>
        </Card>
      </div>
    </main>
  )
}
