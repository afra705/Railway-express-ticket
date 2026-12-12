import "dotenv/config"
import { randomBytes } from "node:crypto"
import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB || "railway_express_ticket"

if (!uri) {
  throw new Error("MONGODB_URI is missing. Add it to api/.env")
}

const BOOKING_COUNT = 67

const trains = [
  ["Subarna Express", "701"],
  ["Parabat Express", "709"],
  ["Jayantika Express", "717"],
  ["Silk City Express", "753"],
  ["Sundarban Express", "725"],
  ["Tista Express", "707"],
] as const

const routes = [
  ["Dhaka", "Chattogram"],
  ["Dhaka", "Sylhet"],
  ["Dhaka", "Rajshahi"],
  ["Khulna", "Dhaka"],
  ["Dhaka", "Cox's Bazar"],
  ["Dinajpur", "Dhaka"],
] as const

const classes = ["economy", "standard", "premium"] as const
const coaches = ["KA", "KHA", "GA", "GHA"] as const
const genders = ["male", "female", "other"] as const

function journeyDate(offsetDays: number) {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + offsetDays)
  return date.toISOString().slice(0, 10)
}

const client = new MongoClient(uri)

try {
  await client.connect()
  const db = client.db(dbName)
  const bookings = db.collection("bookings")

  // Re-running the seed replaces the fake set instead of duplicating it.
  await bookings.deleteMany({ reference: { $regex: "^FAKE-" } })

  const now = Date.now()
  const documents = Array.from({ length: BOOKING_COUNT }, (_, index) => {
    const [trainName, trainNumber] = trains[index % trains.length]
    const [from, to] = routes[index % routes.length]
    const classKey = classes[index % classes.length]
    const coach = coaches[index % coaches.length]
    const passengerCount = (index % 4) + 1
    const isSeatLevel = classKey !== "economy"
    const farePerPassenger =
      450 + (index % 10) * 120 + (classKey === "premium" ? 500 : classKey === "standard" ? 200 : 0)
    const departureHour = 6 + (index % 12)
    const arrivalHour = departureHour + 5
    const createdAt = new Date(now - index * 6 * 60 * 60 * 1000)

    const passengers = Array.from({ length: passengerCount }, (_, seat) => ({
      name: `Fake Passenger ${String(index + 1).padStart(2, "0")}-${seat + 1}`,
      age: 20 + ((index + seat) % 50),
      gender: genders[(index + seat) % genders.length],
    }))

    const seatNumbers = isSeatLevel
      ? Array.from({ length: passengerCount }, (_, seat) => ((index * 3 + seat) % 60) + 1)
      : []

    return {
      reference: `FAKE-${String(index + 1).padStart(4, "0")}`,
      status: index % 3 === 0 ? "unpaid" : "paid",
      trainId: randomBytes(12).toString("hex"),
      trainName,
      trainNumber,
      from,
      to,
      date: journeyDate(index - 30),
      departureTime: `${String(departureHour).padStart(2, "0")}:30`,
      arrivalTime: `${String(arrivalHour).padStart(2, "0")}:00`,
      classKey,
      coach,
      seatNumbers,
      quantity: isSeatLevel ? 0 : passengerCount,
      farePerPassenger,
      totalAmount: farePerPassenger * passengers.length,
      passengers,
      contact: {
        phone: `017${String(10000000 + index).slice(-8)}`,
        email: `fake${String(index + 1).padStart(2, "0")}@example.com`,
      },
      ownerEmail: `fake${String(index + 1).padStart(2, "0")}@example.com`,
      createdAt,
      updatedAt: createdAt,
    }
  })

  await bookings.insertMany(documents)

  console.log(`Inserted ${documents.length} fake bookings into ${dbName}.bookings`)
} finally {
  await client.close()
}
