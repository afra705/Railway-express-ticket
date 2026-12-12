import { Router } from "express"
import trainController from "./train.controller.ts"
import { requireSession, requireStaff } from "../../middleware/session.ts"

export const trainRouter = Router()

trainRouter.get("/", trainController.getAllTrains)

// Train creation changes the public catalogue, so only staff may do it.
trainRouter.post(
  "/",
  requireSession,
  requireStaff,
  trainController.createTrain
)
