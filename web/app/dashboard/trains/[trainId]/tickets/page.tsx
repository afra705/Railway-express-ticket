import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, CircleAlert, Ticket } from "lucide-react"

import {
  listBookingsByTrainId,
  type BookingRecord,
} from "@/app/all-api/booking"
import { listAllTrains } from "@/app/all-api/train"
import { Badge } from "@/components/ui/badge"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { formatJourneyDate } from "@/lib/datetime"
import { ADMIN_ROLE, OPERATOR_ROLE } from "@/lib/roles"
import { formatTaka, TRAIN_CLASS_LABELS } from "@/lib/train-fare"

export const metadata: Metadata = {
  title: "Train tickets | Railway Express",
  description: "Every ticket booked for this train.",
}

const bookedAtFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
})

export default async function TrainTicketsPage({
  params,
}: {
  params: Promise<{ trainId: string }>
}) {
  await requireDashboardRole(OPERATOR_ROLE, ADMIN_ROLE)

  const { trainId } = await params

  let trains: Awaited<ReturnType<typeof listAllTrains>>["data"] = []
  let loadError: string | null = null

  try {
    trains = (await listAllTrains()).data
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Could not load the train."
  }

  if (loadError) {
    return (
      <div className="space-y-7">
        <Link
          href="/dashboard/trains"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my trains
        </Link>
        <section
          role="alert"
          className="rounded-2xl border border-destructive/25 bg-destructive/10 p-5"
        >
          <p className="font-semibold text-destructive">
            Could not load the train
          </p>
          <p className="mt-1 text-sm text-destructive">{loadError}</p>
        </section>
      </div>
    )
  }

  const train = trains.find((item) => item.id === trainId)

  if (!train) notFound()

  let tickets: BookingRecord[] = []
  let ticketsError: string | null = null

  // A train service can have more than one stored record (older seed data uses
  // plain ids such as "train_001"). Bookings point at only one of them, so
  // collect bookings from every record with the same name and number.
  const relatedTrainIds = trains
    .filter(
      (item) =>
        item.id !== trainId &&
        item.number === train.number &&
        item.name === train.name
    )
    .map((item) => item.id)

  const cookie = (await headers()).get("cookie") ?? undefined

  try {
    const responses = await Promise.all(
      [trainId, ...relatedTrainIds].map((id) =>
        listBookingsByTrainId(id, cookie)
      )
    )

    tickets = responses
      .flatMap((response) => response.data)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  } catch (error) {
    ticketsError =
      error instanceof Error ? error.message : "Could not load the tickets."
  }

  const paidTickets = tickets.filter((ticket) => ticket.status === "paid")
  const stats = [
    {
      label: "Bookings",
      value: String(tickets.length),
    },
    {
      label: "Passengers",
      value: String(
        tickets.reduce((total, ticket) => total + ticket.passengers.length, 0)
      ),
    },
    { label: "Paid", value: String(paidTickets.length) },
    {
      label: "Collected",
      value: formatTaka(
        paidTickets.reduce((total, ticket) => total + ticket.totalAmount, 0)
      ),
    },
  ]

  return (
    <div className="space-y-7">
      <Link
        href="/dashboard/trains"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to my trains
      </Link>

      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Operator workspace
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
            {train.name}
          </h1>
          <Badge variant="outline">#{train.number}</Badge>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>{train.origin}</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
          <span>{train.destination}</span>
          <span aria-hidden="true">·</span>
          <span>
            {train.departureTime} – {train.arrivalTime}
          </span>
        </p>
      </header>

      {!ticketsError && (
        <section
          aria-label="Ticket totals"
          className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card px-5 py-4">
              <p className="text-xs font-medium text-muted-foreground">
                {stat.label}
              </p>
              <p className="mt-1 font-heading text-2xl font-semibold text-foreground tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </section>
      )}

      <section
        aria-label="Tickets for this train"
        className="overflow-hidden rounded-2xl border border-border bg-card"
      >
        <div className="flex flex-col gap-1 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
              Tickets
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {ticketsError
                ? "The booking list could not be loaded."
                : tickets.length === 0
                  ? "Every ticket booked for this train appears here."
                  : `${tickets.length} ${
                      tickets.length === 1 ? "booking" : "bookings"
                    }`}
            </p>
          </div>
          <Ticket
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </div>

        {ticketsError ? (
          <div
            role="alert"
            className="flex items-start gap-3 px-5 py-8 text-sm sm:px-6"
          >
            <CircleAlert
              className="mt-0.5 size-4 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-destructive">
                Could not load tickets
              </p>
              <p className="mt-1 text-destructive">{ticketsError}</p>
            </div>
          </div>
        ) : tickets.length === 0 ? (
          <div className="px-6 py-12 text-center sm:py-16">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <Ticket className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
              No tickets yet
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Tickets appear here as soon as a passenger books this train.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[56rem] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-muted/60 text-xs text-muted-foreground">
                  <th scope="col" className="px-5 py-3 font-medium sm:px-6">
                    Reference
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Journey
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Passengers
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Class &amp; seats
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Contact
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Total
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium sm:px-6">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tickets.map((ticket) => {
                  const isSeatLevel = ticket.seatNumbers.length > 0
                  const places = isSeatLevel
                    ? ticket.seatNumbers.join(", ")
                    : String(ticket.quantity)

                  return (
                    <tr key={ticket.reference} className="align-top">
                      <td className="px-5 py-3.5 sm:px-6">
                        <p className="font-mono font-medium whitespace-nowrap text-foreground">
                          {ticket.reference}
                        </p>
                        <p className="mt-0.5 text-xs whitespace-nowrap text-muted-foreground">
                          Booked{" "}
                          {bookedAtFormatter.format(new Date(ticket.createdAt))}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium whitespace-nowrap text-foreground">
                          {formatJourneyDate(ticket.date)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {ticket.from} to {ticket.to}
                        </p>
                      </td>
                      <td className="max-w-48 px-3 py-3.5">
                        <p className="text-foreground">
                          {ticket.passengers
                            .map((passenger) => passenger.name)
                            .join(", ")}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {ticket.passengers.length}{" "}
                          {ticket.passengers.length === 1
                            ? "passenger"
                            : "passengers"}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-foreground">
                          {TRAIN_CLASS_LABELS[ticket.classKey]}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {ticket.coach} · {places}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="text-foreground">
                          {ticket.contact.email}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {ticket.contact.phone}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 text-right font-semibold whitespace-nowrap text-foreground">
                        {formatTaka(ticket.totalAmount)}
                      </td>
                      <td className="px-5 py-3.5 sm:px-6">
                        <Badge
                          variant={
                            ticket.status === "paid" ? "default" : "outline"
                          }
                          className="capitalize"
                        >
                          {ticket.status}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
