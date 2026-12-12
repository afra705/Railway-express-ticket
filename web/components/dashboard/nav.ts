import type { LucideIcon } from "lucide-react"
import {
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  LayoutGrid,
  MapPin,
  Search,
  Sparkles,
  Ticket,
  TrainFront,
  UserRound,
  Users,
} from "lucide-react"

import {
  ADMIN_ROLE,
  OPERATOR_ROLE,
  type AppRole,
} from "@/lib/roles"

export type DashboardNavItem = {
  label: string
  href: string
  icon: LucideIcon
  exact?: boolean
  /** Keep the icon in the brand green when the row is not active. */
  highlightIcon?: boolean
}

export type DashboardNavGroup = {
  label: string
  items: DashboardNavItem[]
  /** Omit to show the group to every role. */
  roles?: AppRole[]
}

/**
 * Dashboard navigation, grouped by role surface (FR-ACC-3). Filter with
 * `getVisibleNavGroups` rather than hiding links ad hoc inside components.
 */
export const DASHBOARD_NAV: DashboardNavGroup[] = [
  {
    label: "Administration",
    roles: [ADMIN_ROLE],
    items: [
      {
        label: "Overview",
        href: "/dashboard",
        icon: LayoutGrid,
        exact: true,
      },
      {
        label: "Train approvals",
        href: "/dashboard/approvals",
        icon: ClipboardCheck,
      },
      { label: "Stations", href: "/dashboard/stations", icon: MapPin },
      { label: "Users", href: "/dashboard/users", icon: Users },
      {
        label: "Payments",
        href: "/dashboard/payments",
        icon: CreditCard,
      },
      {
        label: "Bookings",
        href: "/dashboard/bookings",
        icon: Ticket,
        highlightIcon: true,
      },
    ],
  },
  {
    label: "Operations",
    roles: [OPERATOR_ROLE, ADMIN_ROLE],
    items: [
      {
        label: "Dashboard",
        href: "/dashboard/operations",
        icon: LayoutGrid,
        exact: true,
      },
      { label: "My trains", href: "/dashboard/trains", icon: TrainFront },
      { label: "My trips", href: "/dashboard/trips", icon: CalendarDays },
    ],
  },
  {
    label: "Your travel",
    items: [
      {
        label: "My bookings",
        href: "/dashboard/my-bookings",
        icon: Ticket,
        highlightIcon: true,
      },
      {
        label: "Assistant",
        href: "/dashboard/assistant",
        icon: Sparkles,
      },
      { label: "Profile", href: "/dashboard/profile", icon: UserRound },
    ],
  },
]

export const DASHBOARD_SEARCH_NAV: DashboardNavItem = {
  label: "Search trains",
  href: "/dashboard/search",
  icon: Search,
}

export function getVisibleNavGroups(role: AppRole) {
  return DASHBOARD_NAV.filter(
    (group) => !group.roles || group.roles.includes(role)
  )
}

export function isNavItemActive(item: DashboardNavItem, pathname: string) {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export function getActiveNavItem(pathname: string) {
  return [
    ...DASHBOARD_NAV.flatMap((group) => group.items),
    DASHBOARD_SEARCH_NAV,
  ]
    .filter((item) => isNavItemActive(item, pathname))
    .sort((a, b) => b.href.length - a.href.length)[0]
}
