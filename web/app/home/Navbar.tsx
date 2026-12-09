"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Menu, TrainFront, X } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const navLinks = [
  { label: "Home", href: "/", active: true },
  { label: "Search trains", href: "/search" },
  { label: "Routes", href: "/routes" },
  { label: "About us", href: "/about" },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const { data: session } = authClient.useSession()

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 8)

    updateScrollState()
    window.addEventListener("scroll", updateScrollState, { passive: true })

    return () => window.removeEventListener("scroll", updateScrollState)
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }

    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsOpen(false)
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("resize", handleResize)
    }
  }, [isOpen])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300",
        isScrolled
          ? "border-border bg-background/90 shadow-[0_16px_40px_-32px_rgba(15,23,42,0.45)]"
          : "border-transparent bg-background/75"
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          <span className="relative grid size-10 place-items-center rounded-[0.8rem] bg-brand text-white shadow-[0_10px_24px_-12px_rgba(20,83,45,0.8)] transition-transform duration-300 motion-safe:group-hover:-rotate-3">
            <TrainFront
              className="size-5"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 size-2.5 rounded-full border-2 border-background bg-accent"
            />
          </span>
          <span className="font-heading text-[1.35rem] leading-none font-semibold tracking-[-0.02em] text-foreground">
            Railway Express
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden flex-1 items-center justify-center gap-1 lg:flex lg:gap-2"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.active ? "page" : undefined}
              className={cn(
                "group relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                link.active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {link.label}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent transition-transform duration-300",
                  link.active
                    ? "scale-x-100"
                    : "scale-x-0 group-hover:scale-x-100"
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <Link
            href={session ? "/dashboard" : "/login"}
            className={cn(
              buttonVariants({
                variant: "ghost",
                size: "lg",
                className:
                  "h-10 rounded-lg px-3.5 text-sm font-medium text-muted-foreground hover:text-foreground",
              })
            )}
          >
            {session ? "Dashboard" : "Log in"}
          </Link>
          <Link
            href="/search"
            className={cn(
              buttonVariants({
                size: "lg",
                className:
                  "h-10 gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground shadow-[0_12px_28px_-16px_rgba(245,158,11,0.9)] hover:bg-accent/90",
              })
            )}
          >
            Book ticket
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          className="ml-auto grid size-10 place-items-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none lg:hidden"
        >
          {isOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {isOpen && (
        <div
          id="mobile-navigation"
          className="animate-in border-t border-border bg-background/95 backdrop-blur-xl duration-200 fade-in slide-in-from-top-1 lg:hidden"
        >
          <nav
            aria-label="Mobile"
            className="mx-auto max-w-7xl px-4 py-4 sm:px-6"
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={link.active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-3 text-[15px] font-medium transition-colors",
                      link.active
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    {link.label}
                    {link.active && (
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-accent"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4">
              <Link
                href={session ? "/dashboard" : "/login"}
                onClick={() => setIsOpen(false)}
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className:
                      "h-11 justify-center rounded-xl text-sm font-medium",
                  })
                )}
              >
                {session ? "Dashboard" : "Log in"}
              </Link>
              <Link
                href="/search"
                onClick={() => setIsOpen(false)}
                className={cn(
                  buttonVariants({
                    size: "lg",
                    className:
                      "h-11 justify-center rounded-xl bg-accent text-sm font-semibold text-accent-foreground hover:bg-accent/90",
                  })
                )}
              >
                Book ticket
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
