"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Mail, Phone, UserRound } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { BookingSteps } from "@/components/booking/booking-steps"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  emptyPassenger,
  getPassengerCount,
  saveBookingDraft,
  useBookingDraft,
  type BookingContact,
  type BookingDraft,
  type BookingPassenger,
} from "@/lib/booking-draft"
import { formatJourneyDate } from "@/lib/datetime"
import { formatTaka, TRAIN_CLASS_LABELS } from "@/lib/train-fare"

const GENDERS: Array<{ value: BookingPassenger["gender"]; label: string }> = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
]

function EmptyState() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          No trip selected
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Start by searching for a train and choosing your seats.
        </p>
        <Link
          href="/search"
          className="mt-5 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Search trains
        </Link>
      </div>
    </main>
  )
}

export function PassengersForm() {
  const draft = useBookingDraft()

  if (!draft || getPassengerCount(draft) === 0) {
    return <EmptyState />
  }

  return <PassengersFormBody draft={draft} />
}

function PassengersFormBody({ draft }: { draft: BookingDraft }) {
  const router = useRouter()
  const { data: session } = authClient.useSession()

  const passengerCount = getPassengerCount(draft)

  const [passengers, setPassengers] = useState<BookingPassenger[]>(() =>
    draft.passengers.length === passengerCount
      ? draft.passengers
      : Array.from({ length: passengerCount }, emptyPassenger)
  )
  const [contact, setContact] = useState<BookingContact>(draft.contact)
  const [contactTouched, setContactTouched] = useState(false)

  // Prefill the contact details from the signed-in account (FR-ACC-5) until
  // the passenger edits the fields themselves.
  const displayedContact: BookingContact = contactTouched
    ? contact
    : {
        email: contact.email || session?.user.email || "",
        phone: contact.phone || session?.user.phone || "",
      }

  function updatePassenger(index: number, patch: Partial<BookingPassenger>) {
    setPassengers((current) =>
      current.map((passenger, itemIndex) =>
        itemIndex === index ? { ...passenger, ...patch } : passenger
      )
    )
  }

  function updateContact(patch: Partial<BookingContact>) {
    setContactTouched(true)
    setContact({ ...displayedContact, ...patch })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    saveBookingDraft({
      ...draft,
      passengers,
      contact: displayedContact,
    })

    router.push("/booking/review")
  }

  const total = draft.farePerPassenger * passengerCount

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <BookingSteps current={3} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
              Passenger details
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              We will send the ticket and journey updates to these details.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="contact-email">
                  <Mail
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  Email
                </Label>
                <Input
                  id="contact-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={displayedContact.email}
                  onChange={(event) =>
                    updateContact({ email: event.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-phone">
                  <Phone
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  Phone
                </Label>
                <Input
                  id="contact-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  value={displayedContact.phone}
                  onChange={(event) =>
                    updateContact({ phone: event.target.value })
                  }
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-xl font-semibold text-foreground">
                Who&apos;s travelling?
              </h2>
              <span className="text-xs text-muted-foreground">
                {passengerCount === 1
                  ? "1 passenger"
                  : `${passengerCount} passengers`}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              One passenger per selected seat or ticket.
            </p>

            <div className="mt-4 space-y-4">
              {passengers.map((passenger, index) => (
                <fieldset
                  key={index}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <legend className="flex items-center gap-2 px-1 text-sm font-medium text-foreground">
                    <UserRound
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                    Passenger {index + 1}
                    {index === 0 && (
                      <span className="text-xs font-normal text-muted-foreground">
                        (lead passenger)
                      </span>
                    )}
                  </legend>

                  <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_100px_140px]">
                    <div className="space-y-1.5">
                      <Label htmlFor={`passenger-${index}-name`}>
                        Full name
                      </Label>
                      <Input
                        id={`passenger-${index}-name`}
                        required
                        autoComplete={index === 0 ? "name" : "off"}
                        placeholder="Full name"
                        value={passenger.name}
                        onChange={(event) =>
                          updatePassenger(index, { name: event.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor={`passenger-${index}-age`}>Age</Label>
                      <Input
                        id={`passenger-${index}-age`}
                        type="number"
                        required
                        min={1}
                        max={120}
                        inputMode="numeric"
                        placeholder="Age"
                        value={passenger.age}
                        onChange={(event) =>
                          updatePassenger(index, { age: event.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor={`passenger-${index}-gender`}>
                        Gender
                      </Label>
                      <select
                        id={`passenger-${index}-gender`}
                        required
                        value={passenger.gender}
                        onChange={(event) =>
                          updatePassenger(index, {
                            gender: event.target
                              .value as BookingPassenger["gender"],
                          })
                        }
                        className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
                      >
                        <option value="" disabled>
                          Select
                        </option>
                        {GENDERS.map((gender) => (
                          <option key={gender.value} value={gender.value}>
                            {gender.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </fieldset>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/trips/${encodeURIComponent(draft.trainId)}?from=${encodeURIComponent(
                draft.from
              )}&to=${encodeURIComponent(draft.to)}&date=${encodeURIComponent(
                draft.date
              )}`}
              className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Back to seats
            </Link>

            <Button type="submit" size="lg" className="h-11 px-5">
              Continue to review
            </Button>
          </div>
        </form>

        <Card className="lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle>Trip summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="font-medium text-foreground">{draft.trainName}</p>
              <p className="text-xs text-muted-foreground">
                #{draft.trainNumber} · {draft.from} to {draft.to}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Date</span>
              <span className="font-medium text-foreground">
                {formatJourneyDate(draft.date)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Class</span>
              <span className="font-medium text-foreground">
                {TRAIN_CLASS_LABELS[draft.classKey]}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">
                {draft.seatNumbers.length > 0 ? "Seats" : "Tickets"}
              </span>
              <span className="text-right font-medium text-foreground">
                {draft.seatNumbers.length > 0
                  ? draft.seatNumbers.join(", ")
                  : draft.quantity}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
              <span className="font-semibold text-foreground">Total</span>
              <span className="font-heading text-lg font-semibold text-foreground">
                {formatTaka(total)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
