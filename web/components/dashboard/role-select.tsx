"use client"

import { useActionState, useState } from "react"
import { Check, Loader2 } from "lucide-react"

import {
  updateUserRole,
  type RoleUpdateState,
} from "@/app/dashboard/users/actions"
import { Button } from "@/components/ui/button"
import { APP_ROLES, ROLE_LABELS, type AppRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

export function RoleSelect({
  userId,
  userName,
  currentRole,
}: {
  userId: string
  userName: string
  currentRole: AppRole
}) {
  const [state, formAction, isPending] = useActionState<
    RoleUpdateState,
    FormData
  >(updateUserRole, null)
  const [role, setRole] = useState<AppRole>(currentRole)

  const isDirty = role !== currentRole
  const selectId = `role-${userId}`
  const statusId = `role-status-${userId}`

  return (
    <form action={formAction} className="flex flex-col items-end gap-1.5">
      <input type="hidden" name="userId" value={userId} />

      <div className="flex items-center gap-2">
        <label htmlFor={selectId} className="sr-only">
          Role for {userName}
        </label>
        <select
          id={selectId}
          name="role"
          value={role}
          onChange={(event) => setRole(event.target.value as AppRole)}
          aria-describedby={state ? statusId : undefined}
          className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
        >
          {APP_ROLES.map((option) => (
            <option key={option} value={option}>
              {ROLE_LABELS[option]}
            </option>
          ))}
        </select>

        <Button
          type="submit"
          variant="outline"
          size="sm"
          disabled={isPending || !isDirty}
          className="h-9 gap-1.5 rounded-lg px-2.5 text-xs"
        >
          {isPending ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="size-3.5" aria-hidden="true" />
          )}
          Save
        </Button>
      </div>

      {state && (
        <p
          id={statusId}
          role="status"
          className={cn(
            "max-w-56 text-right text-xs",
            state.ok ? "text-primary" : "text-destructive"
          )}
        >
          {state.message}
        </p>
      )}
    </form>
  )
}
