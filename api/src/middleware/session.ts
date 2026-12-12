import type { NextFunction, Request, Response } from "express"
import type { ObjectId } from "mongodb"

import { getDB } from "../config/db.ts"

/**
 * Better Auth owns sessions in the web app, but both apps share the same
 * MongoDB database. The API validates the session cookie against that shared
 * `sessions` collection so paid data is never exposed to anonymous callers
 * (FR-PAY-5, FR-PAY-6).
 */
export type SessionUser = {
  id: string
  email: string
  role: string
}

interface SessionDocument {
  token: string
  userId: ObjectId
  expiresAt: Date
}

interface UserDocument {
  _id: ObjectId
  email?: string
  role?: string
}

/** Better Auth uses the secure prefix when the cookie is HTTPS-only. */
const SESSION_COOKIE_NAMES = [
  "__Secure-better-auth.session_token",
  "better-auth.session_token",
]

function readCookie(header: string | undefined, name: string): string | null {
  if (!header) return null

  for (const part of header.split(";")) {
    const separator = part.indexOf("=")
    if (separator === -1) continue

    if (part.slice(0, separator).trim() !== name) continue

    const raw = part.slice(separator + 1).trim()

    try {
      return decodeURIComponent(raw)
    } catch {
      return raw
    }
  }

  return null
}

/**
 * Better Auth signs the cookie as `<token>.<signature>`. Only the token is
 * stored in the database, so the signature is dropped here.
 */
function readSessionToken(header: string | undefined): string | null {
  for (const name of SESSION_COOKIE_NAMES) {
    const value = readCookie(header, name)
    if (!value) continue

    const separator = value.indexOf(".")
    return separator === -1 ? value : value.slice(0, separator)
  }

  return null
}

export async function requireSession(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = readSessionToken(req.headers.cookie)

  if (!token) {
    res.status(401).json({ message: "Sign in to continue." })
    return
  }

  try {
    const db = getDB()

    const session = await db
      .collection<SessionDocument>("sessions")
      .findOne({ token, expiresAt: { $gt: new Date() } })

    if (!session) {
      res.status(401).json({ message: "Your session has expired. Sign in again." })
      return
    }

    const user = await db
      .collection<UserDocument>("users")
      .findOne({ _id: session.userId })

    if (!user?.email) {
      res.status(401).json({ message: "Sign in to continue." })
      return
    }

    const sessionUser: SessionUser = {
      id: String(user._id),
      email: user.email,
      role: user.role ?? "passenger",
    }

    res.locals.sessionUser = sessionUser
    next()
  } catch (error) {
    console.error("Could not verify the session:", error)
    res.status(500).json({ message: "Could not verify the session." })
  }
}

/** Must run after `requireSession`. */
export function requireAdmin(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  const user = res.locals.sessionUser as SessionUser | undefined

  if (user?.role !== "admin") {
    res.status(403).json({ message: "Admin access is required." })
    return
  }

  next()
}

/** Must run after `requireSession`. */
export function requireStaff(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  const user = res.locals.sessionUser as SessionUser | undefined

  if (user?.role !== "admin" && user?.role !== "operator") {
    res.status(403).json({ message: "Staff access is required." })
    return
  }

  next()
}
