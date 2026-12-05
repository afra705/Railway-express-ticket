import type { Metadata } from "next"

import { PaymentResult } from "../payment-result"

export const metadata: Metadata = {
  title: "Payment successful | Railway Express",
  description: "Your payment was completed successfully.",
}

export default function PaymentSuccessPage() {
  return <PaymentResult status="success" />
}
