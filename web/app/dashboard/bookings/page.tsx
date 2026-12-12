
import type { Metadata } from "next"
import type { ObjectId } from "mongodb"
import Link from "next/link"
import { Ticket, ChevronLeft, ChevronRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { db } from "@/lib/mongodb"
import { ADMIN_ROLE } from "@/lib/roles"
import { formatTaka } from "@/lib/train-fare"

export const metadata: Metadata = {
  title: "Bookings | Railway Express",
  description: "Every booking on the platform. Admin only.",
}

const ITEMS_PER_PAGE = 10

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

type Props = {
  searchParams: Promise<{ page?: string }>
}

export default async function AdminBookingsPage({ searchParams }: Props) {
  await requireDashboardRole(ADMIN_ROLE)

  // Pagination parameters
  const params = await searchParams
  const requestedPage = Number(params.page)

  const page =
    Number.isInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1

  // Data states
  let bookings: BookingRow[] = []
  let totalCount = 0
  let paidCount = 0
  let totalPages = 0
  let currentPage = page
  let loadError: string | null = null

  // Database queries
  try {
    const collection = db.collection<BookingRow>("bookings")

    // Count all bookings
    totalCount = await collection.countDocuments()

    // Count paid bookings
    paidCount = await collection.countDocuments({
      status: "paid",
    })

    // Calculate pagination
    totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)

    currentPage = Math.min(page, Math.max(totalPages, 1))

    const skip = (currentPage - 1) * ITEMS_PER_PAGE

    // Fetch paginated bookings
    bookings = await collection
      .find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(ITEMS_PER_PAGE)
      .toArray()
  } catch (error) {
    console.error("Could not load bookings:", error)
    loadError = "Could not load bookings. Check the database connection."
  }

  const unpaidCount = totalCount - paidCount

  return (
    <div className="space-y-7">
      {/* Header */}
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

      {/* Booking Statistics */}
      <section
        aria-label="Booking totals"
        className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-border bg-border"
      >
        {[
          { label: "All bookings", value: totalCount },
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

      {/* Bookings Table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
            All bookings
          </h2>

          <p className="mt-0.5 text-sm text-muted-foreground">
            Showing{" "}
            {bookings.length > 0
              ? (currentPage - 1) * ITEMS_PER_PAGE + 1
              : 0}
            {" - "}
            {(currentPage - 1) * ITEMS_PER_PAGE + bookings.length}
            {" of "}
            {totalCount} bookings.
          </p>
        </div>

        {/* Error State */}
        {loadError ? (
          <div
            role="alert"
            className="m-5 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {loadError}
          </div>
        ) : bookings.length === 0 ? (
          /* Empty State */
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
          <>
            {/* Table */}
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

                    <th
                      scope="col"
                      className="px-5 py-3 text-right font-medium"
                    >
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
                      <tr
                        key={String(booking._id)}
                        className="align-middle"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-medium text-foreground">
                              {booking.reference}
                            </span>

                            {booking.reference.startsWith("FAKE-") && (
                              <Badge
                                variant="outline"
                                className="text-[10px]"
                              >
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
                            {places}{" "}
                            {places === 1 ? "passenger" : "passengers"}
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
                              booking.status === "paid"
                                ? "default"
                                : "outline"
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-4">
                <p className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </p>

                <div className="flex items-center gap-1">
                  {/* Previous Button */}
                  <Link
                    href={`?page=${currentPage - 1}`}
                    aria-label="Previous page"
                    aria-disabled={currentPage === 1}
                    tabIndex={currentPage === 1 ? -1 : undefined}
                    className={`grid size-9 place-items-center rounded-lg border border-border transition-colors ${
                      currentPage === 1
                        ? "pointer-events-none opacity-40"
                        : "hover:bg-muted"
                    }`}
                  >
                    <ChevronLeft className="size-4" />
                  </Link>

                  {/* Page Numbers */}
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  )
                    .filter(
                      (number) =>
                        number === 1 ||
                        number === totalPages ||
                        Math.abs(number - currentPage) <= 1
                    )
                    .map((number, index, pages) => (
                      <span
                        key={number}
                        className="flex items-center gap-1"
                      >
                        {index > 0 &&
                          pages[index - 1] !== number - 1 && (
                            <span className="px-1 text-muted-foreground">
                              ...
                            </span>
                          )}

                        <Link
                          href={`?page=${number}`}
                          aria-label={`Page ${number}`}
                          aria-current={
                            currentPage === number ? "page" : undefined
                          }
                          className={`grid size-9 place-items-center rounded-lg text-sm font-medium transition-colors ${
                            currentPage === number
                              ? "bg-primary text-primary-foreground"
                              : "border border-border hover:bg-muted"
                          }`}
                        >
                          {number}
                        </Link>
                      </span>
                    ))}

                  {/* Next Button */}
                  <Link
                    href={`?page=${currentPage + 1}`}
                    aria-label="Next page"
                    aria-disabled={currentPage === totalPages}
                    tabIndex={
                      currentPage === totalPages ? -1 : undefined
                    }
                    className={`grid size-9 place-items-center rounded-lg border border-border transition-colors ${
                      currentPage === totalPages
                        ? "pointer-events-none opacity-40"
                        : "hover:bg-muted"
                    }`}
                  >
                    <ChevronRight className="size-4" />
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
