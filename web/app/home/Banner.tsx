"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import {
  ArrowLeftRight,
  CalendarDays,
  CircleCheck,
  MapPin,
  Radio,
  Search,
  ShieldCheck,
  TicketCheck,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const stations = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Cox's Bazar",
]

const trustItems = [
  { label: "Easy booking", icon: TicketCheck },
  { label: "Secure payment", icon: ShieldCheck },
  { label: "Real-time availability", icon: Radio },
]

type FieldShellProps = {
  id: string
  label: string
  icon: LucideIcon
  children: ReactNode
  className?: string
}

function FieldShell({
  id,
  label,
  icon: Icon,
  children,
  className,
}: FieldShellProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 transition-colors focus-within:bg-muted/60 focus-within:ring-2 focus-within:ring-ring/20 focus-within:ring-inset hover:bg-muted/50 sm:px-4",
        className
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <label
          htmlFor={id}
          className="block text-xs font-medium text-muted-foreground"
        >
          {label}
        </label>
        {children}
      </div>
    </div>
  )
}

function formatJourneyDate(value: string) {
  if (!value) return "Select date"

  const [year, month, day] = value.split("-").map(Number)
  if (!year || !month || !day) return "Select date"

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day))
}

function SwapButton({ onSwap }: { onSwap: () => void }) {
  return (
    <div className="relative flex items-center justify-center py-1 sm:px-1 sm:py-0">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border sm:hidden"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 hidden h-px -translate-y-1/2 bg-border sm:block"
      />
      <button
        type="button"
        onClick={onSwap}
        aria-label="Swap departure and arrival stations"
        className="group relative z-10 grid size-9 place-items-center rounded-full border border-border bg-card text-primary shadow-[0_4px_12px_-6px_rgba(15,23,42,0.35)] transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none active:scale-95"
      >
        <ArrowLeftRight className="size-4 transition-transform duration-300 motion-safe:group-hover:rotate-180" />
      </button>
    </div>
  )
}

function TrainWindowScene() {
  return (
    <svg
      viewBox="0 0 480 600"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FEF9C3" />
          <stop offset="0.4" stopColor="#FDE68A" />
          <stop offset="0.72" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="hero-river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#166534" />
          <stop offset="1" stopColor="#04220F" />
        </linearGradient>
        <radialGradient id="hero-sun-glow">
          <stop offset="0" stopColor="#FFFBEB" stopOpacity="0.9" />
          <stop offset="0.55" stopColor="#FDE68A" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="480" height="600" fill="url(#hero-sky)" />

      <circle cx="330" cy="190" r="120" fill="url(#hero-sun-glow)" />
      <circle cx="330" cy="190" r="42" fill="#FFFBEB" />

      <g
        stroke="#FFFBEB"
        strokeWidth="4"
        strokeLinecap="round"
        strokeOpacity="0.48"
      >
        <path d="M54 98h72" />
        <path d="M94 116h42" />
        <path d="M320 104h78" />
        <path d="M350 122h36" />
      </g>

      <g
        fill="none"
        stroke="#14532D"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.55"
      >
        <path d="M116 160q8-7 16 0q8-7 16 0" />
        <path d="M162 138q7-6 14 0q7-6 14 0" />
        <path d="M360 154q8-7 16 0q8-7 16 0" />
      </g>

      <path
        d="M0 362C72 312 132 324 192 352C262 384 332 322 402 332C440 338 462 352 480 350V600H0Z"
        fill="#166534"
        opacity="0.5"
      />
      <path
        d="M0 392C82 346 152 362 226 388C296 412 362 360 432 368C454 370 468 376 480 382V600H0Z"
        fill="#14532D"
      />

      <path
        d="M0 404C120 386 242 418 362 404C412 398 452 400 480 406V600H0Z"
        fill="url(#hero-river)"
      />

      <ellipse cx="330" cy="470" rx="58" ry="7" fill="#FDE68A" opacity="0.26" />
      <ellipse
        cx="330"
        cy="494"
        rx="88"
        ry="10"
        fill="#FDE68A"
        opacity="0.14"
      />
      <ellipse
        cx="330"
        cy="522"
        rx="120"
        ry="12"
        fill="#FDE68A"
        opacity="0.08"
      />

      <g fill="#04220F">
        <rect x="0" y="334" width="480" height="8" />
        <rect x="0" y="360" width="480" height="5" opacity="0.9" />
        <path
          d="M0 342L24 360L48 342L72 360L96 342L120 360L144 342L168 360L192 342L216 360L240 342L264 360L288 342L312 360L336 342L360 360L384 342L408 360L432 342L456 360L480 342"
          fill="none"
          stroke="#04220F"
          strokeWidth="3"
        />
        <path
          d="M0 360L24 342L48 360L72 342L96 360L120 342L144 360L168 342L192 360L216 342L240 360L264 342L288 360L312 342L336 360L360 342L384 360L408 342L432 360L456 342L480 360"
          fill="none"
          stroke="#04220F"
          strokeWidth="2"
          opacity="0.7"
        />
        <rect x="68" y="360" width="14" height="142" rx="2" />
        <rect x="234" y="360" width="14" height="152" rx="2" />
        <rect x="392" y="360" width="14" height="128" rx="2" />
      </g>

      <g className="train-arrive">
        <rect x="64" y="288" width="322" height="42" rx="10" fill="#071B0F" />
        <path
          d="M386 288h34c14 0 24 11 24 25v5c0 7-6 12-13 12h-45Z"
          fill="#071B0F"
        />
        <rect x="76" y="297" width="28" height="17" rx="4" fill="#FCD34D" />
        <rect x="112" y="297" width="34" height="17" rx="4" fill="#FCD34D" />
        <rect x="154" y="297" width="34" height="17" rx="4" fill="#FCD34D" />
        <rect x="196" y="297" width="34" height="17" rx="4" fill="#FCD34D" />
        <rect x="238" y="297" width="34" height="17" rx="4" fill="#FCD34D" />
        <rect x="280" y="297" width="34" height="17" rx="4" fill="#FCD34D" />
        <rect x="322" y="297" width="34" height="17" rx="4" fill="#FCD34D" />
        <rect x="364" y="297" width="42" height="17" rx="4" fill="#FCD34D" />
        <rect x="64" y="326" width="380" height="7" rx="3.5" fill="#04170A" />
        <circle cx="110" cy="335" r="6" fill="#04170A" />
        <circle cx="178" cy="335" r="6" fill="#04170A" />
        <circle cx="246" cy="335" r="6" fill="#04170A" />
        <circle cx="314" cy="335" r="6" fill="#04170A" />
        <circle cx="382" cy="335" r="6" fill="#04170A" />
        <circle cx="427" cy="311" r="4" fill="#FDE68A" />
      </g>

      <g
        fill="none"
        stroke="#04220F"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.9"
      >
        <path d="M28 600c0-22 4-42 12-58" />
        <path d="M42 600c-2-18 0-34 5-48" />
        <path d="M452 600c0-24-4-44-12-60" />
        <path d="M438 600c2-18 0-34-5-48" />
      </g>

      <path d="M0 600V520c22 8 38 30 48 80Z" fill="#04170A" />
      <path d="M480 600V508c-26 10-44 34-54 92Z" fill="#04170A" />
    </svg>
  )
}

