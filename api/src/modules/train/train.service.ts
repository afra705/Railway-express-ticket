import { ObjectId } from "mongodb"
import {
  getTrainCollection,
  INVENTORY_STRATEGY,
  toTrainRecord,
  type TrainClassKey,
  type TrainDocument,
  type TrainRecord,
} from "./train.model.ts"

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

const loadAllTrains = async (): Promise<TrainRecord[]> => {
  const trains = await getTrainCollection()
    .find()
    .sort({ createdAt: -1 })
    .toArray()

  return trains.map(toTrainRecord)
}

const createTrain = async (input: CreateTrainInput): Promise<TrainRecord> => {
  const now = new Date()

  const train: TrainDocument = {
    _id: new ObjectId(),
    name: input.name,
    number: input.number,
    origin: input.origin,
    destination: input.destination,
    departureTime: input.departureTime,
    arrivalTime: input.arrivalTime,
    timezone: "Asia/Dhaka",
    classes: input.classes.map((item) => ({
      class: item.class,
      inventoryStrategy: INVENTORY_STRATEGY[item.class],
      seatCount: item.seatCount,
      baseFare: item.baseFare,
      perKmRate: item.perKmRate,
    })),
    createdAt: now,
    updatedAt: now,
  }

  await getTrainCollection().insertOne(train)

  return toTrainRecord(train)
}

export default {
  loadAllTrains,
  createTrain,
}
