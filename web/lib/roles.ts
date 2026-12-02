export const DEFAULT_ROLE = "passenger"
export const ADMIN_ROLE = "admin"
export const OPERATOR_ROLE = "operator"

export const APP_ROLES = [DEFAULT_ROLE, OPERATOR_ROLE, ADMIN_ROLE] as const

export type AppRole = (typeof APP_ROLES)[number]

export const ROLE_LABELS: Record<AppRole, string> = {
  passenger: "Passenger",
  operator: "Operator",
  admin: "Admin",
}

export function isAppRole(value: unknown): value is AppRole {
  return typeof value === "string" && APP_ROLES.includes(value as AppRole)
}
