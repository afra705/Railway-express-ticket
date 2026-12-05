import type { Metadata } from "next"

import Navbar from "@/app/home/Navbar"

import { ReviewPayment } from "./review-payment"

export const metadata: Metadata = {
  title: "Review and pay | Railway Express",
  description: "Review your trip and choose a payment method.",
}

export default function ReviewPage() {
  return (
    <div className="min-h-dvh bg-background">
      <Navbar />
      <ReviewPayment />
    </div>
  )
}
