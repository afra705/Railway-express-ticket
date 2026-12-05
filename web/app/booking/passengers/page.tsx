import type { Metadata } from "next"

import Navbar from "@/app/home/Navbar"

import { PassengersForm } from "./passengers-form"

export const metadata: Metadata = {
  title: "Passengers | Railway Express",
  description: "Add the passengers travelling on your journey.",
}

export default function PassengersPage() {
  return (
    <div className="min-h-dvh bg-background">
      <Navbar />
      <PassengersForm />
    </div>
  )
}
