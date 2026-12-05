/**
 * Shared train search values and stations.
 * Kept outside "use client" components so server components can read them.
 */

export const SEARCH_STATIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Cox's Bazar",
] as const

export type TrainSearchValues = {
  from: string
  to: string
  date: string
}

export const DEFAULT_TRAIN_SEARCH_VALUES: TrainSearchValues = {
  from: "Dhaka",
  to: "Chattogram",
  date: "",
}
