import { Router } from "express"
import statsController from "./stats.controller.ts"
import { requireAdmin, requireSession } from "../../middleware/session.ts"

export const statsRouter = Router()

// Revenue and booking totals are admin-only (FR-PAY-5, FR-ADM-2).
statsRouter.get(
  "/overview",
  requireSession,
  requireAdmin,
  statsController.getOverview
)