function TicketPreview({ from, to }: { from: string; to: string }) {
  return (
    <div className="relative z-10 mx-1.5 -mt-5 rounded-2xl bg-white p-4 text-[#0f172a] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.55)] sm:mx-2">
      <span
        aria-hidden="true"
        className="absolute top-1/2 -left-2 size-4 -translate-y-1/2 rounded-full bg-brand-deep"
      />
      <span
        aria-hidden="true"
        className="absolute top-1/2 -right-2 size-4 -translate-y-1/2 rounded-full bg-brand-deep"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#64748b]">Your ticket</p>
          <p className="mt-0.5 truncate font-heading text-base leading-tight font-semibold sm:text-lg">
            {from || "From"} <span className="text-[#64748b]">→</span>{" "}
            {to || "To"}
          </p>
        </div>
        <span
          role="img"
          aria-label="Confirmed"
          title="Confirmed"
          className="grid size-7 shrink-0 place-items-center rounded-full bg-[#14532d]/10 text-[#14532d]"
        >
          <CircleCheck className="size-4" aria-hidden="true" />
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-4 border-t border-dashed border-[#e2e8f0] pt-3">
        <dl className="flex gap-5 text-[11px]">
          <div>
            <dt className="text-[#64748b]">Class</dt>
            <dd className="mt-0.5 font-semibold">Standard</dd>
          </div>
          <div>
            <dt className="text-[#64748b]">Coach</dt>
            <dd className="mt-0.5 font-semibold">C</dd>
          </div>
          <div>
            <dt className="text-[#64748b]">Seat</dt>
            <dd className="mt-0.5 font-semibold">24A</dd>
          </div>
        </dl>
        <div
          aria-hidden="true"
          className="ticket-barcode h-7 w-16 shrink-0 text-[#0f172a] opacity-70"
        />
      </div>
    </div>
  )
}

export default function Banner() {
  const [fromStation, setFromStation] = useState("Dhaka")
  const [toStation, setToStation] = useState("Chattogram")
  const [journeyDate, setJourneyDate] = useState("")

  const swapStations = () => {
    setFromStation(toStation)
    setToStation(fromStation)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
  }

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden pb-16 sm:pb-20 lg:pb-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14 lg:px-8 lg:pt-16">
        <div className="max-w-2xl min-w-0">
          <h1
            id="hero-heading"
            className="font-heading text-[clamp(2.35rem,5vw,4.2rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-balance text-foreground max-[359px]:text-[2rem]"
          >
            Your Journey, <span className="block">Just a Ticket Away.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-pretty text-muted-foreground sm:text-[1.0625rem] sm:leading-8">
            Book intercity trains on key routes across Bangladesh, compare
            classes and fares, and reserve your seat in one clear flow.
          </p>

          <form
            onSubmit={handleSubmit}
            aria-label="Search trains"
            className="relative mt-8 rounded-[1.4rem] border border-border bg-card p-2 shadow-[0_28px_80px_-48px_rgba(20,83,45,0.65)]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <FieldShell id="from-station" label="From" icon={MapPin}>
                <input
                  id="from-station"
                  name="from"
                  type="text"
                  list="station-options"
                  value={fromStation}
                  onChange={(event) => setFromStation(event.target.value)}
                  placeholder="Departure station"
                  autoComplete="off"
                  spellCheck={false}
                  className="mt-0.5 w-full truncate bg-transparent text-[15px] font-semibold text-foreground outline-none placeholder:font-medium placeholder:text-muted-foreground"
                />
              </FieldShell>

              <SwapButton onSwap={swapStations} />

              <FieldShell id="to-station" label="To" icon={MapPin}>
                <input
                  id="to-station"
                  name="to"
                  type="text"
                  list="station-options"
                  value={toStation}
                  onChange={(event) => setToStation(event.target.value)}
                  placeholder="Arrival station"
                  autoComplete="off"
                  spellCheck={false}
                  className="mt-0.5 w-full truncate bg-transparent text-[15px] font-semibold text-foreground outline-none placeholder:font-medium placeholder:text-muted-foreground"
                />
              </FieldShell>
            </div>

            <div className="mt-1 grid gap-1 border-t border-dashed border-border pt-1 sm:grid-cols-[1fr_auto] sm:items-center">
              <FieldShell
                id="journey-date"
                label="Journey date"
                icon={CalendarDays}
              >
                <div className="relative mt-0.5">
                  <span
                    className={cn(
                      "block truncate text-[15px]",
                      journeyDate
                        ? "font-semibold text-foreground"
                        : "font-medium text-muted-foreground"
                    )}
                  >
                    {formatJourneyDate(journeyDate)}
                  </span>
                  <input
                    id="journey-date"
                    name="date"
                    type="date"
                    value={journeyDate}
                    onChange={(event) => setJourneyDate(event.target.value)}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>
              </FieldShell>

              <div className="p-1 sm:pl-2">
                <Button
                  type="submit"
                  className="h-12 w-full gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[0_14px_30px_-18px_rgba(20,83,45,0.9)] hover:bg-primary/90 sm:h-13 sm:w-auto"
                >
                  <Search className="size-4" aria-hidden="true" />
                  Search trains
                </Button>
              </div>
            </div>

            <datalist id="station-options">
              {stations.map((station) => (
                <option key={station} value={station} />
              ))}
            </datalist>
          </form>

          <ul
            aria-label="Why book with Railway Express"
            className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3"
          >
            {trustItems.map(({ label, icon: Icon }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <Icon
                  className="size-4 shrink-0 text-primary"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto w-full max-w-[420px] min-w-0 lg:mx-0 lg:ml-auto">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-deep p-4 shadow-[0_46px_90px_-46px_rgba(11,46,27,0.8)] ring-1 ring-brand/25 sm:p-5">
            <div className="mb-4 flex items-center gap-3 px-1 text-[13px] font-medium text-white/70">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <span className="size-1.5 shrink-0 rounded-full bg-accent" />
                <span className="truncate">{fromStation || "From"}</span>
              </span>
              <span
                aria-hidden="true"
                className="relative flex flex-1 items-center"
              >
                <span className="h-px w-full bg-white/20" />
                <span className="absolute left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-accent" />
              </span>
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <span className="truncate">{toStation || "To"}</span>
                <span className="size-1.5 shrink-0 rounded-full bg-accent" />
              </span>
            </div>

            <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[1.4rem] border-[6px] border-white/10">
              <div className="aspect-[4/5]">
                <TrainWindowScene />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-deep/40 via-transparent to-transparent"
              />
            </div>

            <TicketPreview from={fromStation} to={toStation} />
          </div>
        </div>
      </div>
    </section>
  )
}
