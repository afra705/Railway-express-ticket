"use client"

import {
  useCallback,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react"
import {
  CheckCircle2,
  CircleAlert,
  Loader2,
  RotateCcw,
  TrainFront,
} from "lucide-react"

import {
  createTrain,
  listTrains,
  TrainApiError,
  type TrainClassKey,
  type TrainRecord,
} from "@/app/all-api/train"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

const TRAIN_CLASSES: Array<{
  key: TrainClassKey
  label: string
  strategy: string
  description: string
}> = [
  {
    key: "economy",
    label: "Economy",
    strategy: "Capacity-level",
    description: "Tickets are counted. Passengers do not pick a seat number.",
  },
  {
    key: "standard",
    label: "Standard",
    strategy: "Seat-level",
    description: "Passengers choose an individual seat number.",
  },
  {
    key: "premium",
    label: "Premium",
    strategy: "Seat-level",
    description: "Passengers choose an individual seat number.",
  },
]

const CLASS_LABELS: Record<TrainClassKey, string> = {
  economy: "Economy",
  standard: "Standard",
  premium: "Premium",
}

type ClassValues = {
  seatCount: string
  baseFare: string
  perKmRate: string
}

type FormValues = {
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  classes: Record<TrainClassKey, ClassValues>
}

type Status = {
  tone: "success" | "error"
  message: string
}

const savedAtFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
})

function createEmptyForm(): FormValues {
  return {
    name: "",
    number: "",
    origin: "",
    destination: "",
    departureTime: "",
    arrivalTime: "",
    classes: {
      economy: { seatCount: "", baseFare: "", perKmRate: "" },
      standard: { seatCount: "", baseFare: "", perKmRate: "" },
      premium: { seatCount: "", baseFare: "", perKmRate: "" },
    },
  }
}

/** Client-side checks so obvious mistakes are caught before the request. */
function validate(values: FormValues) {
  const errors: Record<string, string> = {}

  if (!values.name.trim()) errors.name = "Enter the train name."
  if (!values.number.trim()) errors.number = "Enter the train number."
  if (!values.origin.trim()) errors.origin = "Enter the origin station."
  if (!values.destination.trim()) {
    errors.destination = "Enter the destination station."
  }

  if (!TIME_PATTERN.test(values.departureTime)) {
    errors.departureTime = "Enter a departure time, for example 07:30."
  }

  if (!TIME_PATTERN.test(values.arrivalTime)) {
    errors.arrivalTime = "Enter an arrival time, for example 11:45."
  }

  for (const trainClass of TRAIN_CLASSES) {
    const classValues = values.classes[trainClass.key]
    const seatCount = Number(classValues.seatCount)
    const baseFare = Number(classValues.baseFare)
    const perKmRate = Number(classValues.perKmRate)

    if (
      !classValues.seatCount.trim() ||
      !Number.isInteger(seatCount) ||
      seatCount < 1 ||
      seatCount > 100
    ) {
      errors[`classes.${trainClass.key}.seatCount`] =
        "Use a whole number from 1 to 100."
    }

    if (
      !classValues.baseFare.trim() ||
      !Number.isFinite(baseFare) ||
      baseFare < 0
    ) {
      errors[`classes.${trainClass.key}.baseFare`] =
        "Enter a base fare of 0 or more."
    }

    if (
      !classValues.perKmRate.trim() ||
      !Number.isFinite(perKmRate) ||
      perKmRate < 0
    ) {
      errors[`classes.${trainClass.key}.perKmRate`] =
        "Enter a per-km rate of 0 or more."
    }
  }

  return errors
}

function fieldId(name: string) {
  return `train-${name}`
}

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  ...inputProps
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  hint?: string
} & Omit<ComponentProps<typeof Input>, "id" | "value" | "onChange">) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

