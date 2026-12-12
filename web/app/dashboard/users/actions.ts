"use server"

import { revalidatePath } from "next/cache"

import { ADMIN_ROLE, isAppRole, ROLE_LABELS } from "@/lib/roles"
import { getSession } from "@/lib/session"
import { setManagedUserRole } from "@/lib/user-admin"

export type RoleUpdateState = {
  ok: boolean
  message: string
} | null

export async function updateUserRole(
  _previousState: RoleUpdateState,
  formData: FormData
): Promise<RoleUpdateState> {
  const session = await getSession()

  if (!session) {
    return {
      ok: false,
      message: "Your session has expired. Sign in again to change roles.",
    }
  }

  // FR-ACC-3, FR-ACC-4: the page gate is not enough. Server actions are public
  // POST endpoints, so the caller's role must be checked here as well.
  if (!isAppRole(session.user.role) || session.user.role !== ADMIN_ROLE) {
    return {
      ok: false,
      message: "Only an admin can change account roles.",
    }
  }

  const userId = formData.get("userId")
  const role = formData.get("role")

  if (typeof userId !== "string" || userId.length === 0) {
    return { ok: false, message: "Choose an account to update." }
  }

  if (typeof role !== "string" || !isAppRole(role)) {
    return { ok: false, message: "Choose a valid role." }
  }

  try {
    const result = await setManagedUserRole(userId, role)

    if (!result.ok) {
      return { ok: false, message: result.message }
    }

    revalidatePath("/dashboard", "layout")

    const displayName = result.user.name.trim() || result.user.email
    return {
      ok: true,
      message: `${displayName} is now ${ROLE_LABELS[role]}.`,
    }
  } catch (error) {
    console.error("Failed to update user role", error)
    return {
      ok: false,
      message: "The role could not be saved. Please try again.",
    }
  }
}
