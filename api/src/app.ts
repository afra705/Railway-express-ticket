import cors from "cors"
import express, { type Express, type Request, type Response } from "express"
import router from "./routes/index.ts"

import { toNodeHandler } from "better-auth/node"



const app: Express = express()

// Better Auth route

app.use(express.urlencoded({ extended: true}))

// Middlewares
app.use(
  cors({
    origin: process.env.WEB_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
)
app.use(express.json())

// API routes
app.use("/api/v1", router)

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World! afra")
})

export default app