import type { TrainClassKey, TrainClassRecord } from "@/app/all-api/train"

/** The approved MVP classes, in display order (Q-01). */
export const TRAIN_CLASS_ORDER: TrainClassKey[] = [
  "economy",
  "standard",
  "premium",
]

export const TRAIN_CLASS_LABELS: Record<TrainClassKey, string> = {
  economy: "Economy",
  standard: "Standard",
  premium: "Premium",
}

export const TRAIN_CLASS_DESCRIPTIONS: Record<TrainClassKey, string> = {
  economy: "Ticket count, no seat number",
  standard: "Choose your own seat",
  premium: "Choose your own seat",
}

export function isTrainClassKey(value: string): value is TrainClassKey {
  return TRAIN_CLASS_ORDER.includes(value as TrainClassKey)
}

/**
 * Fare = class base fare + per-km rate × distance (FR-FAR-2).
 * Rounded to the nearest taka (Q-19 default).
 */
export function calculateFare(
  trainClass: TrainClassRecord,
  distanceKm: number | null
) {
  const distance = distanceKm ?? 0
  return Math.round(trainClass.baseFare + trainClass.perKmRate * distance)
}

/** 12690 -> "৳12,690". */
export function formatTaka(amount: number) {
  return `৳${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)}`
}
