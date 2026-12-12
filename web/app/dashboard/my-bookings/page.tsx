import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Ticket } from "lucide-react"

import type { TrainClassKey } from "@/app/all-api/train"
import { Badge } from "@/components/ui/badge"
import { formatJourneyDate } from "@/lib/datetime"
import { db } from "@/lib/mongodb"
import { getSession } from "@/lib/session"
import { formatTaka, TRAIN_CLASS_LABELS } from "@/lib/train-fare"

export const metadata: Metadata = {
  title: "My bookings | Railway Express",
  description: "Your booking references, journeys and tickets.",
}

type BookingSummary = {
  reference: string
  status: string
  trainName: string
  trainNumber: string
  from: string
  to: string
  date: string
  departureTime: string
  arrivalTime: string
  classKey: TrainClassKey
  coach: string
  seatNumbers: number[]
  quantity: number
  totalAmount: number
  passengers: Array<{ name: string }>
}

/** Passenger booking list for the signed-in account. */
export default async function MyBookingsPage() {
  const session = await getSession()
  const email = session?.user.email

  let bookings: BookingSummary[] = []

  // Bookings are not linked to an account id yet, so match the contact email
  // that the booking flow prefills from the signed-in passenger.
  if (email) {
    try {
      bookings = await db
        .collection<BookingSummary>("bookings")
        .find({
          $or: [
            { ownerEmail: email },
            { ownerEmail: { $exists: false }, "contact.email": email },
          ],
        })
        .sort({ createdAt: -1 })
        .toArray()
    } catch (error) {
      console.error("Could not load bookings for the signed-in user:", error)
    }
  }

  return (
    <div>
      <header className="max-w-2xl">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
          My bookings
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Every journey you book appears here with its reference, passengers and
          tickets.
        </p>
      </header>

      <section
        aria-label="Your bookings"
        className="mt-8 overflow-hidden rounded-2xl border border-border bg-card"
      >
        <div className="flex items-center justify-between gap-4 border-b border-dashed border-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
              Your journeys
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {bookings.length === 0
                ? "Confirmed bookings, ready to open."
                : `${bookings.length} ${
                    bookings.length === 1 ? "booking" : "bookings"
                  }`}
            </p>
          </div>
          <Ticket
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </div>

        {bookings.length === 0 ? (
          <div className="px-6 py-12 text-center sm:py-16">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <Ticket className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
              No bookings yet
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Once you complete a payment, your booking reference and tickets
              will show up here.
            </p>
            <Link
              href="/search"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_14px_30px_-18px_rgba(20,83,45,0.9)] transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
            >
              Search trains
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {bookings.map((booking) => {
              const isSeatLevel = booking.seatNumbers.length > 0
              const places = isSeatLevel
                ? booking.seatNumbers.join(", ")
                : String(booking.quantity)

              return (
                <li
                  key={booking.reference}
                  className="px-5 py-5 sm:px-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-heading text-lg font-semibold text-foreground">
                        {booking.from} to {booking.to}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {booking.trainName} · #{booking.trainNumber} ·{" "}
                        {formatJourneyDate(booking.date)}
                      </p>
                    </div>
                    <Badge
                      variant={booking.status === "paid" ? "default" : "outline"}
                      className="capitalize"
                    >
                      {booking.status}
                    </Badge>
                  </div>

                  <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Reference
                      </dt>
                      <dd className="mt-0.5 font-mono font-medium text-foreground">
                        {booking.reference}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Departure
                      </dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {booking.departureTime} – {booking.arrivalTime}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        {isSeatLevel ? "Class & seats" : "Class & tickets"}
                      </dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {TRAIN_CLASS_LABELS[booking.classKey]} ·{" "}
                        {booking.coach} · {places}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Total</dt>
                      <dd className="mt-0.5 font-semibold text-foreground">
                        {formatTaka(booking.totalAmount)}
                      </dd>
                    </div>
                  </dl>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
