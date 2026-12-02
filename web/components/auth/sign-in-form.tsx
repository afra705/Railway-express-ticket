"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CircleAlert, Loader2 } from "lucide-react"

import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"

export function SignInForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsPending(true)

    const { error: authError } = await authClient.signIn.email({
      email: email.trim(),
      password,
      rememberMe,
    })

    if (authError) {
      setIsPending(false)
      setError(
        authError.status === 401
          ? "The email or password is incorrect. Please try again."
          : (authError.message ?? "We could not sign you in. Please try again.")
      )
      return
    }

    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-primary uppercase">
          Welcome back
        </p>
        <h1 className="mt-2 font-heading text-[2.15rem] leading-tight font-semibold tracking-[-0.03em] text-foreground">
          Sign in to your account
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Pick up where you left off and keep your journeys moving.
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
            htmlFor="password"
            className="text-sm font-medium text-foreground"
          >
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="size-4 rounded border-input accent-[var(--primary)]"
            />
            Keep me signed in
          </label>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="h-11 w-full gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-[0_14px_30px_-18px_rgba(20,83,45,0.9)] hover:bg-primary/90"
        >
          {isPending && (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          )}
          {isPending ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-muted-foreground">
        New to Railway Express?{" "}
        <Link
          href="/signup"
          className="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
