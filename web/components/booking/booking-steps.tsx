import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

const STEPS = ["Search", "Trip details", "Passengers", "Review", "Payment"]

/** Small progress line shown on the trip, passenger, review, and payment pages. */
export function BookingSteps({ current }: { current: number }) {
  return (
    <nav aria-label="Booking steps">
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
        {STEPS.map((label, index) => {
          const step = index + 1
          const isDone = step < current
          const isCurrent = step === current

          return (
            <li key={label} className="flex items-center gap-2">
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold",
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground"
                    : isDone
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground"
                )}
              >
                {isDone ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  step
                )}
              </span>
              <span
                className={cn(
                  "font-medium",
                  isCurrent ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {label}
              </span>
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden h-px w-6 bg-border sm:block"
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
