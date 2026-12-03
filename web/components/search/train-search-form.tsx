"use client"

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeftRight, CalendarDays, MapPin, Search } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const SEARCH_STATIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Cox's Bazar",
] as const

export type TrainSearchValues = {
  from: string
  to: string
  date: string
}

export const DEFAULT_TRAIN_SEARCH_VALUES: TrainSearchValues = {
  from: "Dhaka",
  to: "Chattogram",
  date: "",
}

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

const JOURNEY_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function normalizeJourneyDate(value: string | undefined) {
  if (!value || !JOURNEY_DATE_PATTERN.test(value)) return ""

  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(year, month - 1, day)
  const isValidDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day

  return isValidDate ? value : ""
}

function formatJourneyDate(value: string) {
  const normalized = normalizeJourneyDate(value)
  if (!normalized) return "Select date"

  const [year, month, day] = normalized.split("-").map(Number)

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

export function TrainSearchForm({
  className,
  onChange,
  initialValues,
}: {
  className?: string
  onChange?: (values: TrainSearchValues) => void
  initialValues?: Partial<TrainSearchValues>
}) {
  const router = useRouter()
  const formId = useId()
  const dateInputRef = useRef<HTMLInputElement>(null)
  const [values, setValues] = useState<TrainSearchValues>(() => ({
    ...DEFAULT_TRAIN_SEARCH_VALUES,
    ...initialValues,
    date: normalizeJourneyDate(
      initialValues?.date ?? DEFAULT_TRAIN_SEARCH_VALUES.date
    ),
  }))

  function update(nextValues: TrainSearchValues) {
    setValues(nextValues)
    onChange?.(nextValues)
  }

  function openJourneyDatePicker() {
    const input = dateInputRef.current
    if (!input) return

    try {
      if (typeof input.showPicker === "function") {
        input.showPicker()
        return
      }
    } catch {
      // Some browsers refuse to reopen the picker; focus the field instead.
    }

    input.focus()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const params = new URLSearchParams({
      from: values.from.trim(),
      to: values.to.trim(),
      date: values.date,
    })

    // Detailed search is not built yet. For now this only opens the page.
    router.push(`/search?${params.toString()}`)
  }

  const fromId = `${formId}-from`
  const toId = `${formId}-to`
  const dateId = `${formId}-date`
  const stationsId = `${formId}-stations`

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search trains"
      className={cn(
        "relative rounded-[1.4rem] border border-border bg-card p-2 shadow-[0_28px_80px_-48px_rgba(20,83,45,0.65)]",
        className
      )}
    >
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <FieldShell id={fromId} label="From" icon={MapPin}>
          <input
            id={fromId}
            name="from"
            type="text"
            list={stationsId}
            value={values.from}
            onChange={(event) =>
              update({ ...values, from: event.target.value })
            }
            placeholder="Departure station"
            autoComplete="off"
            spellCheck={false}
            className="mt-0.5 w-full truncate bg-transparent text-[15px] font-semibold text-foreground outline-none placeholder:font-medium placeholder:text-muted-foreground"
          />
        </FieldShell>

        <SwapButton
          onSwap={() => update({ ...values, from: values.to, to: values.from })}
        />

        <FieldShell id={toId} label="To" icon={MapPin}>
          <input
            id={toId}
            name="to"
            type="text"
            list={stationsId}
            value={values.to}
            onChange={(event) => update({ ...values, to: event.target.value })}
            placeholder="Arrival station"
            autoComplete="off"
            spellCheck={false}
            className="mt-0.5 w-full truncate bg-transparent text-[15px] font-semibold text-foreground outline-none placeholder:font-medium placeholder:text-muted-foreground"
          />
        </FieldShell>
      </div>

      <div className="mt-1 grid gap-1 border-t border-dashed border-border pt-1 sm:grid-cols-[1fr_auto] sm:items-center">
        <FieldShell id={dateId} label="Journey date" icon={CalendarDays}>
          <div className="relative mt-0.5">
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none block truncate text-[15px]",
                values.date
                  ? "font-semibold text-foreground"
                  : "font-medium text-muted-foreground"
              )}
            >
              {formatJourneyDate(values.date)}
            </span>
            <input
              ref={dateInputRef}
              id={dateId}
              name="date"
              type="date"
              value={values.date}
              onChange={(event) =>
                update({ ...values, date: event.target.value })
              }
              onClick={openJourneyDatePicker}
              onKeyDown={(event) => {
                if (event.key === " ") {
                  event.preventDefault()
                  openJourneyDatePicker()
                }
              }}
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

      <datalist id={stationsId}>
        {SEARCH_STATIONS.map((station) => (
          <option key={station} value={station} />
        ))}
      </datalist>
    </form>
  )
}
