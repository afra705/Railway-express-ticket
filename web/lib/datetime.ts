/**
 * Date and time helpers shared by the booking pages.
 * Times are handled as "HH:mm" in Asia/Dhaka (NFR-6).
 */

const JOURNEY_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** Returns the date in "YYYY-MM-DD" form, or "" when it is not a real date. */
export function normalizeJourneyDate(value: string | undefined) {
  if (!value || !JOURNEY_DATE_PATTERN.test(value)) return ""

  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(year, month - 1, day)
  const isValidDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day

  return isValidDate ? value : ""
}

/** "2026-12-24" -> "24 Dec 2026". */
export function formatJourneyDate(value: string) {
  const normalized = normalizeJourneyDate(value)
  if (!normalized) return "Select date"

  const [year, month, day] = normalized.split("-").map(Number)

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date(year, month - 1, day))
}

/** Today's date in Asia/Dhaka, in "YYYY-MM-DD" form. */
export function todayIsoDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
}

function parseTimeToMinutes(value: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  if (!match) return null

  return Number(match[1]) * 60 + Number(match[2])
}

/**
 * Minutes between two "HH:mm" times. Arrival after midnight is handled
 * by adding a day, so 22:30 -> 07:20 is 530 minutes.
 */
export function getDurationMinutes(departure: string, arrival: string) {
  const start = parseTimeToMinutes(departure)
  const end = parseTimeToMinutes(arrival)
  if (start === null || end === null) return null

  return end >= start ? end - start : end + 24 * 60 - start
}

/** 530 -> "8h 50m". */
export function formatDuration(minutes: number | null) {
  if (minutes === null) return "—"

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  if (hours === 0) return `${rest}m`
  if (rest === 0) return `${hours}h`
  return `${hours}h ${rest}m`
}
