/**
 * Browser-side API helpers for payments.
 * All network calls to the Express backend live in this folder.
 */

export class PaymentApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "PaymentApiError"
  }
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "")

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export interface InitPaymentInput {
  bookingId: string
  reference: string
}

/** POST /payments/init - returns the gateway URL to redirect the browser to. */
export async function initPayment(input: InitPaymentInput): Promise<string> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/payments/init`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    })
  } catch {
    throw new PaymentApiError(
      "Could not reach the payment API. Check that the backend is running."
    )
  }

  let body: unknown = null

  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    const message =
      isRecord(body) && typeof body.message === "string"
        ? body.message
        : "Could not start payment."

    throw new PaymentApiError(message)
  }

  if (
    !isRecord(body) ||
    body.success !== true ||
    typeof body.url !== "string" ||
    !body.url
  ) {
    throw new PaymentApiError("The payment API returned an unexpected response.")
  }

  return body.url
}
