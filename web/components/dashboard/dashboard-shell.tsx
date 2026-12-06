"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, ShieldCheck, TrainFront, X } from "lucide-react"

import { SignOutButton } from "@/components/dashboard/sign-out-button"
import {
  DASHBOARD_SEARCH_NAV,
  getActiveNavItem,
  getVisibleNavGroups,
  isNavItemActive,
  type DashboardNavItem,
} from "@/components/dashboard/nav"
import { getInitials } from "@/lib/initials"
import { ROLE_LABELS, type AppRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

type DashboardUser = {
  name: string
  email: string
  role: AppRole
}

function NavRow({
  item,
  pathname,
  onNavigate,
}: {
  item: DashboardNavItem
  pathname: string
  onNavigate?: () => void
}) {
  const isActive = isNavItemActive(item, pathname)
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 px-4 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
        isActive
          ? "bg-primary/10 font-medium text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon
        className={cn(
          "size-[18px] shrink-0",
          isActive
            ? "text-primary"
            : item.highlightIcon
              ? "text-primary"
              : "text-muted-foreground/80 transition-colors group-hover:text-foreground"
        )}
        strokeWidth={2}
        aria-hidden="true"
      />
      <span className="truncate">{item.label}</span>
    </Link>
  )
}

function SidebarContent({
  user,
  pathname,
  onNavigate,
  closeButtonRef,
}: {
  user: DashboardUser
  pathname: string
  onNavigate?: () => void
  closeButtonRef?: RefObject<HTMLButtonElement | null>
}) {
  const initials = getInitials(user.name, user.email)
  const displayName = user.name.trim() || "Traveller"
  const navGroups = getVisibleNavGroups(user.role)

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex items-center gap-2 px-4 pt-6 pb-4">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          <span className="relative grid size-10 shrink-0 place-items-center rounded-[0.8rem] bg-primary text-primary-foreground shadow-[0_10px_24px_-14px_rgba(20,83,45,0.9)]">
            <TrainFront
              className="size-5"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-heading text-lg leading-tight font-semibold tracking-[-0.02em] text-foreground">
              Railway Express
            </span>
            <span className="block text-[11px] text-muted-foreground">
              Travel &amp; operations
            </span>
          </span>
        </Link>

        {closeButtonRef && (
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation"
            className="ml-auto grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav
        aria-label="Dashboard"
        className="min-h-0 flex-1 overflow-y-auto pb-2"
      >
        {navGroups.map((group) => (
          <div key={group.label} className="mt-5 first:mt-1">
            <h2 className="px-4 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {group.label}
            </h2>

            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  <NavRow
                    item={item}
                    pathname={pathname}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-border py-2">
        <NavRow
          item={DASHBOARD_SEARCH_NAV}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      </div>

      <div className="border-t border-border p-3">
        <div className="rounded-lg border border-border bg-muted/40 p-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
            >
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
              <ShieldCheck className="size-3" aria-hidden="true" />
              {ROLE_LABELS[user.role]}
            </span>
            <SignOutButton
              variant="ghost"
              className="text-muted-foreground hover:bg-muted hover:text-foreground"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const activeItem = getActiveNavItem(pathname)

  function closeMenu() {
    setIsMenuOpen(false)
    requestAnimationFrame(() => menuButtonRef.current?.focus())
  }

  useEffect(() => {
    if (!isMenuOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false)
        requestAnimationFrame(() => menuButtonRef.current?.focus())
      }
    }

    function handleResize() {
      if (window.innerWidth >= 1024) setIsMenuOpen(false)
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("resize", handleResize)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("resize", handleResize)
    }
  }, [isMenuOpen])

  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17.5rem] border-r border-border bg-card lg:block">
        <SidebarContent user={user} pathname={pathname} />
      </aside>

      <div className="lg:pl-[17.5rem]" inert={isMenuOpen}>
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open navigation"
              aria-expanded={isMenuOpen}
              aria-controls="dashboard-mobile-nav"
              className="grid size-9 place-items-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none lg:hidden"
            >
              <Menu className="size-4" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Dashboard
              </p>
              <p className="truncate text-sm font-semibold text-foreground">
                {activeItem?.label ?? "Overview"}
              </p>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Link
                href="/"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:inline-flex"
              >
                Back to site
              </Link>
              <Link
                href="/dashboard/search"
                className="inline-flex h-9 items-center rounded-lg bg-accent px-3.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                Book a ticket
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </main>

        <footer className="mx-auto w-full max-w-6xl px-4 pb-10 text-xs text-muted-foreground sm:px-6 lg:px-8">
          An independent booking concept, not affiliated with Bangladesh
          Railway.
        </footer>
      </div>

      {isMenuOpen && (
        <div className="lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={closeMenu}
            className="fixed inset-0 z-40 cursor-default bg-black/40 backdrop-blur-sm"
          />
          <aside
            id="dashboard-mobile-nav"
            aria-label="Dashboard navigation"
            className="fixed inset-y-0 left-0 z-50 w-[17.5rem] animate-in border-r border-border bg-card shadow-2xl duration-200 fade-in slide-in-from-left-4"
          >
            <SidebarContent
              user={user}
              pathname={pathname}
              onNavigate={closeMenu}
              closeButtonRef={closeButtonRef}
            />
          </aside>
        </div>
      )}
    </div>
  )
}
