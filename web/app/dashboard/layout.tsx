import { redirect } from "next/navigation"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { DEFAULT_ROLE, isAppRole, type AppRole } from "@/lib/roles"
import { getSession } from "@/lib/session"

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Signed-in accounts are the only gate today. Role-based surface access
  // (FR-ACC-3) will be enforced here once the permission model is approved.
  const role: AppRole = isAppRole(session.user.role)
    ? session.user.role
    : DEFAULT_ROLE

  return (
    <DashboardShell
      user={{
        name: session.user.name,
        email: session.user.email,
        role,
      }}
    >
      {children}
    </DashboardShell>
  )
}
