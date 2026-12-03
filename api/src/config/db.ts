import "dotenv/config"
import { MongoClient, type Db } from "mongodb"

const mongoUri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB || "railway_express_ticket"

if (!mongoUri) {
  throw new Error("MONGODB_URI is missing. Add it to api/.env")
}

const client = new MongoClient(mongoUri)

let database: Db | undefined

/**
 * Opens the shared MongoDB connection once, before the server starts listening.
 */
export const connectDB = async () => {
  await client.connect()
  database = client.db(dbName)
  console.log(`MongoDB connected: ${dbName}`)
}

/**
 * Returns the connected database. Collections are created lazily through this
 * function so no MongoDB driver call happens while the module is being imported.
 */
export const getDB = (): Db => {
  if (!database) {
    throw new Error("Database is not connected. Call connectDB() first.")
  }

  return database
}
