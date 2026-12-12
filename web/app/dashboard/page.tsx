import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRight,
  Mail,
  Phone,
  ShieldCheck,
  Ticket,
  UserRound,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { AdminOverviewStats } from "@/components/dashboard/admin-overview-stats"
import {
  ADMIN_ROLE,
  DEFAULT_ROLE,
  isAppRole,
  ROLE_LABELS,
  type AppRole,
} from "@/lib/roles"
import { getSession } from "@/lib/session"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Overview | Railway Express",
  description: "Your Railway Express account and bookings.",
}

function AccountDetail({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon
  label: string
  value: string
  hint?: string
}) {
  return (
    <div className="flex items-start gap-3 p-5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-1 truncate text-sm font-semibold text-foreground">
          {value}
        </p>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  )
}

export default async function DashboardPage() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const { user } = session
  const role: AppRole = isAppRole(user.role) ? user.role : DEFAULT_ROLE
  const isAdmin = role === ADMIN_ROLE
  const firstName = user.name?.trim().split(/\s+/)[0] || "traveller"
  const phone =
    typeof user.phone === "string" && user.phone.trim().length > 0
      ? user.phone
      : "Not provided"

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-[2.15rem] leading-tight font-semibold tracking-[-0.03em] text-foreground sm:text-[2.6rem]">
            Good to see you, {firstName}.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            {isAdmin
              ? "Here is how bookings, revenue, and upcoming journeys look across the platform."
              : "Your account is ready. Bookings, tickets, and travel details will appear here as you plan your journeys."}
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
          <UserRound className="size-3.5" aria-hidden="true" />
          {ROLE_LABELS[role]} access
        </span>
      </div>

      {isAdmin && (
        <div className="mt-8">
          <AdminOverviewStats />
        </div>
      )}

      <section
        aria-label="Account details"
        className={cn(
          "overflow-hidden rounded-2xl border border-border bg-card",
          isAdmin ? "mt-6" : "mt-8"
        )}
      >
        <div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <AccountDetail icon={Mail} label="Email address" value={user.email} />
          <AccountDetail icon={Phone} label="Phone number" value={phone} />
          <AccountDetail
            icon={ShieldCheck}
            label="Account role"
            value={ROLE_LABELS[role]}
            hint="Assigned by an administrator"
          />
        </div>
      </section>

      {!isAdmin && (
        <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between gap-4 border-b border-dashed border-border px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
                Your bookings
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                References and tickets for every journey.
              </p>
            </div>
            <Ticket
              className="size-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div className="px-6 py-12 text-center sm:py-16">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <Ticket className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
              No bookings yet
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Once you book a train, your booking reference and tickets will
              appear here.
            </p>
            <Link
              href="/dashboard/search"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_14px_30px_-18px_rgba(20,83,45,0.9)] transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
            >
              Search trains
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {isAdmin && (
        <p className="mt-6 text-xs leading-5 text-muted-foreground">
          Every new account starts with passenger access. An administrator can
          change access from{" "}
          <Link
            href="/dashboard/users"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Users
          </Link>
          .
        </p>
      )}
    </div>
  )
}
