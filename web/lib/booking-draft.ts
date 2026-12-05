import { useSyncExternalStore } from "react"

import type { TrainClassKey } from "@/app/all-api/train"

/**
 * The booking selection is kept in sessionStorage while the passenger moves
 * through the trip, passenger, and review pages. Payment is not connected yet;
 * the draft is only sent to the server when the booking is saved at review.
 */

export type BookingPassenger = {
  name: string
  age: string
  gender: "" | "male" | "female" | "other"
}

export type BookingContact = {
  phone: string
  email: string
}

export type BookingDraft = {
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
  /** Seat numbers for seat-level classes, empty for capacity-level. */
  seatNumbers: number[]
  /** Ticket count for capacity-level classes, 0 for seat-level. */
  quantity: number
  farePerPassenger: number
  passengers: BookingPassenger[]
  contact: BookingContact
}

const STORAGE_KEY = "railway-express-booking-draft"
const DRAFT_EVENT = "railway-express-booking-draft-change"

/**
 * useSyncExternalStore needs the same object back until the draft really
 * changes, so the parsed draft is cached in memory.
 */
let cachedDraft: BookingDraft | null = null
let hasLoaded = false

export function emptyPassenger(): BookingPassenger {
  return { name: "", age: "", gender: "" }
}

/** How many passengers the draft covers. */
export function getPassengerCount(draft: BookingDraft) {
  return draft.seatNumbers.length > 0
    ? draft.seatNumbers.length
    : draft.quantity
}

function readFromStorage(): BookingDraft | null {
  if (typeof window === "undefined") return null

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    return JSON.parse(raw) as BookingDraft
  } catch {
    return null
  }
}

/** Snapshot used by useSyncExternalStore on the browser. */
export function getBookingDraftSnapshot() {
  if (!hasLoaded) {
    cachedDraft = readFromStorage()
    hasLoaded = true
  }

  return cachedDraft
}

/** The server has no sessionStorage, so it always renders the empty state. */
export function getServerBookingDraftSnapshot(): BookingDraft | null {
  return null
}

export function subscribeToBookingDraft(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {}

  window.addEventListener(DRAFT_EVENT, onStoreChange)

  return () => window.removeEventListener(DRAFT_EVENT, onStoreChange)
}

/**
 * Reads the draft in client components. The server snapshot is null, so the
 * first render matches the server and the browser fills in the saved draft.
 */
export function useBookingDraft() {
  return useSyncExternalStore(
    subscribeToBookingDraft,
    getBookingDraftSnapshot,
    getServerBookingDraftSnapshot
  )
}

export function saveBookingDraft(draft: BookingDraft) {
  cachedDraft = draft
  hasLoaded = true

  if (typeof window === "undefined") return

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
  } catch {
    // Storage can be full or blocked. The in-memory draft still works.
  }

  window.dispatchEvent(new Event(DRAFT_EVENT))
}

export function clearBookingDraft() {
  cachedDraft = null
  hasLoaded = true

  if (typeof window === "undefined") return

  try {
    window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to do if storage is blocked.
  }

  window.dispatchEvent(new Event(DRAFT_EVENT))
}
