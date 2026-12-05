import type { Metadata } from "next"

import { PaymentResult } from "../payment-result"

export const metadata: Metadata = {
  title: "Payment failed | Railway Express",
  description: "The payment was not completed.",
}

export default function PaymentFailurePage() {
  return <PaymentResult status="failure" />
}
