/**
 * Browser-side API helpers for dashboard statistics.
 * All network calls to the Express backend live in this folder.
 */

export interface DailyBookingCount {
  /** YYYY-MM-DD in Asia/Dhaka. */
  date: string
  bookings: number
}

export interface StatsOverview {
  totalBookings: number
  totalRevenue: number
  todayBookings: number
  upcomingPaidJourneys: number
  last7Days: DailyBookingCount[]
}

export interface StatsOverviewResponse {
  data: StatsOverview
}

/** A network or response-shape error from the statistics API. */
export class StatsApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "StatsApiError"
  }
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "")

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isDailyBookingCount(value: unknown): value is DailyBookingCount {
  return (
    isRecord(value) &&
    typeof value.date === "string" &&
    typeof value.bookings === "number"
  )
}

function isStatsOverview(value: unknown): value is StatsOverview {
  return (
    isRecord(value) &&
    typeof value.totalBookings === "number" &&
    typeof value.totalRevenue === "number" &&
    typeof value.todayBookings === "number" &&
    typeof value.upcomingPaidJourneys === "number" &&
    Array.isArray(value.last7Days) &&
    value.last7Days.every(isDailyBookingCount)
  )
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

/** GET /stats/overview - platform totals for the admin overview. */
export async function getStatsOverview(): Promise<StatsOverviewResponse> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/stats/overview`, {
      cache: "no-store",
      credentials: "include",
    })
  } catch {
    throw new StatsApiError(
      "Could not reach the statistics API. Check that the backend is running."
    )
  }

  const body = await readJson(response)

  if (!response.ok) {
    const message =
      isRecord(body) && typeof body.message === "string"
        ? body.message
        : "Could not load dashboard statistics."

    throw new StatsApiError(message)
  }

  if (!isRecord(body) || !isStatsOverview(body.data)) {
    throw new StatsApiError("The statistics API returned an unexpected response.")
  }

  return body as unknown as StatsOverviewResponse
}
