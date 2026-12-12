import type { Request, Response } from "express"
import trainService, {
  type CreateTrainInput,
  type TrainClassInput,
} from "./train.service.ts"
import {
  TRAIN_CLASS_KEYS,
  type TrainClassKey,
} from "./train.model.ts"

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

type ValidationResult =
  | { ok: true; value: CreateTrainInput }
  | { ok: false; errors: Record<string, string> }

/** Small helpers keep the validation code easy to read. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isTrainClassKey(value: string): value is TrainClassKey {
  return (TRAIN_CLASS_KEYS as readonly string[]).includes(value)
}

function isNumberInRange(
  value: unknown,
  min: number,
  max = Number.POSITIVE_INFINITY
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  )
}

/**
 * Turns the raw request body into safe, typed data. Every field the form sends
 * is checked here too, because a browser form can be bypassed.
 */
function parseCreateTrainInput(body: unknown): ValidationResult {
  if (!isRecord(body)) {
    return {
      ok: false,
      errors: { form: "Send the train details as a JSON object." },
    }
  }

  const errors: Record<string, string> = {}

  const name = typeof body.name === "string" ? body.name.trim() : ""
  const number = typeof body.number === "string" ? body.number.trim() : ""
  const origin = typeof body.origin === "string" ? body.origin.trim() : ""
  const destination =
    typeof body.destination === "string" ? body.destination.trim() : ""
  const departureTime =
    typeof body.departureTime === "string" ? body.departureTime.trim() : ""
  const arrivalTime =
    typeof body.arrivalTime === "string" ? body.arrivalTime.trim() : ""

  if (!name) errors.name = "Enter the train name."
  if (!number) errors.number = "Enter the train number."
  if (!origin) errors.origin = "Enter the origin station."
  if (!destination) errors.destination = "Enter the destination station."

  if (!TIME_PATTERN.test(departureTime)) {
    errors.departureTime = "Use HH:mm, for example 07:30."
  }

  if (!TIME_PATTERN.test(arrivalTime)) {
    errors.arrivalTime = "Use HH:mm, for example 11:45."
  }

  const classes: TrainClassInput[] = []
  const rawClasses = body.classes

  if (!Array.isArray(rawClasses) || rawClasses.length === 0) {
    errors.classes = "Add at least one travel class."
  } else {
    const seenClasses = new Set<string>()

    rawClasses.forEach((rawClass, index) => {
      if (!isRecord(rawClass)) {
        errors[`classes.${index}`] = "Send this class as a JSON object."
        return
      }

      const classKey = rawClass.class

      if (typeof classKey !== "string" || !isTrainClassKey(classKey)) {
        errors[`classes.${index}.class`] = "Choose a valid travel class."
        return
      }

      if (seenClasses.has(classKey)) {
        errors[`classes.${classKey}.class`] =
          "Each travel class can only be added once."
        return
      }

      seenClasses.add(classKey)

      const seatCount = rawClass.seatCount

      if (!isNumberInRange(seatCount, 1, 100) || !Number.isInteger(seatCount)) {
        errors[`classes.${classKey}.seatCount`] =
          "Seat count must be a whole number from 1 to 100."
        return
      }

      const baseFare = rawClass.baseFare

      if (!isNumberInRange(baseFare, 0)) {
        errors[`classes.${classKey}.baseFare`] =
          "Base fare must be a number of 0 or more."
        return
      }

      const perKmRate = rawClass.perKmRate

      if (!isNumberInRange(perKmRate, 0)) {
        errors[`classes.${classKey}.perKmRate`] =
          "Per-km rate must be a number of 0 or more."
        return
      }

      classes.push({ class: classKey, seatCount, baseFare, perKmRate })
    })
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    value: {
      name,
      number,
      origin,
      destination,
      departureTime,
      arrivalTime,
      classes,
    },
  }
}

function parsePositiveInteger(value: unknown, fallback: number) {
  const raw = Array.isArray(value) ? value[0] : value

  if (typeof raw !== "string") return fallback

  const parsed = Number.parseInt(raw, 10)

  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

const getAllTrains = async (req: Request, res: Response) => {
  const page = parsePositiveInteger(req.query.page, 1)
  const limit = parsePositiveInteger(req.query.limit, 10)

  try {
    const trains = await trainService.loadTrains(page, limit)
    res.json(trains)
  } catch (error) {
    console.error("Could not load trains:", error)
    res.status(500).json({ message: "Could not load trains. Please try again." })
  }
}

const createTrain = async (req: Request, res: Response) => {
  const result = parseCreateTrainInput(req.body)

  if (!result.ok) {
    res.status(400).json({
      message: "Check the train details and try again.",
      errors: result.errors,
    })
    return
  }

  try {
    const train = await trainService.createTrain(result.value)

    res.status(201).json({
      message: "Train saved successfully.",
      data: train,
    })
  } catch (error) {
    console.error("Could not save train:", error)
    res.status(500).json({ message: "Could not save the train. Please try again." })
  }
}

export default {
  getAllTrains,
  createTrain,
}
