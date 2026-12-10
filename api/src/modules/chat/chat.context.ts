import { ObjectId } from "mongodb"

import { getDB } from "../../config/db.ts"
import type { BookingDocument } from "../booking/booking.model.ts"

type ChatViewer = {
  email: string
  role: string
}

const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
]

/**
 * Reads the better-auth session token from the request cookie and resolves the
 * user from the shared database. The session token is an unguessable random
 * value, so looking it up by token is equivalent to verifying the session.
 */
async function getViewer(cookieHeader?: string): Promise<ChatViewer | null> {
  if (!cookieHeader) return null

  const token = readSessionToken(cookieHeader)
  if (!token) return null

  const db = getDB()

  const session = await db.collection("sessions").findOne({
    token,
    expiresAt: { $gt: new Date() },
  })
  if (!session?.userId) return null

  const userId = session.userId
  if (!ObjectId.isValid(userId)) return null

  const user = await db.collection("users").findOne({
    _id: new ObjectId(String(userId)),
  })
  if (!user) return null

  return {
    email: String(user.email ?? ""),
    role: String(user.role ?? "passenger"),
  }
}

function readSessionToken(cookieHeader: string) {
  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=")
    if (index === -1) continue

    const name = part.slice(0, index).trim()
    if (!SESSION_COOKIE_NAMES.includes(name)) continue

    const value = decodeURIComponent(part.slice(index + 1).trim())
    return value.split(".")[0] || null
  }

  return null
}

/** Money is stored in minor units (paisa), so BDT 450.00 is 45000. */
function formatAmount(value: unknown) {
  const minor = Number(value)
  return (Number.isFinite(minor) ? minor / 100 : 0).toFixed(2)
}

/** Booking reference and payment id for the passenger's newest booking. */
async function loadPassengerContext(email: string) {
  const db = getDB()

  const booking = await db
    .collection<BookingDocument>("bookings")
    .find({ "contact.email": email })
    .sort({ createdAt: -1 })
    .limit(1)
    .next()

  if (!booking) return "This account has no bookings yet."

  // Payments may store bookingId as an ObjectId or a string; accept both.
  const payment = await db.collection("payments").findOne(
    { bookingId: { $in: [booking._id, String(booking._id)] } },
    { sort: { receivedAt: -1 } }
  )

  const lines = [
    "Latest booking for this account:",
    `- Reference: ${booking.reference}`,
    `- Journey: ${booking.from} to ${booking.to} on ${booking.date} (${booking.departureTime}-${booking.arrivalTime})`,
    `- Status: ${booking.status}`,
    `- Passengers: ${booking.passengers.length}`,
    `- Total: BDT ${booking.totalAmount}`,
  ]

  if (payment?.providerTransactionId) {
    lines.push(`- Payment transaction id: ${payment.providerTransactionId}`)
  }

  return lines.join("\n")
}

/** Most recent payment transaction across the platform, for staff only. */
async function loadStaffContext() {
  const db = getDB()

  const payment = await db
    .collection("payments")
    .find({})
    .sort({ receivedAt: -1, createdAt: -1 })
    .limit(1)
    .next()

  if (!payment) return "No payments have been recorded yet."

  const lines = [
    "Latest payment in the system:",
    `- Transaction id: ${payment.providerTransactionId}`,
    `- Amount: BDT ${formatAmount(payment.amount?.amountMinor)}`,
    "- This is a staff view covering all passengers.",
  ]

  if (payment.receivedAt instanceof Date) {
    lines.push(`- Received: ${payment.receivedAt.toISOString()}`)
  }

  const bookingId = payment.bookingId
  if (ObjectId.isValid(bookingId)) {
    const booking = await db
      .collection<BookingDocument>("bookings")
      .findOne({ _id: new ObjectId(String(bookingId)) })

    if (booking) lines.push(`- Booking reference: ${booking.reference}`)
  }

  return lines.join("\n")
}

/** Builds the private account block for a resolved viewer. */
export async function loadAccountContext(viewer: ChatViewer) {
  if (viewer.role === "admin" || viewer.role === "operator") {
    return loadStaffContext()
  }

  return loadPassengerContext(viewer.email)
}

/**
 * Builds the private account block for the signed-in user. Returns null when
 * there is no session, so the assistant still answers FAQ questions without
 * account data.
 */
export async function loadChatContext(cookieHeader?: string) {
  const viewer = await getViewer(cookieHeader)
  if (!viewer) return null

  return loadAccountContext(viewer)
}
