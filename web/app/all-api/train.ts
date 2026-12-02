export const TRAIN_CLASS_KEYS = ["economy", "standard", "premium"] as const

export type TrainClassKey = (typeof TRAIN_CLASS_KEYS)[number]

export interface TrainClassInput {
  class: TrainClassKey
  seatCount: number
  baseFare: number
  perKmRate: number
}

export interface CreateTrainInput {
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  classes: TrainClassInput[]
}

export interface TrainRecord extends CreateTrainInput {
  timezone: "Asia/Dhaka"
}

export interface CreateTrainResponse {
  data: TrainRecord
  persisted: boolean
  message: string
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/**
 * Sends a new train to the Express API. The API currently validates and echoes
 * the payload; the database write will be added on the backend later.
 */
export async function createTrain(
  input: CreateTrainInput
): Promise<CreateTrainResponse> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/trains`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    })
  } catch {
    throw new Error(
      "Could not reach the train API. Check that the backend is running."
    )
  }

  const body: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      isRecord(body) && typeof body.message === "string"
        ? body.message
        : "The train details could not be submitted."

    throw new Error(message)
  }

  if (!isRecord(body) || !isRecord(body.data)) {
    throw new Error("The train API returned an unexpected response.")
  }

  return body as unknown as CreateTrainResponse
}
