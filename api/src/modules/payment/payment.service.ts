import { Long, ObjectId } from "mongodb"

import { getDB } from "../../config/db.ts"
import { getPaymentsCollection } from "./payment.model.ts"

type PaymentIntentStatus = "PENDING" | "SUCCEEDED"

/**
 * A payment attempt written when the gateway session starts. The success
 * callback is only trusted when it matches one of these records.
 */
interface PaymentIntentDocument {
  _id: ObjectId
  bookingId: ObjectId
  providerTransactionId: string
  amountMinor: Long
  currency: "BDT"
  status: PaymentIntentStatus
  providerValidationId?: string
  createdAt: Date
  updatedAt: Date
}

const getPaymentIntentsCollection = () =>
  getDB().collection<PaymentIntentDocument>("payment_intents")

let intentIndexesReady: Promise<unknown> | undefined

function ensureIntentIndexes() {
  intentIndexesReady ??= getPaymentIntentsCollection().createIndex(
    { providerTransactionId: 1 },
    { unique: true }
  )

  return intentIndexesReady
}

export interface RecordPaymentInput {
  bookingId: string
  providerTransactionId: string
  providerValidationId: string
  /** Amount in taka, as returned by the gateway. */
  amountTaka: number
}

/**
 * Stores a validated gateway payment. Upserting on the provider transaction id
 * keeps a repeated success callback from creating duplicate records.
 */
const recordPayment = async (input: RecordPaymentInput) => {
  if (!ObjectId.isValid(input.bookingId)) return

  const now = new Date()

  await getPaymentsCollection().updateOne(
    { providerTransactionId: input.providerTransactionId },
    {
      $set: {
        bookingId: new ObjectId(input.bookingId),
        provider: "SSLCOMMERZ",
        providerTransactionId: input.providerTransactionId,
        providerValidationId: input.providerValidationId,
        status: "SUCCEEDED",
        amount: {
          amountMinor: Long.fromNumber(Math.round(input.amountTaka * 100)),
          currency: "BDT",
        },
        receivedAt: now,
        updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true }
  )
}

const createPaymentIntent = async (input: {
  bookingId: string
  providerTransactionId: string
  amountTaka: number
}) => {
  if (!ObjectId.isValid(input.bookingId)) return false

  await ensureIntentIndexes()

  const now = new Date()

  await getPaymentIntentsCollection().insertOne({
    _id: new ObjectId(),
    bookingId: new ObjectId(input.bookingId),
    providerTransactionId: input.providerTransactionId,
    amountMinor: Long.fromNumber(Math.round(input.amountTaka * 100)),
    currency: "BDT",
    status: "PENDING",
    createdAt: now,
    updatedAt: now,
  })

  return true
}

const getPaymentIntent = async (providerTransactionId: string) => {
  if (!providerTransactionId) return null

  return getPaymentIntentsCollection().findOne({ providerTransactionId })
}

const completePaymentIntent = async (input: {
  providerTransactionId: string
  providerValidationId: string
}) => {
  const result = await getPaymentIntentsCollection().updateOne(
    { providerTransactionId: input.providerTransactionId, status: "PENDING" },
    {
      $set: {
        status: "SUCCEEDED",
        providerValidationId: input.providerValidationId,
        updatedAt: new Date(),
      },
    }
  )

  return result.modifiedCount > 0
}

const loadAllPayments = async () => {
  return getPaymentsCollection()
    .find()
    .sort({ receivedAt: -1 })
    .limit(200)
    .toArray()
}

export default {
  loadAllPayments,
  recordPayment,
  createPaymentIntent,
  getPaymentIntent,
  completePaymentIntent,
}
