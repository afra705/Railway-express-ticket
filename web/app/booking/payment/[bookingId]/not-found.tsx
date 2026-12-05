import Link from "next/link"

import Navbar from "@/app/home/Navbar"

export default function PaymentNotFound() {
  return (
    <div className="min-h-dvh bg-background">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            Booking not found
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            This booking ID does not match a saved booking. Go back to review
            and save the booking again.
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
