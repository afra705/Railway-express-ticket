import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { SignInForm } from "@/components/auth/sign-in-form"
import { getSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Sign in | Railway Express",
  description:
    "Sign in to your Railway Express account to manage bookings and tickets.",
}

export default async function LoginPage() {
  const session = await getSession()

  if (session) {
    redirect("/dashboard")
  }

  return <SignInForm />
}
