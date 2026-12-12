/**
 * Browser-side API helpers for trains.
 * All network calls to the Express backend live in this folder.
 */

export const TRAIN_CLASS_KEYS = ["economy", "standard", "premium"] as const

export type TrainClassKey = (typeof TRAIN_CLASS_KEYS)[number]

export type InventoryStrategy = "capacity-level" | "seat-level"

/** One class as typed into the form. */
export interface TrainClassInput {
  class: TrainClassKey
  seatCount: number
  baseFare: number
  perKmRate: number
}

/** One class as returned by the API. */
export interface TrainClassRecord extends TrainClassInput {
  inventoryStrategy: InventoryStrategy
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

export interface TrainRecord extends Omit<CreateTrainInput, "classes"> {
  id: string
  timezone: "Asia/Dhaka"
  classes: TrainClassRecord[]
  createdAt: string
  updatedAt: string
}

export interface CreateTrainResponse {
  message: string
  data: TrainRecord
}

export interface ListTrainsResponse {
  data: TrainRecord[]
  totalData: number
  totalPages: number
  currentPage: number
}

export interface ListTrainsOptions {
  page?: number
  limit?: number
}

/**
 * A network or validation error from the train API.
 * `errors` maps field names (for example "classes.economy.baseFare")
 * to a message that can be shown next to the input.
 */
export class TrainApiError extends Error {
  errors: Record<string, string>

  constructor(message: string, errors: Record<string, string> = {}) {
    super(message)
    this.name = "TrainApiError"
    this.errors = errors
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

/** Reads `{ message, errors }` from a failed response. */
function getApiError(body: unknown, fallback: string): TrainApiError {
  const message =
    isRecord(body) && typeof body.message === "string" ? body.message : fallback

  const errors =
    isRecord(body) && isStringRecord(body.errors) ? body.errors : {}

  return new TrainApiError(message, errors)
}

/** GET /trains - newest first, paginated. */
export async function listTrains({
  page = 1,
  limit = 10,
}: ListTrainsOptions = {}): Promise<ListTrainsResponse> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })

  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/trains?${query}`, {
      cache: "no-store",
    })
  } catch {
    throw new TrainApiError(
      "Could not reach the train API. Check that the backend is running."
    )
  }

  const body = await readJson(response)

  if (!response.ok) {
    throw getApiError(body, "Could not load trains.")
  }

  if (
    !isRecord(body) ||
    !Array.isArray(body.data) ||
    typeof body.totalData !== "number" ||
    typeof body.totalPages !== "number" ||
    typeof body.currentPage !== "number"
  ) {
    throw new TrainApiError("The train API returned an unexpected response.")
  }

  return body as unknown as ListTrainsResponse
}

/** GET /trains - every train for pages that need the full catalogue. */
export async function listAllTrains(): Promise<ListTrainsResponse> {
  return listTrains({ page: 1, limit: 1000 })
}

/** POST /trains - saves a new train in MongoDB. */
export async function createTrain(
  input: CreateTrainInput
): Promise<CreateTrainResponse> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/trains`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
  } catch {
    throw new TrainApiError(
      "Could not reach the train API. Check that the backend is running."
    )
  }

  const body = await readJson(response)

  if (!response.ok) {
    throw getApiError(body, "The train details could not be saved.")
  }

  if (
    !isRecord(body) ||
    !isRecord(body.data) ||
    typeof body.message !== "string"
  ) {
    throw new TrainApiError("The train API returned an unexpected response.")
  }

  return body as unknown as CreateTrainResponse
}
