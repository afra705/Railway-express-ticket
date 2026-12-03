import app from "./app.ts"
import { connectDB } from "./config/db.ts"

const port = Number(process.env.PORT ?? 5000)

async function startServer() {
  try {
    await connectDB()

    app.listen(port, () => {
      console.log(`API listening on http://localhost:${port}`)
    })
  } catch (error) {
    console.error("Could not start the API:", error)
    process.exit(1)
  }
}

startServer()
