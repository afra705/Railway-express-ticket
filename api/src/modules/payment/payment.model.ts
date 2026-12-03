import type { Long, ObjectId } from "mongodb"
import { getDB } from "../../config/db.ts"

export type PaymentProvider = "SSLCOMMERZ"

export type PaymentTransactionStatus = "SUCCEEDED"

export type Currency = "BDT"

export interface Money {
  amountMinor: Long
  currency: Currency
}

export interface Payment {
  _id: ObjectId

  bookingId: ObjectId

  provider: PaymentProvider

  providerTransactionId: string

  providerValidationId?: string | null

  status: PaymentTransactionStatus

  amount: Money

  receivedAt: Date

  createdAt: Date

  updatedAt: Date
}

export const getPaymentsCollection = () => getDB().collection<Payment>("payments")
