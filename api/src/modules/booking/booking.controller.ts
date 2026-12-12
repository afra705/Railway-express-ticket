import type { Request, Response } from "express"

import bookingService, {
  type CreateBookingInput,
} from "./booking.service.ts"
import type { SessionUser } from "../../middleware/session.ts"
import {
  PASSENGER_GENDERS,
  type BookingContact,
  type BookingPassenger,
  type PassengerGender,
} from "./booking.model.ts"
import {
  TRAIN_CLASS_KEYS,
  type TrainClassKey,
} from "../train/train.model.ts"

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type BookingDraftInput = Omit<CreateBookingInput, "ownerEmail">

type ValidationResult =
  | { ok: true; value: BookingDraftInput }
  | { ok: false; errors: Record<string, string> }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function isTrainClassKey(value: string): value is TrainClassKey {
  return (TRAIN_CLASS_KEYS as readonly string[]).includes(value)
}

function isPassengerGender(value: string): value is PassengerGender {
  return (PASSENGER_GENDERS as readonly string[]).includes(value)
}

/** Checks YYYY-MM-DD and rejects dates such as 2026-02-31. */
function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false

  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

/** Accepts the number from JSON and the numeric string the form currently uses. */
function readWholeNumber(value: unknown): number {
  if (typeof value === "number") return value

  if (typeof value === "string" && value.trim() !== "") {
    return Number(value)
  }

  return Number.NaN
}

/**
 * Validates the booking body and builds the value the service stores. The UI
 * is not connected yet, so this contract mirrors the booking draft fields.
 */
