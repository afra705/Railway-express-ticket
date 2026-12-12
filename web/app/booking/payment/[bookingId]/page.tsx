import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { CreditCard } from "lucide-react"

import {
  BookingApiError,
  getBooking,
  type BookingRecord,
} from "@/app/all-api/booking"
import Navbar from "@/app/home/Navbar"
import { BookingSteps } from "@/components/booking/booking-steps"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatJourneyDate } from "@/lib/datetime"
import { ADMIN_ROLE, DEFAULT_ROLE, isAppRole } from "@/lib/roles"
import { getSession } from "@/lib/session"
import { formatTaka, TRAIN_CLASS_LABELS } from "@/lib/train-fare"

import { PayNowButton } from "./pay-now-button"

export const metadata: Metadata = {
  title: "Payment | Railway Express",
  description: "Review the saved booking and continue to payment.",
}

function PaymentUnavailable() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          Booking data is unavailable
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The booking could not be loaded. Check that the backend is running,
          then try again.
        </p>
        <Link
          href="/search"
          className="mt-5 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Back to search
        </Link>
      </div>
    </main>
  )
}

function genderLabel(gender: BookingRecord["passengers"][number]["gender"]) {
  if (gender === "male") return "Male"
  if (gender === "female") return "Female"
  return "Other"
}

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ bookingId: string }>
}) {
  const { bookingId } = await params

  // Payment is only available inside a signed-in session (FR-PAY-6).
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const cookie = (await headers()).get("cookie") ?? undefined

  let booking: BookingRecord

  try {
    const response = await getBooking(bookingId, cookie)
    booking = response.data
  } catch (error) {
    if (error instanceof BookingApiError && error.status === 404) notFound()
    return (
      <div className="min-h-dvh bg-background">
        <Navbar />
        <PaymentUnavailable />
      </div>
    )
  }

  // A passenger only sees their own payment; admin may open any booking
  // (FR-PAY-5). Everyone else gets a 404 rather than another person's fare.
  const role = isAppRole(session.user.role)
    ? session.user.role
    : DEFAULT_ROLE
  const ownsBooking =
    booking.ownerEmail.trim().toLowerCase() ===
    session.user.email.trim().toLowerCase()

  if (role !== ADMIN_ROLE && !ownsBooking) {
    notFound()
  }

  const isSeatLevel = booking.seatNumbers.length > 0
  const placeLabel = isSeatLevel ? "Seats" : "Tickets"
  const places = isSeatLevel
    ? booking.seatNumbers.join(", ")
    : String(booking.quantity)

  return (
    <div className="min-h-dvh bg-background">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <BookingSteps current={5} />

        <header className="mt-6 max-w-2xl">
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground">
            Payment
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Review the saved booking, then continue with payment.
          </p>
        </header>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4">
          <div>
            <p className="text-xs text-muted-foreground">Booking reference</p>
            <p className="font-mono text-lg font-semibold text-foreground">
              {booking.reference}
            </p>
          </div>
          <Badge variant="outline" className="capitalize">
            {booking.status}
          </Badge>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          <div className="space-y-6">
            <section className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  {booking.from} to {booking.to}
                </h2>
                <Badge variant="outline">#{booking.trainNumber}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {booking.trainName} · {formatJourneyDate(booking.date)}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <div>
                  <p className="font-heading text-2xl font-semibold text-foreground">
                    {booking.departureTime}
                  </p>
                  <p className="text-xs text-muted-foreground">{booking.from}</p>
                </div>
                <div className="flex flex-1 flex-col items-center gap-1">
                  <span className="h-px w-full border-t border-dashed border-border" />
                </div>
                <div className="text-right">
                  <p className="font-heading text-2xl font-semibold text-foreground">
                    {booking.arrivalTime}
                  </p>
                  <p className="text-xs text-muted-foreground">{booking.to}</p>
                </div>
              </div>

              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-muted-foreground">Class</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {TRAIN_CLASS_LABELS[booking.classKey]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Coach</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {booking.coach}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{placeLabel}</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {places}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-foreground">
                  Passengers
                </h2>
                <span className="text-xs text-muted-foreground">
                  {booking.passengers.length === 1
                    ? "1 passenger"
                    : `${booking.passengers.length} passengers`}
                </span>
              </div>

              <ul className="mt-3 divide-y divide-border">
                {booking.passengers.map((passenger, index) => (
                  <li
                    key={`${passenger.name}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {passenger.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {passenger.age} years · {genderLabel(passenger.gender)}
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
              <h2 className="text-sm font-semibold text-foreground">
                Contact details
              </h2>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {booking.contact.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Phone</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {booking.contact.phone}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard
                  className="size-4 text-primary"
                  aria-hidden="true"
                />
                Payment summary
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="font-medium text-foreground">
                  {booking.trainName}
                </p>
                <p className="text-xs text-muted-foreground">
                  #{booking.trainNumber} · {booking.from} to {booking.to}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium text-foreground">
                  {formatJourneyDate(booking.date)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Class</span>
                <span className="font-medium text-foreground">
                  {TRAIN_CLASS_LABELS[booking.classKey]}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">{placeLabel}</span>
                <span className="text-right font-medium text-foreground">
                  {places}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">
                  Fare per passenger
                </span>
                <span className="font-medium text-foreground">
                  {formatTaka(booking.farePerPassenger)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-heading text-xl font-semibold text-foreground">
                  {formatTaka(booking.totalAmount)}
                </span>
              </div>
            </CardContent>

            <CardFooter className="flex-col items-stretch gap-3">
              <PayNowButton
                bookingId={booking.id}
                reference={booking.reference}
                amount={booking.totalAmount}
              />

              <Link
                href="/search"
                className="text-center text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Back to search
              </Link>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  )
}
