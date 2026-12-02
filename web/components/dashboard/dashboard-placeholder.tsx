import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { LucideIcon } from "lucide-react"

export function DashboardPlaceholder({
  icon: Icon,
  title,
  description,
  requirements,
}: {
  icon: LucideIcon
  title: string
  description: string
  requirements?: string
}) {
  return (
    <div>
      <header className="max-w-2xl">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </header>

      <section className="mt-8 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center sm:px-10">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
          <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-heading text-xl font-semibold text-foreground">
          This screen is planned, not built
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          The dashboard shell and navigation are in place. {title} will be
          filled in during a later implementation pass.
        </p>
        {requirements && (
          <p className="mt-3 text-xs font-medium text-muted-foreground">
            Planned with {requirements}
          </p>
        )}
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to overview
        </Link>
      </section>
    </div>
  )
}