function parseCreateBookingInput(body: unknown): ValidationResult {
  if (!isRecord(body)) {
    return {
      ok: false,
      errors: { form: "Send the booking details as a JSON object." },
    }
  }

  const errors: Record<string, string> = {}

  const trainId = readString(body.trainId)
  const trainName = readString(body.trainName)
  const trainNumber = readString(body.trainNumber)
  const from = readString(body.from)
  const to = readString(body.to)
  const date = readString(body.date)
  const departureTime = readString(body.departureTime)
  const arrivalTime = readString(body.arrivalTime)
  const coach = readString(body.coach)

  if (!trainId) errors.trainId = "Train id is missing."
  if (!trainName) errors.trainName = "Train name is missing."
  if (!trainNumber) errors.trainNumber = "Train number is missing."
  if (!from) errors.from = "Origin station is missing."
  if (!to) errors.to = "Destination station is missing."

  if (from && to && from.toLowerCase() === to.toLowerCase()) {
    errors.to = "Destination must be different from origin."
  }

  if (!isValidDate(date)) {
    errors.date = "Use a valid journey date in YYYY-MM-DD format."
  }

  if (!TIME_PATTERN.test(departureTime)) {
    errors.departureTime = "Use HH:mm, for example 07:30."
  }

  if (!TIME_PATTERN.test(arrivalTime)) {
    errors.arrivalTime = "Use HH:mm, for example 11:45."
  }

  const classKey = readString(body.classKey)

  if (!isTrainClassKey(classKey)) {
    errors.classKey = "Choose a valid travel class."
  }

  if (!coach) errors.coach = "Coach is missing."

  const farePerPassenger = body.farePerPassenger

  if (
    typeof farePerPassenger !== "number" ||
    !Number.isFinite(farePerPassenger) ||
    farePerPassenger < 0
  ) {
    errors.farePerPassenger = "Fare must be a number of 0 or more."
  }

  const seatNumbers: number[] = []
  const rawSeatNumbers = body.seatNumbers

  if (!Array.isArray(rawSeatNumbers)) {
    errors.seatNumbers =
      "Send seatNumbers as an array (empty for capacity-level classes)."
  } else {
    for (const rawSeat of rawSeatNumbers) {
      if (
        typeof rawSeat !== "number" ||
        !Number.isInteger(rawSeat) ||
        rawSeat < 1 ||
        rawSeat > 100
      ) {
        errors.seatNumbers = "Seat numbers must be whole numbers from 1 to 100."
        break
      }

      if (seatNumbers.includes(rawSeat)) {
        errors.seatNumbers = "Each seat can only be selected once."
        break
      }

      seatNumbers.push(rawSeat)
    }

    seatNumbers.sort((a, b) => a - b)
  }

  const quantity = body.quantity

  if (
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 0
  ) {
    errors.quantity = "Quantity must be a whole number of 0 or more."
  }

  if (
    errors.seatNumbers === undefined &&
    errors.quantity === undefined &&
    typeof quantity === "number"
  ) {
    if (seatNumbers.length > 0 && quantity > 0) {
      errors.quantity =
        "A booking uses either seats or a quantity, not both."
    } else if (seatNumbers.length === 0 && quantity === 0) {
      errors.quantity = "Choose at least one seat or one ticket."
    }
  }

  const passengers: BookingPassenger[] = []
  const rawPassengers = body.passengers

  if (!Array.isArray(rawPassengers) || rawPassengers.length === 0) {
    errors.passengers = "Add at least one passenger."
  } else {
    rawPassengers.forEach((rawPassenger, index) => {
      if (!isRecord(rawPassenger)) {
        errors[`passengers.${index}`] = "Send this passenger as a JSON object."
        return
      }

      const name = readString(rawPassenger.name)
      const gender = readString(rawPassenger.gender)
      const age = readWholeNumber(rawPassenger.age)

      if (!name) {
        errors[`passengers.${index}.name`] = "Enter the passenger name."
      }

      if (!Number.isInteger(age) || age < 1 || age > 120) {
        errors[`passengers.${index}.age`] =
          "Age must be a whole number from 1 to 120."
      }

      if (!isPassengerGender(gender)) {
        errors[`passengers.${index}.gender`] = "Choose a valid gender."
      }

      if (
        name &&
        Number.isInteger(age) &&
        age >= 1 &&
        age <= 120 &&
        isPassengerGender(gender)
      ) {
        passengers.push({ name, age, gender })
      }
    })
  }

  const passengerCount =
    seatNumbers.length > 0 ? seatNumbers.length : quantity

  if (
    passengers.length > 0 &&
    typeof passengerCount === "number" &&
    passengerCount > 0 &&
    passengers.length !== passengerCount
  ) {
    errors.passengers =
      "Passenger details must match the number of seats or tickets."
  }

  const contact: BookingContact = { phone: "", email: "" }
  const rawContact = body.contact

  if (!isRecord(rawContact)) {
    errors.contact = "Send contact phone and email."
  } else {
    contact.phone = readString(rawContact.phone)
    contact.email = readString(rawContact.email)

    if (!contact.phone) {
      errors["contact.phone"] = "Enter a contact phone number."
    }

    if (!EMAIL_PATTERN.test(contact.email)) {
      errors["contact.email"] = "Enter a valid contact email address."
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    value: {
      trainId,
      trainName,
      trainNumber,
      from,
      to,
      date,
      departureTime,
      arrivalTime,
      classKey: classKey as TrainClassKey,
      coach,
      seatNumbers,
      quantity: typeof quantity === "number" ? quantity : 0,
      farePerPassenger:
        typeof farePerPassenger === "number" ? farePerPassenger : 0,
      passengers,
      contact,
    },
  }
}

const createBooking = async (req: Request, res: Response) => {
  const result = parseCreateBookingInput(req.body)

  if (!result.ok) {
    res.status(400).json({
      message: "Check the booking details and try again.",
      errors: result.errors,
    })
    return
  }

  try {
    const user = res.locals.sessionUser as SessionUser
    const booking = await bookingService.createBooking({
      ...result.value,
      ownerEmail: user.email,
    })

    res.status(201).json({
      message: "Booking saved as unpaid.",
      bookingId: booking.id,
      data: booking,
    })
  } catch (error) {
    console.error("Could not save booking:", error)
    res
      .status(500)
      .json({ message: "Could not save the booking. Please try again." })
  }
}

const getBookingsByTrainId = async (req: Request, res: Response) => {
  const rawTrainId = req.params.trainId
  const trainId = Array.isArray(rawTrainId) ? (rawTrainId[0] ?? "") : rawTrainId

  if (!trainId) {
    res.status(400).json({ message: "Train id is required." })
    return
  }

  try {
    const bookings = await bookingService.loadBookingsByTrainId(trainId)
    res.json({ data: bookings })
  } catch (error) {
    console.error("Could not load bookings for train:", error)
    res.status(500).json({
      message: "Could not load bookings for this train. Please try again.",
    })
  }
}

const getBookingById = async (req: Request, res: Response) => {
  const rawBookingId = req.params.bookingId
  const bookingId = Array.isArray(rawBookingId)
    ? (rawBookingId[0] ?? "")
    : rawBookingId

  try {
    const booking = await bookingService.getBookingById(bookingId)

    if (!booking) {
      res.status(404).json({ message: "Booking not found." })
      return
    }

    // Passengers may only open their own booking; staff look up any booking
    // (FR-OPR-3, FR-TKT-2).
    const user = res.locals.sessionUser as SessionUser
    const isStaff = user.role === "admin" || user.role === "operator"
    const ownsBooking =
      booking.ownerEmail.trim().toLowerCase() ===
      user.email.trim().toLowerCase()

    if (!isStaff && !ownsBooking) {
      res.status(403).json({ message: "This booking is not available." })
      return
    }

    res.json({ data: booking })
  } catch (error) {
    console.error("Could not load booking:", error)
    res
      .status(500)
      .json({ message: "Could not load the booking. Please try again." })
  }
}

export default {
  createBooking,
  getBookingsByTrainId,
  getBookingById,
}
