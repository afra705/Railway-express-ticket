/**
 * Browser-side API helpers for bookings.
 * All network calls to the Express backend live in this folder.
 */

import type { TrainClassKey } from "./train"

export type PassengerGender = "male" | "female" | "other"

export interface BookingPassengerInput {
  name: string
  age: number
  gender: PassengerGender
}

export interface BookingContactInput {
  phone: string
  email: string
}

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
  passengers: BookingPassengerInput[]
  contact: BookingContactInput
}

export interface BookingRecord {
  id: string
  reference: string
  status: "unpaid" | "paid"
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
  passengers: BookingPassengerInput[]
  contact: BookingContactInput
  /** Account that created the booking. */
  ownerEmail: string
  createdAt: string
  updatedAt: string
}

export interface CreateBookingResponse {
  message: string
  bookingId: string
  data: BookingRecord
}

export interface GetBookingResponse {
  data: BookingRecord
}

export interface ListBookingsResponse {
  data: BookingRecord[]
}

/**
 * A network or validation error from the booking API.
 * `errors` maps field names (for example "contact.email") to a message.
 */
export class BookingApiError extends Error {
  errors: Record<string, string>
  status: number

  constructor(
    message: string,
    errors: Record<string, string> = {},
    status = 0
  ) {
    super(message)
    this.name = "BookingApiError"
    this.errors = errors
    this.status = status
  }
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "")

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    isRecord(value) &&
    Object.values(value).every((entry) => typeof entry === "string")
  )
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function getApiError(
  body: unknown,
  fallback: string,
  status: number
): BookingApiError {
  const message =
    isRecord(body) && typeof body.message === "string" ? body.message : fallback

  const errors =
    isRecord(body) && isStringRecord(body.errors) ? body.errors : {}

  return new BookingApiError(message, errors, status)
}

/** POST /bookings - saves the booking as unpaid and returns its id. */
export async function createBooking(
  input: CreateBookingInput
): Promise<CreateBookingResponse> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    })
  } catch {
    throw new BookingApiError(
      "Could not reach the booking API. Check that the backend is running."
    )
  }

  const body = await readJson(response)

  if (!response.ok) {
    throw getApiError(
      body,
      "The booking could not be saved.",
      response.status
    )
  }

  if (
    !isRecord(body) ||
    typeof body.message !== "string" ||
    typeof body.bookingId !== "string" ||
    !isRecord(body.data)
  ) {
    throw new BookingApiError(
      "The booking API returned an unexpected response.",
      {},
      response.status
    )
  }

  return body as unknown as CreateBookingResponse
}

/** GET /bookings/:bookingId - loads a saved booking for the payment page. */
export async function getBooking(
  bookingId: string,
  cookie?: string
): Promise<GetBookingResponse> {
  let response: Response

  try {
    response = await fetch(
      `${API_BASE_URL}/bookings/${encodeURIComponent(bookingId)}`,
      { cache: "no-store", headers: cookie ? { cookie } : undefined }
    )
  } catch {
    throw new BookingApiError(
      "Could not reach the booking API. Check that the backend is running."
    )
  }

  const body = await readJson(response)

  if (!response.ok) {
    throw getApiError(body, "Could not load the booking.", response.status)
  }

  if (!isRecord(body) || !isRecord(body.data)) {
    throw new BookingApiError(
      "The booking API returned an unexpected response.",
      {},
      response.status
    )
  }

  return body as unknown as GetBookingResponse
}

/** GET /bookings/train/:trainId - every booking for one train, newest first. */
export async function listBookingsByTrainId(
  trainId: string,
  cookie?: string
): Promise<ListBookingsResponse> {
  let response: Response

  try {
    response = await fetch(
      `${API_BASE_URL}/bookings/train/${encodeURIComponent(trainId)}`,
      { cache: "no-store", headers: cookie ? { cookie } : undefined }
    )
  } catch {
    throw new BookingApiError(
      "Could not reach the booking API. Check that the backend is running."
    )
  }

  const body = await readJson(response)

  if (!response.ok) {
    throw getApiError(
      body,
      "Could not load the train's bookings.",
      response.status
    )
  }

  if (!isRecord(body) || !Array.isArray(body.data)) {
    throw new BookingApiError(
      "The booking API returned an unexpected response.",
      {},
      response.status
    )
  }

  return body as unknown as ListBookingsResponse
}
