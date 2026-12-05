"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"

import type { TrainClassKey } from "@/app/all-api/train"
import { TRAIN_CLASS_LABELS, TRAIN_CLASS_ORDER } from "@/lib/train-fare"

export function ClassFilter({ selected }: { selected: TrainClassKey[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function toggle(key: TrainClassKey) {
    const next = selected.includes(key)
      ? selected.filter((item) => item !== key)
      : [...selected, key]

    const params = new URLSearchParams(searchParams.toString())

    if (next.length > 0) {
      params.set("classes", next.join(","))
    } else {
      params.delete("classes")
    }

    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  function clear() {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("classes")
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">Class</h2>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="rounded text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Clear
          </button>
        )}
      </div>

      <ul className="mt-3 space-y-2">
        {TRAIN_CLASS_ORDER.map((key) => (
          <li key={key}>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={selected.includes(key)}
                onChange={() => toggle(key)}
                className="size-4 accent-primary"
              />
              {TRAIN_CLASS_LABELS[key]}
            </label>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Filter results by travel class.
      </p>
    </div>
  )
}
