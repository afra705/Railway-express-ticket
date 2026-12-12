import { auth } from "@/lib/auth"
import {
  ADMIN_ROLE,
  DEFAULT_ROLE,
  isAppRole,
  OPERATOR_ROLE,
  type AppRole,
} from "@/lib/roles"

export type ManagedUser = {
  id: string
  name: string
  email: string
  phone: string | null
  role: AppRole
  createdAt: Date | null
}

export type RoleCounts = {
  total: number
  passenger: number
  operator: number
  admin: number
}

type RawUser = {
  id: string
  name?: unknown
  email?: unknown
  phone?: unknown
  role?: unknown
  createdAt?: unknown
}

function toDate(value: unknown) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value

  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }

  return null
}

function toManagedUser(user: RawUser): ManagedUser {
  return {
    id: user.id,
    name: typeof user.name === "string" ? user.name : "",
    email: typeof user.email === "string" ? user.email : "",
    phone:
      typeof user.phone === "string" && user.phone.trim().length > 0
        ? user.phone
        : null,
    role: isAppRole(user.role) ? user.role : DEFAULT_ROLE,
    createdAt: toDate(user.createdAt),
  }
}

/**
 * Reads the account list through Better Auth's own adapter so role changes
 * stay consistent with the auth layer. Authorization belongs to the caller.
 */
export async function getManagedUsers(): Promise<{
  users: ManagedUser[]
  counts: RoleCounts
}> {
  const context = await auth.$context

  const [users, total, passenger, operator, admin] = await Promise.all([
    context.internalAdapter.listUsers(200, 0, {
      field: "createdAt",
      direction: "desc",
    }),
    context.internalAdapter.countTotalUsers(),
    context.internalAdapter.countTotalUsers([
      { field: "role", value: DEFAULT_ROLE },
    ]),
    context.internalAdapter.countTotalUsers([
      { field: "role", value: OPERATOR_ROLE },
    ]),
    context.internalAdapter.countTotalUsers([
      { field: "role", value: ADMIN_ROLE },
    ]),
  ])

  return {
    users: (users as RawUser[]).map(toManagedUser),
    counts: { total, passenger, operator, admin },
  }
}

export async function setManagedUserRole(
  userId: string,
  role: AppRole
): Promise<{ ok: true; user: ManagedUser } | { ok: false; message: string }> {
  if (!userId) {
    return { ok: false, message: "Choose an account to update." }
  }

  if (!isAppRole(role)) {
    return { ok: false, message: "Choose a valid role." }
  }

  const context = await auth.$context
  const existing = await context.internalAdapter.findUserById(userId)

  if (!existing) {
    return { ok: false, message: "That account no longer exists." }
  }

  // Never leave the platform without an admin account. Without this guard the
  // last admin could demote themselves and lock everyone out of role management.
  const existingRole = (existing as RawUser).role
  if (
    isAppRole(existingRole) &&
    existingRole === ADMIN_ROLE &&
    role !== ADMIN_ROLE
  ) {
    const adminCount = await context.internalAdapter.countTotalUsers([
      { field: "role", value: ADMIN_ROLE },
    ])

    if (adminCount <= 1) {
      return {
        ok: false,
        message: "At least one admin account must remain.",
      }
    }
  }

  const updated = await context.internalAdapter.updateUser(userId, { role })

  return { ok: true, user: toManagedUser(updated as RawUser) }
}