function FieldGroup({
  title,
  description,
  badge,
  children,
}: {
  title: string
  description: string
  badge?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-background/60 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-base font-semibold text-foreground">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
        {badge}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}

export function TrainForm({
  initialTrains,
  initialError,
}: {
  initialTrains: TrainRecord[]
  initialError: string | null
}) {
  const [values, setValues] = useState<FormValues>(createEmptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [trains, setTrains] = useState<TrainRecord[]>(initialTrains)
  const [trainsError, setTrainsError] = useState<string | null>(initialError)

  const loadTrains = useCallback(async () => {
    try {
      const response = await listTrains()
      setTrains(response.data)
      setTrainsError(null)
    } catch (error) {
      setTrainsError(
        error instanceof Error ? error.message : "Could not load saved trains."
      )
    }
  }, [])

  function setField(field: keyof Omit<FormValues, "classes">, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function setClassField(
    classKey: TrainClassKey,
    field: keyof ClassValues,
    value: string
  ) {
    setValues((current) => ({
      ...current,
      classes: {
        ...current.classes,
        [classKey]: {
          ...current.classes[classKey],
          [field]: value,
        },
      },
    }))

    const errorKey = `classes.${classKey}.${field}`

    setErrors((current) => {
      if (!current[errorKey]) return current
      const next = { ...current }
      delete next[errorKey]
      return next
    })
  }

  function handleReset() {
    setValues(createEmptyForm())
    setErrors({})
    setStatus(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(values)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus({
        tone: "error",
        message: "Check the highlighted fields before submitting.",
      })
      return
    }

    setErrors({})
    setStatus(null)
    setIsSubmitting(true)

    try {
      const response = await createTrain({
        name: values.name.trim(),
        number: values.number.trim(),
        origin: values.origin.trim(),
        destination: values.destination.trim(),
        departureTime: values.departureTime,
        arrivalTime: values.arrivalTime,
        classes: TRAIN_CLASSES.map((trainClass) => ({
          class: trainClass.key,
          seatCount: Number(values.classes[trainClass.key].seatCount),
          baseFare: Number(values.classes[trainClass.key].baseFare),
          perKmRate: Number(values.classes[trainClass.key].perKmRate),
        })),
      })

      setValues(createEmptyForm())
      setStatus({ tone: "success", message: response.message })
      await loadTrains()
    } catch (error) {
      if (error instanceof TrainApiError) {
        setErrors(error.errors)
        setStatus({ tone: "error", message: error.message })
      } else {
        setStatus({
          tone: "error",
          message: "The train details could not be saved. Please try again.",
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-7">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Operator workspace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
          Add a train
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Record the train, its route, and the seat count and fare for each
          approved travel class.
        </p>
      </header>

      {status && (
        <div
          role={status.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm text-foreground",
            status.tone === "success"
              ? "border-primary/25 bg-primary/10"
              : "border-destructive/25 bg-destructive/10"
          )}
        >
          {status.tone === "success" ? (
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
          ) : (
            <CircleAlert
              className="mt-0.5 size-4 shrink-0 text-destructive"
              aria-hidden="true"
            />
          )}
          <p>{status.message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle>Train details</CardTitle>
            <CardDescription>
              Identify the train and the two ends of its route.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <TextField
              id={fieldId("name")}
              label="Train name"
              value={values.name}
              onChange={(value) => setField("name", value)}
              error={errors.name}
              placeholder="e.g. Subarna Express"
              autoComplete="off"
            />
            <TextField
              id={fieldId("number")}
              label="Train number"
              value={values.number}
              onChange={(value) => setField("number", value)}
              error={errors.number}
              placeholder="e.g. 701"
              autoComplete="off"
            />
            <TextField
              id={fieldId("origin")}
              label="Origin station"
              value={values.origin}
              onChange={(value) => setField("origin", value)}
              error={errors.origin}
              placeholder="e.g. Dhaka"
              autoComplete="off"
            />
            <TextField
              id={fieldId("destination")}
              label="Destination station"
              value={values.destination}
              onChange={(value) => setField("destination", value)}
              error={errors.destination}
              placeholder="e.g. Chattogram"
              autoComplete="off"
            />
            <TextField
              id={fieldId("departure")}
              label="Departure time"
              type="time"
              value={values.departureTime}
              onChange={(value) => setField("departureTime", value)}
              error={errors.departureTime}
              hint="Asia/Dhaka time (NFR-6)."
            />
            <TextField
              id={fieldId("arrival")}
              label="Arrival time"
              type="time"
              value={values.arrivalTime}
              onChange={(value) => setField("arrivalTime", value)}
              error={errors.arrivalTime}
              hint="Asia/Dhaka time (NFR-6)."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle>Classes, fares, and seats</CardTitle>
            <CardDescription>
              Every approved class has its own seat count and fare. Seat counts
              are capped at 100 (FR-INV-2).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {TRAIN_CLASSES.map((trainClass) => {
              const classValues = values.classes[trainClass.key]
              const seatCountError =
                errors[`classes.${trainClass.key}.seatCount`]
              const baseFareError = errors[`classes.${trainClass.key}.baseFare`]
              const perKmRateError =
                errors[`classes.${trainClass.key}.perKmRate`]

              return (
                <FieldGroup
                  key={trainClass.key}
                  title={trainClass.label}
                  description={trainClass.description}
                  badge={
                    <Badge variant="secondary">{trainClass.strategy}</Badge>
                  }
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <TextField
                      id={fieldId(`${trainClass.key}-seats`)}
                      label="Seat count"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={100}
                      step={1}
                      value={classValues.seatCount}
                      onChange={(value) =>
                        setClassField(trainClass.key, "seatCount", value)
                      }
                      error={seatCountError}
                      hint="1–100 seats."
                    />
                    <TextField
                      id={fieldId(`${trainClass.key}-base-fare`)}
                      label="Base fare (BDT)"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.01"
                      value={classValues.baseFare}
                      onChange={(value) =>
                        setClassField(trainClass.key, "baseFare", value)
                      }
                      error={baseFareError}
                      hint="Fixed part of the fare (FR-FAR-1)."
                    />
                    <TextField
                      id={fieldId(`${trainClass.key}-per-km`)}
                      label="Per-km rate (BDT)"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.01"
                      value={classValues.perKmRate}
                      onChange={(value) =>
                        setClassField(trainClass.key, "perKmRate", value)
                      }
                      error={perKmRateError}
                      hint="Added per kilometre travelled (FR-FAR-1)."
                    />
                  </div>
                </FieldGroup>
              )
            })}
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted-foreground">
            All fields are required. Seat counts are capped at 100 per class.
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={isSubmitting}
              className="h-10 gap-1.5 px-3.5"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 gap-1.5 px-4"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <TrainFront className="size-4" aria-hidden="true" />
              )}
              {isSubmitting ? "Saving..." : "Save train"}
            </Button>
          </div>
        </div>
      </form>

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle>Saved trains</CardTitle>
          <CardDescription>
            {trains.length} {trains.length === 1 ? "train" : "trains"} on record.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {trainsError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>{trainsError}</p>
            </div>
          ) : trains.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">
              No trains have been saved yet. Use the form above to add the
              first one.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {trains.map((train) => (
                <li
                  key={train.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">
                      {train.name}{" "}
                      <span className="text-sm font-normal text-muted-foreground">
                        #{train.number}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {train.origin} to {train.destination} ·{" "}
                      {train.departureTime}–{train.arrivalTime} · added{" "}
                      {savedAtFormatter.format(new Date(train.createdAt))}
                    </p>
                  </div>

                  {train.classes.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No classes recorded
                    </p>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {train.classes.map((trainClass) => (
                        <li key={trainClass.class}>
                          <Badge variant="secondary">
                            {CLASS_LABELS[trainClass.class]} ·{" "}
                            {trainClass.seatCount} seats
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
