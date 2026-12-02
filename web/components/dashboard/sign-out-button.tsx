"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, LogOut } from "lucide-react"
import type { VariantProps } from "class-variance-authority"

import { Button, buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

export function SignOutButton({
  className,
  variant = "outline",
}: {
  className?: string
  variant?: VariantProps<typeof buttonVariants>["variant"]
}) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)

  async function handleSignOut() {
    setIsPending(true)
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <Button
      type="button"
      variant={variant}
      disabled={isPending}
      onClick={handleSignOut}
      className={cn("h-8 gap-2 rounded-lg px-2.5 text-xs", className)}
    >
      {isPending ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <LogOut className="size-3.5" aria-hidden="true" />
      )}
      {isPending ? "Signing out..." : "Sign out"}
    </Button>
  )
}
