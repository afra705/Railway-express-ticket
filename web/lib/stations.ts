/**
 * Approximate city-centre coordinates for the stations used by the demo.
 * Replace this list with the verified station dataset (Q-05) once it exists.
 */

type Coordinates = {
  lat: number
  lng: number
}

const STATION_COORDINATES: Record<string, Coordinates> = {
  dhaka: { lat: 23.8103, lng: 90.4125 },
  chattogram: { lat: 22.3569, lng: 91.7832 },
  sylhet: { lat: 24.8949, lng: 91.8687 },
  rajshahi: { lat: 24.3745, lng: 88.6042 },
  khulna: { lat: 22.8456, lng: 89.5403 },
  "cox's bazar": { lat: 21.4272, lng: 92.0058 },
  dinajpur: { lat: 25.6217, lng: 88.6354 },
  netrakona: { lat: 24.8103, lng: 90.7279 },
}

const EARTH_RADIUS_KM = 6371

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180
}

/**
 * Straight-line distance in kilometres (FR-FAR-3).
 * Returns null when a station is not in the list yet.
 */
export function getDistanceKm(from: string, to: string) {
  const start = STATION_COORDINATES[from.trim().toLowerCase()]
  const end = STATION_COORDINATES[to.trim().toLowerCase()]
  if (!start || !end) return null

  const latDelta = toRadians(end.lat - start.lat)
  const lngDelta = toRadians(end.lng - start.lng)

  const a =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(toRadians(start.lat)) *
      Math.cos(toRadians(end.lat)) *
      Math.sin(lngDelta / 2) ** 2

  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
