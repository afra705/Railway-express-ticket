import type { LucideIcon } from "lucide-react"
import {
  CalendarDays,
  ClipboardCheck,
  LayoutGrid,
  MapPin,
  Search,
  Ticket,
  TrainFront,
  UserRound,
  Users,
} from "lucide-react"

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
}

/**
 * Dashboard navigation. Today every signed-in account sees every link.
 * Once FR-ACC-3 role gating lands, add a `roles` field per item and filter
 * here rather than hiding links ad hoc inside components.
 */
export const DASHBOARD_NAV: DashboardNavGroup[] = [
  {
    label: "Administration",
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
        label: "Bookings",
        href: "/dashboard/bookings",
        icon: Ticket,
        highlightIcon: true,
      },
    ],
  },
  {
    label: "Operations",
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
      { label: "Profile", href: "/dashboard/profile", icon: UserRound },
    ],
  },
]

export const DASHBOARD_SEARCH_NAV: DashboardNavItem = {
  label: "Search trains",
  href: "/dashboard/search",
  icon: Search,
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
