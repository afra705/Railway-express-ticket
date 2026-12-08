import { Router } from "express"
import statsController from "./stats.controller.ts"

export const statsRouter = Router()

statsRouter.get("/overview", statsController.getOverview)
