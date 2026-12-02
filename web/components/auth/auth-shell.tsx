import Link from "next/link"
import { ArrowLeft, ShieldCheck, TrainFront } from "lucide-react"

const trustItems = [
  "One account for every journey",
  "Seat selection and instant tickets",
  "Your bookings, always in one place",
]

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <aside className="relative hidden overflow-hidden bg-brand-deep text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(245,158,11,0.22),transparent_34%),radial-gradient(circle_at_80%_80%,rgba(34,197,94,0.2),transparent_40%)]"
        />
        <div
          aria-hidden="true"
          className="absolute top-16 -right-24 size-72 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute top-32 -right-10 size-40 rounded-full border border-white/10"
        />

        <div className="relative z-10 flex items-center gap-3 px-10 pt-10">
          <span className="grid size-10 place-items-center rounded-[0.8rem] bg-white/10 ring-1 ring-white/15">
            <TrainFront
              className="size-5 text-white"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </span>
          <span className="font-heading text-xl leading-none font-semibold tracking-[-0.02em]">
            Railway Express
          </span>
        </div>

        <div className="relative z-10 px-10 py-12">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-white/45 uppercase">
            Every journey starts here
          </p>
          <h1 className="mt-5 font-heading text-[2.9rem] leading-[1.03] font-semibold tracking-[-0.03em] text-balance">
            Travel light.
            <br />
            Board on time.
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
            Search intercity trains, reserve your place, and keep every ticket
            together in one calm, clear account.
          </p>

          <div className="mt-8 max-w-sm rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.2em] text-white/40 uppercase">
              <span>Dhaka</span>
              <span>Chattogram</span>
            </div>
            <div className="my-3 flex items-center">
              <span className="size-2 rounded-full bg-accent" />
              <span className="h-px flex-1 bg-white/20" />
              <TrainFront
                className="mx-2 size-4 text-white/55"
                aria-hidden="true"
              />
              <span className="h-px flex-1 bg-white/20" />
              <span className="size-2 rounded-full bg-accent" />
            </div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] text-white/40">Your tickets</p>
                <p className="mt-0.5 font-heading text-lg font-semibold">
                  In one place
                </p>
              </div>
              <div
                aria-hidden="true"
                className="ticket-barcode h-8 w-20 text-white/50"
              />
            </div>
          </div>

          <ul className="mt-8 space-y-3">
            {trustItems.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 text-sm text-white/65"
              >
                <ShieldCheck
                  className="size-4 shrink-0 text-accent"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 px-10 pb-10 text-xs text-white/35">
          An independent booking concept, not affiliated with Bangladesh
          Railway.
        </p>
      </aside>

      <main className="relative flex min-h-dvh flex-col bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(20,83,45,0.09),transparent_38%)] dark:bg-[radial-gradient(circle_at_85%_0%,rgba(34,197,94,0.12),transparent_38%)]"
        />

        <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none lg:hidden"
          >
            <span className="grid size-9 place-items-center rounded-[0.7rem] bg-brand text-white">
              <TrainFront className="size-4" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-semibold tracking-[-0.02em]">
              Railway Express
            </span>
          </Link>

          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </header>

        <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-6 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </div>

        <footer className="relative z-10 px-5 pb-6 text-center text-xs text-muted-foreground sm:px-8">
          Secure sign-in. Your details stay private.
        </footer>
      </main>
    </div>
  )
}
