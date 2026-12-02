import { trainCollection, type Train } from "./train.model.ts";

export const TRAIN_CLASS_KEYS = ["economy", "standard", "premium"] as const;

export type TrainClassKey = (typeof TRAIN_CLASS_KEYS)[number];

export interface TrainClassInput {
  class: TrainClassKey;
  seatCount: number;
  baseFare: number;
  perKmRate: number;
}

export interface CreateTrainInput {
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  classes: TrainClassInput[];
}

export interface PreparedTrain extends CreateTrainInput {
  timezone: "Asia/Dhaka";
}

const loadAllTrains = async (): Promise<Train[]> => {
  const cursor = trainCollection.find();
  return cursor.toArray();
};

// Persistence is intentionally not implemented yet. Keeping the normalisation
// here means the database write can be added without changing the request shape.
const prepareTrain = (input: CreateTrainInput): PreparedTrain => ({
  name: input.name.trim(),
  number: input.number.trim(),
  origin: input.origin.trim(),
  destination: input.destination.trim(),
  departureTime: input.departureTime,
  arrivalTime: input.arrivalTime,
  timezone: "Asia/Dhaka",
  classes: input.classes.map((trainClass) => ({
    class: trainClass.class,
    seatCount: trainClass.seatCount,
    baseFare: trainClass.baseFare,
    perKmRate: trainClass.perKmRate,
  })),
});

export default {
  loadAllTrains,
  prepareTrain,
};
