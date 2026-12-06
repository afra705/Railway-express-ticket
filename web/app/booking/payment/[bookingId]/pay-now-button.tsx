"use client"

import { useRef, useState } from "react"

import { initPayment, PaymentApiError } from "@/app/all-api/payment"
import { Button } from "@/components/ui/button"
import { formatTaka } from "@/lib/train-fare"

type PaymentState =
  | { status: "idle" }
  | { status: "starting" }
  | { status: "error"; message: string }

export function PayNowButton({
  bookingId,
  reference,
  amount,
}: {
  bookingId: string
  reference: string
  amount: number
}) {
  const [state, setState] = useState<PaymentState>({ status: "idle" })
  const starting = useRef(false)

  async function startPayment() {
    if (starting.current) return

    starting.current = true
    setState({ status: "starting" })

    try {
      const url = await initPayment({ bookingId, reference })
      window.location.assign(url)
    } catch (error) {
      starting.current = false

      setState({
        status: "error",
        message:
          error instanceof PaymentApiError
            ? error.message
            : "Could not start payment. Please try again.",
      })
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        type="button"
        size="lg"
        onClick={startPayment}
        disabled={state.status === "starting"}
      >
        {state.status === "starting"
          ? "Starting payment..."
          : `Pay now ${formatTaka(amount)}`}
      </Button>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
        >
          {state.message}
        </p>
      )}
    </div>
  )
}
