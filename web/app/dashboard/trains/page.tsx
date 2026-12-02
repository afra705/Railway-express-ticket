import type { Metadata } from "next"

import { TrainForm } from "@/app/dashboard/trains/train-form"

export const metadata: Metadata = {
  title: "My trains | Railway Express",
  description: "Add a train, its route, and the fare and seat count per class.",
}

export default function TrainsPage() {
  return <TrainForm />
}
