import { MongoClient, type Db } from "mongodb"

const uri = process.env.MONGODB_URI

if (!uri) {
  throw new Error(
    "MONGODB_URI is not set. Add it to web/.env.local (see web/.env.example)."
  )
}

const globalForMongo = globalThis as unknown as {
  railwayExpressMongoClient?: MongoClient
}

export const mongoClient =
  globalForMongo.railwayExpressMongoClient ?? new MongoClient(uri)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.railwayExpressMongoClient = mongoClient
}

export const db: Db = mongoClient.db(
  process.env.MONGODB_DB ?? "railway_express_ticket"
)
