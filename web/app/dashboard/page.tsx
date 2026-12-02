import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRight,
  Mail,
  Phone,
  ShieldCheck,
  Ticket,
  TrainFront,
  UserRound,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { SignOutButton } from "@/components/dashboard/sign-out-button"
import { DEFAULT_ROLE, isAppRole, ROLE_LABELS, type AppRole } from "@/lib/roles"
import { getSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Dashboard | Railway Express",
  description: "Your Railway Express account and bookings.",
}

function InfoCard({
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
    <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_20px_50px_-46px_rgba(15,23,42,0.55)]">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
      </div>
      <p className="mt-3 truncate text-sm font-semibold text-foreground">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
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
  const firstName = user.name?.trim().split(/\s+/)[0] || "traveller"
  const phone =
    typeof user.phone === "string" && user.phone.trim().length > 0
      ? user.phone
      : "Not provided"

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <span className="grid size-9 place-items-center rounded-[0.7rem] bg-brand text-white shadow-[0_8px_20px_-12px_rgba(20,83,45,0.8)]">
              <TrainFront
                className="size-4"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </span>
            <span className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
              Railway Express
            </span>
          </Link>

          <nav className="ml-auto flex items-center gap-1.5">
            <Link
              href="/"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:inline-flex"
            >
              Home
            </Link>
            <SignOutButton />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.24em] text-primary uppercase">
              Passenger dashboard
            </p>
            <h1 className="mt-2 font-heading text-[2.4rem] leading-tight font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
              Good to see you, {firstName}.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Your account is ready. Bookings, tickets, and travel details will
              appear here as you plan your journeys.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
            <UserRound className="size-3.5" aria-hidden="true" />
            {ROLE_LABELS[role]} access
          </span>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard icon={Mail} label="Email address" value={user.email} />
          <InfoCard icon={Phone} label="Phone number" value={phone} />
          <InfoCard
            icon={ShieldCheck}
            label="Account role"
            value={ROLE_LABELS[role]}
            hint="Assigned by an administrator"
          />
        </div>

        <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_30px_70px_-60px_rgba(15,23,42,0.6)]">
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
              href="/#home"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_14px_30px_-18px_rgba(20,83,45,0.9)] transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
            >
              Search trains
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <p className="mt-6 text-xs leading-5 text-muted-foreground">
          Every new account starts with passenger access. An administrator can
          later grant operator or admin access from the admin dashboard.
        </p>
      </main>
    </div>
  )
}
