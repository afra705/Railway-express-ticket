import Link from "next/link"
import { Ban, CheckCircle2, Ticket, XCircle } from "lucide-react"

import Navbar from "@/app/home/Navbar"

export type PaymentResultStatus = "success" | "failure" | "cancel"

type PaymentResultProps = {
  status: PaymentResultStatus
}

export function PaymentResult({ status }: PaymentResultProps) {
  const isSuccess = status === "success"
  const isCancel = status === "cancel"

  const Icon = isSuccess ? CheckCircle2 : isCancel ? Ban : XCircle
  const title = isSuccess
    ? "Payment successful"
    : isCancel
      ? "Payment cancelled"
      : "Payment failed"
  const message = isSuccess
    ? "Your payment was completed successfully. Thank you for travelling with Railway Express."
    : isCancel
      ? "The payment was cancelled. You can return to search and try again."
      : "The payment was not completed. You can return to search and try again."

  return (
    <div className="min-h-dvh bg-background">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-card px-6 py-10 text-center">
          <Icon
            className={
              isSuccess
                ? "mx-auto size-12 text-emerald-600"
                : "mx-auto size-12 text-destructive"
            }
            aria-hidden="true"
          />

          <h1 className="mt-4 font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground">
            {title}
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            {message}
          </p>

          {isSuccess ? (
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/dashboard/my-bookings"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_14px_30px_-18px_rgba(20,83,45,0.9)] transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
              >
                <Ticket className="size-4" aria-hidden="true" />
                View my bookings
              </Link>
              <Link
                href="/search"
                className="inline-flex h-10 items-center rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                Book another trip
              </Link>
            </div>
          ) : (
            <Link
              href="/search"
              className="mt-6 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Back to search
            </Link>
          )}
        </div>
      </main>
    </div>
  )
}
