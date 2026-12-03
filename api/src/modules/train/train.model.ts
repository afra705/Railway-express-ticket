import type { ObjectId } from "mongodb"
import { getDB } from "../../config/db.ts"

/**
 * The approved MVP class list (FR-INV-1). Economy counts tickets, while
 * Standard and Premium assign individual seats.
 */
export const TRAIN_CLASS_KEYS = ["economy", "standard", "premium"] as const

export type TrainClassKey = (typeof TRAIN_CLASS_KEYS)[number]

export type InventoryStrategy = "capacity-level" | "seat-level"

export const INVENTORY_STRATEGY: Record<TrainClassKey, InventoryStrategy> = {
  economy: "capacity-level",
  standard: "seat-level",
  premium: "seat-level",
}

export interface TrainClassRecord {
  class: TrainClassKey
  inventoryStrategy: InventoryStrategy
  seatCount: number
  baseFare: number
  perKmRate: number
}

/** Shape stored in the "trains" MongoDB collection. */
export interface TrainDocument {
  _id: ObjectId
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  timezone: "Asia/Dhaka"
  classes: TrainClassRecord[]
  createdAt: Date
  updatedAt: Date
}

/** Shape returned to the browser (dates and ids are plain strings). */
export interface TrainRecord {
  id: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  timezone: "Asia/Dhaka"
  classes: TrainClassRecord[]
  createdAt: string
  updatedAt: string
}

export const getTrainCollection = () =>
  getDB().collection<TrainDocument>("trains")

const TIME_ONLY_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const ISO_TIME_PATTERN = /T(\d{2}:\d{2})/

function toIsoString(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value)

  // Very old seed records may not have a valid date. Fall back to the epoch
  // so one odd document can never break the whole list.
  return Number.isNaN(date.getTime())
    ? new Date(0).toISOString()
    : date.toISOString()
}

/**
 * New trains store "HH:mm". A few old seed records stored a full ISO
 * timestamp, so keep only its time part for display.
 */
function toTimeString(value: string): string {
  if (TIME_ONLY_PATTERN.test(value)) return value

  return value.match(ISO_TIME_PATTERN)?.[1] ?? value
}

export const toTrainRecord = (train: TrainDocument): TrainRecord => ({
  // Older seed documents use a plain string id, while new trains use ObjectId.
  id: String(train._id),
  name: train.name,
  number: train.number,
  origin: train.origin,
  destination: train.destination,
  departureTime: toTimeString(train.departureTime),
  arrivalTime: toTimeString(train.arrivalTime),
  timezone: train.timezone,
  classes: Array.isArray(train.classes) ? train.classes : [],
  createdAt: toIsoString(train.createdAt),
  updatedAt: toIsoString(train.updatedAt),
})
