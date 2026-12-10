/**
 * Browser-side API helper for the travel assistant chat.
 * All network calls to the Express backend live in this folder.
 */

/** A network or response-shape error from the chat API. */
export class ChatApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ChatApiError"
  }
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "")

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

/** POST /chats - sends one chat message and returns the assistant reply. */
export async function sendChatMessage(message: string): Promise<string> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/chats`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    })
  } catch {
    throw new ChatApiError(
      "Could not reach the assistant. Check that the backend is running."
    )
  }

  const body = await readJson(response)

  if (!response.ok) {
    throw new ChatApiError(
      isRecord(body) && typeof body.message === "string"
        ? body.message
        : "The assistant could not answer right now."
    )
  }

  if (
    !isRecord(body) ||
    typeof body.message !== "string" ||
    !body.message.trim()
  ) {
    throw new ChatApiError("The assistant returned an unexpected response.")
  }

  return body.message
}
