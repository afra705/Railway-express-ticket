import type { ObjectId } from "mongodb"
import { getDB } from "../../config/db.ts"
import type { TrainClassKey } from "../train/train.model.ts"

/**
 * A booking is saved before payment as "unpaid" and becomes "paid" once its
 * payment is validated.
 */
export const BOOKING_STATUS = "unpaid" as const
export const BOOKING_STATUS_PAID = "paid" as const

export type BookingStatus =
  | typeof BOOKING_STATUS
  | typeof BOOKING_STATUS_PAID

export const PASSENGER_GENDERS = ["male", "female", "other"] as const

export type PassengerGender = (typeof PASSENGER_GENDERS)[number]

export interface BookingPassenger {
  name: string
  age: number
  gender: PassengerGender
}

export interface BookingContact {
  phone: string
  email: string
}

/** Shape stored in the "bookings" MongoDB collection. */
export interface BookingDocument {
  _id: ObjectId
  reference: string
  status: BookingStatus
  trainId: string
  trainName: string
  trainNumber: string
  from: string
  to: string
  /** Journey date as YYYY-MM-DD, in Asia/Dhaka. */
  date: string
  departureTime: string
  arrivalTime: string
  classKey: TrainClassKey
  coach: string
  /** Seats for seat-level classes; empty for capacity-level classes. */
  seatNumbers: number[]
  /** Ticket count for capacity-level classes; 0 for seat-level classes. */
  quantity: number
  farePerPassenger: number
  totalAmount: number
  passengers: BookingPassenger[]
  contact: BookingContact
  /** Account that created the booking; absent on bookings saved before this field. */
  ownerEmail?: string
  createdAt: Date
  updatedAt: Date
}

/** Shape returned to the browser (dates and ids are plain strings). */
export interface BookingRecord {
  id: string
  reference: string
  status: BookingStatus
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
  totalAmount: number
  passengers: BookingPassenger[]
  contact: BookingContact
  /** Account that created the booking; falls back to the contact email. */
  ownerEmail: string
  createdAt: string
  updatedAt: string
}

export const getBookingCollection = () =>
  getDB().collection<BookingDocument>("bookings")

export const toBookingRecord = (booking: BookingDocument): BookingRecord => ({
  id: String(booking._id),
  reference: booking.reference,
  status: booking.status,
  trainId: booking.trainId,
  trainName: booking.trainName,
  trainNumber: booking.trainNumber,
  from: booking.from,
  to: booking.to,
  date: booking.date,
  departureTime: booking.departureTime,
  arrivalTime: booking.arrivalTime,
  classKey: booking.classKey,
  coach: booking.coach,
  seatNumbers: booking.seatNumbers,
  quantity: booking.quantity,
  farePerPassenger: booking.farePerPassenger,
  totalAmount: booking.totalAmount,
  passengers: booking.passengers,
  contact: booking.contact,
  ownerEmail: booking.ownerEmail ?? booking.contact.email,
  createdAt: booking.createdAt.toISOString(),
  updatedAt: booking.updatedAt.toISOString(),
})
