"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CircleAlert, Loader2 } from "lucide-react"

import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"

function getSignUpErrorMessage(message?: string) {
  if (!message) {
    return "We could not create your account. Please try again."
  }

  if (/already exists/i.test(message)) {
    return "An account with this email already exists. Try signing in instead."
  }

  if (/invalid email/i.test(message)) {
    return "Enter a valid email address."
  }

  return message
}

export function SignUpForm() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError("Use at least 8 characters for your password.")
      return
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match. Please check and try again.")
      return
    }

    setIsPending(true)

    const { error: authError } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    })

    if (authError) {
      setIsPending(false)
      setError(getSignUpErrorMessage(authError.message))
      return
    }

    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-primary uppercase">
          Join Railway Express
        </p>
        <h1 className="mt-2 font-heading text-[2.15rem] leading-tight font-semibold tracking-[-0.03em] text-foreground">
          Create your passenger account
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          One account for your tickets, passengers, and every journey ahead.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
          >
            <CircleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>{error}</p>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="name" className="text-sm font-medium text-foreground">
            Full name
          </label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="text-sm font-medium text-foreground"
          >
            Email address
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="phone"
            className="text-sm font-medium text-foreground"
          >
            Phone number
          </label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="Your phone number"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
          />
          <p className="text-xs text-muted-foreground">
            Used only for your bookings and travel updates.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="text-sm font-medium text-foreground"
          >
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <p className="text-xs text-muted-foreground">
            At least 8 characters.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="confirm-password"
            className="text-sm font-medium text-foreground"
          >
            Confirm password
          </label>
          <PasswordInput
            id="confirm-password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your password"
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="h-11 w-full gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-[0_14px_30px_-18px_rgba(20,83,45,0.9)] hover:bg-primary/90"
        >
          {isPending && (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          )}
          {isPending ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
