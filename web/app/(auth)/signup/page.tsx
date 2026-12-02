import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { SignUpForm } from "@/components/auth/sign-up-form"
import { getSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Create account | Railway Express",
  description:
    "Create a Railway Express passenger account to book trains and keep your tickets in one place.",
}

export default async function SignUpPage() {
  const session = await getSession()

  if (session) {
    redirect("/dashboard")
  }

  return <SignUpForm />
}
