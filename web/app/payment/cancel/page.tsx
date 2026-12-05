import type { Metadata } from "next"

import { PaymentResult } from "../payment-result"

export const metadata: Metadata = {
  title: "Payment cancelled | Railway Express",
  description: "The payment was cancelled.",
}

export default function PaymentCancelPage() {
  return <PaymentResult status="cancel" />
}
