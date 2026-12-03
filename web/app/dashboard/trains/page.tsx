import type { Metadata } from "next"

import { listTrains, type TrainRecord } from "@/app/all-api/train"
import { TrainForm } from "@/app/dashboard/trains/train-form"

export const metadata: Metadata = {
  title: "My trains | Railway Express",
  description: "Add a train, its route, and the fare and seat count per class.",
}

export default async function TrainsPage() {
  let initialTrains: TrainRecord[] = []
  let initialError: string | null = null

  try {
    const response = await listTrains()
    initialTrains = response.data
  } catch (error) {
    initialError =
      error instanceof Error ? error.message : "Could not load saved trains."
  }

  return (
    <TrainForm initialTrains={initialTrains} initialError={initialError} />
  )
}
