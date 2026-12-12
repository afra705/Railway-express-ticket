import type { Metadata } from "next"
import type { ObjectId } from "mongodb"
import { Ticket } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { db } from "@/lib/mongodb"
import { ADMIN_ROLE } from "@/lib/roles"
import { formatTaka } from "@/lib/train-fare"

export const metadata: Metadata = {
  title: "Bookings | Railway Express",
  description: "Every booking on the platform. Admin only.",
}

type BookingRow = {
  _id: ObjectId
  reference: string
  status: string
  trainName: string
  trainNumber: string
  from: string
  to: string
  date: string
  departureTime: string
  arrivalTime: string
  seatNumbers?: number[]
  quantity?: number
  totalAmount: number
  ownerEmail?: string
  contact?: { email?: string }
}

export default async function AdminBookingsPage() {
  await requireDashboardRole(ADMIN_ROLE)

  let bookings: BookingRow[] = []
  let loadError: string | null = null

  try {
    bookings = await db
      .collection<BookingRow>("bookings")
      .find()
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray()
  } catch (error) {
    console.error("Could not load bookings:", error)
    loadError = "Could not load bookings. Check the database connection."
  }

  const paidCount = bookings.filter((booking) => booking.status === "paid").length
  const unpaidCount = bookings.length - paidCount

  return (
    <div className="space-y-7">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Admin only
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
          Bookings
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Every booking on the platform, including references, journeys and the
          account that created it (FR-ADM-2).
        </p>
      </header>

      <section
        aria-label="Booking totals"
        className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-border bg-border"
      >
        {[
          { label: "All bookings", value: bookings.length },
          { label: "Paid", value: paidCount },
          { label: "Unpaid", value: unpaidCount },
        ].map((stat) => (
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

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
            All bookings
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Showing the latest {bookings.length}{" "}
            {bookings.length === 1 ? "booking" : "bookings"}.
          </p>
        </div>

        {loadError ? (
          <div
            role="alert"
            className="m-5 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {loadError}
          </div>
        ) : bookings.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <Ticket className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
              No bookings yet
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Bookings appear here as soon as passengers save them.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[54rem] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-muted/60 text-xs text-muted-foreground">
                  <th scope="col" className="px-5 py-3 font-medium">
                    Reference
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Passenger
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Journey
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Date
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => {
                  const places =
                    booking.seatNumbers && booking.seatNumbers.length > 0
                      ? booking.seatNumbers.length
                      : (booking.quantity ?? 0)

                  return (
                    <tr key={String(booking._id)} className="align-middle">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-medium text-foreground">
                            {booking.reference}
                          </span>
                          {booking.reference.startsWith("FAKE-") && (
                            <Badge variant="outline" className="text-[10px]">
                              Fake
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="max-w-[14rem] truncate text-muted-foreground">
                          {booking.ownerEmail ??
                            booking.contact?.email ??
                            "Unknown account"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {places} {places === 1 ? "passenger" : "passengers"}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium text-foreground">
                          {booking.from} to {booking.to}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {booking.trainName} · #{booking.trainNumber}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap text-muted-foreground">
                        <p>{booking.date}</p>
                        <p className="mt-0.5 text-xs">
                          {booking.departureTime} – {booking.arrivalTime}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge
                          variant={
                            booking.status === "paid" ? "default" : "outline"
                          }
                          className="capitalize"
                        >
                          {booking.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-foreground whitespace-nowrap">
                        {formatTaka(booking.totalAmount)}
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
