import type { Metadata } from "next"
import { CircleAlert } from "lucide-react"

import { RoleSelect } from "@/components/dashboard/role-select"
import { getInitials } from "@/lib/initials"
import { ROLE_LABELS, type AppRole } from "@/lib/roles"
import { getSession } from "@/lib/session"
import { getManagedUsers } from "@/lib/user-admin"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Users | Railway Express",
  description: "Review accounts and change their access level.",
}

const joinDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
})

const ROLE_BADGES: Record<AppRole, string> = {
  passenger: "border-border bg-muted text-muted-foreground",
  operator: "border-primary/20 bg-primary/10 text-primary",
  admin: "border-accent/30 bg-accent/15 text-amber-800 dark:text-amber-300",
}

export default async function UsersPage() {
  const [session, { users, counts }] = await Promise.all([
    getSession(),
    getManagedUsers(),
  ])

  const stats: Array<{ label: string; value: number }> = [
    { label: "All accounts", value: counts.total },
    { label: ROLE_LABELS.passenger, value: counts.passenger },
    { label: ROLE_LABELS.operator, value: counts.operator },
    { label: ROLE_LABELS.admin, value: counts.admin },
  ]

  return (
    <div className="space-y-7">
      <header className="max-w-2xl">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
          Users
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Every account is a passenger by default. Change an account to operator
          or admin to match the work that person does.
        </p>
      </header>

      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-accent/25 bg-accent/10 px-4 py-3 text-sm text-foreground"
      >
        <CircleAlert
          className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300"
          aria-hidden="true"
        />
        <p>
          <span className="font-semibold">Open for now.</span> This screen is
          not limited to admins while dashboard access control is still being
          built. The restriction will be added with the rest of the role gates.
        </p>
      </div>

      <section
        aria-label="Accounts by role"
        className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4"
      >
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card px-5 py-4">
            <p className="text-xs font-medium text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-1 font-heading text-2xl font-semibold text-foreground tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-col gap-1 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
              All accounts
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Showing {users.length} of {counts.total}{" "}
              {counts.total === 1 ? "account" : "accounts"}.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Role changes apply on the person&apos;s next request.
          </p>
        </div>

        {users.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm text-muted-foreground">
              No accounts have been created yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-muted/60 text-xs text-muted-foreground">
                  <th scope="col" className="px-5 py-3 font-medium">
                    Person
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Phone
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Current role
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Joined
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">
                    Set role
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((user) => {
                  const isCurrentUser = session?.user.id === user.id
                  const displayName = user.name.trim() || "Unnamed account"

                  return (
                    <tr key={user.id} className="align-middle">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                          >
                            {getInitials(user.name, user.email)}
                          </span>
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 font-medium text-foreground">
                              <span className="truncate">{displayName}</span>
                              {isCurrentUser && (
                                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap text-muted-foreground">
                        {user.phone ?? "—"}
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                            ROLE_BADGES[user.role]
                          )}
                        >
                          {ROLE_LABELS[user.role]}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap text-muted-foreground">
                        {user.createdAt
                          ? joinDateFormatter.format(user.createdAt)
                          : "—"}
                      </td>

                      <td className="px-5 py-3.5">
                        <RoleSelect
                          userId={user.id}
                          userName={displayName}
                          currentRole={user.role}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-xs leading-5 text-muted-foreground">
        Role management follows FR-ACC-4. Role-based access to each dashboard
        surface follows FR-ACC-3.
      </p>
    </div>
  )
}
