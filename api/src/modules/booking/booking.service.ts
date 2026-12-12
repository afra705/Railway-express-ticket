import { randomBytes } from "node:crypto"
import { ObjectId } from "mongodb"

import {
  BOOKING_STATUS,
  getBookingCollection,
  toBookingRecord,
  type BookingContact,
  type BookingDocument,
  type BookingPassenger,
  type BookingRecord,
  type BookingStatus,
} from "./booking.model.ts"
import type { TrainClassKey } from "../train/train.model.ts"

export interface CreateBookingInput {
  trainId: string
  trainName: string
  trainNumber: string
  from: string
  to: string
  date: string
  departureTime: string
  arrivalTime: string
  classKey: TrainClassKey
  coach: string
  seatNumbers: number[]
  quantity: number
  farePerPassenger: number
  passengers: BookingPassenger[]
  contact: BookingContact
  /** Signed-in account that created the booking. */
  ownerEmail: string
}

/** Human-readable, hard-to-guess reference such as RET-9F3A1C2B4D5E. */
const generateReference = () =>
  `RET-${randomBytes(6).toString("hex").toUpperCase()}`

let indexesReady: Promise<unknown> | undefined

/**
 * One booking reference must identify exactly one booking (FR-BOOK-1), so the
 * collection gets a unique index the first time a booking is saved.
 */
function ensureBookingIndexes() {
  indexesReady ??= getBookingCollection().createIndex(
    { reference: 1 },
    { unique: true }
  )

  return indexesReady
}

const createBooking = async (
  input: CreateBookingInput
): Promise<BookingRecord> => {
  await ensureBookingIndexes()

  const now = new Date()

  const booking: BookingDocument = {
    _id: new ObjectId(),
    reference: generateReference(),
    status: BOOKING_STATUS,
    trainId: input.trainId,
    trainName: input.trainName,
    trainNumber: input.trainNumber,
    from: input.from,
    to: input.to,
    date: input.date,
    departureTime: input.departureTime,
    arrivalTime: input.arrivalTime,
    classKey: input.classKey,
    coach: input.coach,
    seatNumbers: input.seatNumbers,
    quantity: input.quantity,
    farePerPassenger: input.farePerPassenger,
    // Never trust a client-supplied total: one place per passenger.
    totalAmount: input.farePerPassenger * input.passengers.length,
    passengers: input.passengers,
    contact: input.contact,
    ownerEmail: input.ownerEmail,
    createdAt: now,
    updatedAt: now,
  }

  await getBookingCollection().insertOne(booking)

  return toBookingRecord(booking)
}

/** Loads every booking for one train, newest first. */
const loadBookingsByTrainId = async (
  trainId: string
): Promise<BookingRecord[]> => {
  const bookings = await getBookingCollection()
    .find({ trainId })
    .sort({ createdAt: -1 })
    .toArray()

  return bookings.map(toBookingRecord)
}

const getBookingById = async (
  bookingId: string
): Promise<BookingRecord | null> => {
  if (!ObjectId.isValid(bookingId)) return null

  const booking = await getBookingCollection().findOne({
    _id: new ObjectId(bookingId),
  })

  return booking ? toBookingRecord(booking) : null
}

/** Returns false when the booking does not exist, so callers can fail safely. */
const updateBookingStatus = async (
  bookingId: string,
  status: BookingStatus
): Promise<boolean> => {
  if (!ObjectId.isValid(bookingId)) return false

  const result = await getBookingCollection().updateOne(
    { _id: new ObjectId(bookingId) },
    { $set: { status, updatedAt: new Date() } }
  )

  return result.matchedCount > 0
}

export default {
  createBooking,
  loadBookingsByTrainId,
  getBookingById,
  updateBookingStatus,
}
