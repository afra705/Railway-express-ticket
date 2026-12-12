import { notFound, redirect } from "next/navigation"

import { DEFAULT_ROLE, isAppRole, type AppRole } from "@/lib/roles"
import { getSession } from "@/lib/session"

/**
 * Server-side role gate for dashboard pages (FR-ACC-3). Navigation filtering
 * is only a convenience; every restricted page calls this so a typed URL
 * cannot open another role's surface.
 */
export async function requireDashboardRole(...allowed: AppRole[]) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const role: AppRole = isAppRole(session.user.role)
    ? session.user.role
    : DEFAULT_ROLE

  if (!allowed.includes(role)) {
    notFound()
  }

  return { session, role }
}
