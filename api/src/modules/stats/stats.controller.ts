import type { Request, Response } from "express"
import statsService from "./stats.service.ts"

const getOverview = async (_req: Request, res: Response) => {
  try {
    const overview = await statsService.loadOverview()
    res.json({ data: overview })
  } catch (error) {
    console.error("Could not load dashboard statistics:", error)
    res.status(500).json({
      message: "Could not load dashboard statistics. Please try again.",
    })
  }
}

export default {
  getOverview,
}
