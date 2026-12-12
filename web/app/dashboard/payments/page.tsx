import type { Metadata } from "next"
import type { ObjectId } from "mongodb"
import { CreditCard, Wallet } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { requireDashboardRole } from "@/lib/dashboard-access"
import { db } from "@/lib/mongodb"
import { ADMIN_ROLE } from "@/lib/roles"
import { formatTaka } from "@/lib/train-fare"

export const metadata: Metadata = {
  title: "Payments | Railway Express",
  description: "Payment records across the platform. Admin only.",
}

type PaymentRow = {
  _id: ObjectId
  bookingId: ObjectId
  provider: string
  providerTransactionId: string
  providerValidationId?: string | null
  status: string
  amount: {
    amountMinor?: unknown
    currency?: string
  }
  receivedAt?: Date
  createdAt?: Date
  updatedAt?: Date
}

type BookingRow = {
  _id: ObjectId
  reference: string
  from: string
  to: string
}

const receivedAtFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Dhaka",
})

/** Stored as minor units (poisha); shown as whole taka like the rest of the UI. */
function toTaka(amountMinor: unknown) {
  if (typeof amountMinor === "number") return amountMinor / 100

  if (
    amountMinor &&
    typeof amountMinor === "object" &&
    "toNumber" in amountMinor &&
    typeof (amountMinor as { toNumber?: unknown }).toNumber === "function"
  ) {
    return (amountMinor as { toNumber: () => number }).toNumber() / 100
  }

  return 0
}

function formatReceivedAt(value: Date | undefined) {
  return value ? receivedAtFormatter.format(value) : "—"
}

export default async function AdminPaymentsPage() {
  await requireDashboardRole(ADMIN_ROLE)

  let payments: PaymentRow[] = []
  let bookingsById = new Map<string, BookingRow>()
  let loadError: string | null = null

  try {
    payments = await db
      .collection<PaymentRow>("payments")
      .find()
      .sort({ receivedAt: -1, createdAt: -1 })
      .limit(200)
      .toArray()

    const bookingIds = payments.map((payment) => payment.bookingId)

    if (bookingIds.length > 0) {
      const bookings = await db
        .collection<BookingRow>("bookings")
        .find({ _id: { $in: bookingIds } })
        .project<BookingRow>({ reference: 1, from: 1, to: 1 })
        .toArray()

      bookingsById = new Map(
        bookings.map((booking) => [String(booking._id), booking])
      )
    }
  } catch (error) {
    console.error("Could not load payment records:", error)
    loadError = "Could not load payment records. Check the database connection."
  }

  const totalCollected = payments.reduce(
    (total, payment) => total + toTaka(payment.amount?.amountMinor),
    0
  )

  return (
    <div className="space-y-7">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Admin only
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
          Payments
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Every validated gateway payment, with its booking reference and
          provider transaction. Passengers never see this screen (FR-PAY-5,
          FR-ADM-3).
        </p>
      </header>

      {loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/25 bg-destructive/10 px-5 py-4 text-sm text-destructive"
        >
          {loadError}
        </div>
      ) : (
        <>
          <section
            aria-label="Payment totals"
            className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2"
          >
            <div className="bg-card px-5 py-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <CreditCard className="size-4" aria-hidden="true" />
                Payments recorded
              </p>
              <p className="mt-1 font-heading text-2xl font-semibold text-foreground tabular-nums">
                {payments.length}
              </p>
            </div>
            <div className="bg-card px-5 py-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Wallet className="size-4" aria-hidden="true" />
                Collected
              </p>
              <p className="mt-1 font-heading text-2xl font-semibold text-foreground tabular-nums">
                {formatTaka(totalCollected)}
              </p>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
                Payment records
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Showing the latest {payments.length}{" "}
                {payments.length === 1 ? "payment" : "payments"}.
              </p>
            </div>

            {payments.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
                  <CreditCard className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
                  No payments yet
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                  A record appears here after a gateway payment is validated and
                  its booking is marked paid.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-muted/60 text-xs text-muted-foreground">
                      <th scope="col" className="px-5 py-3 font-medium">
                        Booking
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Amount
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Provider
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Transaction
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Status
                      </th>
                      <th scope="col" className="px-5 py-3 font-medium">
                        Received
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {payments.map((payment) => {
                      const booking = bookingsById.get(
                        String(payment.bookingId)
                      )

                      return (
                        <tr key={String(payment._id)} className="align-middle">
                          <td className="px-5 py-3.5">
                            <p className="font-mono text-xs font-medium text-foreground">
                              {booking?.reference ?? String(payment.bookingId)}
                            </p>
                            {booking && (
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {booking.from} to {booking.to}
                              </p>
                            )}
                          </td>
                          <td className="px-3 py-3.5 font-semibold text-foreground whitespace-nowrap">
                            {formatTaka(toTaka(payment.amount?.amountMinor))}
                          </td>
                          <td className="px-3 py-3.5 text-muted-foreground">
                            {payment.provider}
                          </td>
                          <td className="px-3 py-3.5">
                            <p className="font-mono text-xs text-muted-foreground">
                              {payment.providerTransactionId}
                            </p>
                            {payment.providerValidationId && (
                              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                                {payment.providerValidationId}
                              </p>
                            )}
                          </td>
                          <td className="px-3 py-3.5">
                            <Badge
                              variant={
                                payment.status === "SUCCEEDED"
                                  ? "default"
                                  : "outline"
                              }
                            >
                              {payment.status.toLowerCase()}
                            </Badge>
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap text-muted-foreground">
                            {formatReceivedAt(
                              payment.receivedAt ?? payment.createdAt
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
