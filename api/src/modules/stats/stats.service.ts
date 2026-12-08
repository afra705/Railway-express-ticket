import { getBookingCollection } from "../booking/booking.model.ts"

/**
 * Platform statistics for the admin overview (FR-ADM-2).
 *
 * Bookings are the only source. The `payments` collection is intentionally
 * not read: the success callback currently only marks the booking as paid.
 */

const DAY_MS = 24 * 60 * 60 * 1000

/** Bangladesh is UTC+6 all year; there is no daylight saving. */
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000
const DHAKA_TIME_ZONE = "Asia/Dhaka"

const dhakaDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: DHAKA_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

export interface DailyBookingCount {
  /** YYYY-MM-DD in Asia/Dhaka. */
  date: string
  bookings: number
}

export interface StatsOverview {
  totalBookings: number
  /** Collected money from paid bookings, in BDT. */
  totalRevenue: number
  /** Bookings created today, in Asia/Dhaka. */
  todayBookings: number
  /** Paid bookings whose journey date is today or later. */
  upcomingPaidJourneys: number
  /** Always seven entries, oldest first, with zero-filled days. */
  last7Days: DailyBookingCount[]
}

interface OverviewFacetResult {
  summary: Array<
    Pick<
      StatsOverview,
      | "totalBookings"
      | "totalRevenue"
      | "todayBookings"
      | "upcomingPaidJourneys"
    >
  >
  last7Days: Array<{ _id: string; bookings: number }>
}

/** 2026-12-08 in Asia/Dhaka, matching the booking.date format. */
function toDhakaDateString(date: Date): string {
  return dhakaDateFormatter.format(date)
}

/** The UTC instant when the current Dhaka day started. */
function startOfDhakaDay(date: Date): Date {
  const shifted = new Date(date.getTime() + DHAKA_OFFSET_MS)
  shifted.setUTCHours(0, 0, 0, 0)
  return new Date(shifted.getTime() - DHAKA_OFFSET_MS)
}

/** Adds quiet days back so the seven-day series has no gaps. */
function fillLast7Days(
  firstDay: Date,
  rows: OverviewFacetResult["last7Days"]
): DailyBookingCount[] {
  const byDate = new Map(rows.map((row) => [row._id, row.bookings]))

  return Array.from({ length: 7 }, (_, index) => {
    const date = toDhakaDateString(
      new Date(firstDay.getTime() + index * DAY_MS)
    )

    return { date, bookings: byDate.get(date) ?? 0 }
  })
}

const loadOverview = async (): Promise<StatsOverview> => {
  const now = new Date()
  const todayDate = toDhakaDateString(now)
  const todayStart = startOfDhakaDay(now)
  const last7DaysStart = new Date(todayStart.getTime() - 6 * DAY_MS)

  const facet = await getBookingCollection()
    .aggregate<OverviewFacetResult>([
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalBookings: { $sum: 1 },
                totalRevenue: {
                  $sum: {
                    $cond: [
                      { $eq: ["$status", "paid"] },
                      { $ifNull: ["$totalAmount", 0] },
                      0,
                    ],
                  },
                },
                todayBookings: {
                  $sum: {
                    $cond: [{ $gte: ["$createdAt", todayStart] }, 1, 0],
                  },
                },
                upcomingPaidJourneys: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$status", "paid"] },
                          { $gte: ["$date", todayDate] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
          ],
          last7Days: [
            { $match: { createdAt: { $gte: last7DaysStart } } },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: DHAKA_TIME_ZONE,
                  },
                },
                bookings: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
        },
      },
    ])
    .next()

  const summary = facet?.summary[0]

  return {
    totalBookings: summary?.totalBookings ?? 0,
    totalRevenue: summary?.totalRevenue ?? 0,
    todayBookings: summary?.todayBookings ?? 0,
    upcomingPaidJourneys: summary?.upcomingPaidJourneys ?? 0,
    last7Days: fillLast7Days(last7DaysStart, facet?.last7Days ?? []),
  }
}

export default {
  loadOverview,
}
