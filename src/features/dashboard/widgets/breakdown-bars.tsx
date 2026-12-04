import { Link } from "react-router"

import { formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

export interface BreakdownRow {
  key: string
  label: string
  count: number
  /** Tailwind background class for the bar */
  barClass: string
  /** Where the row leads, e.g. a filtered list */
  to?: string
  hint?: string
}

/** Labelled horizontal bars, longest = full width. */
export function BreakdownBars({
  rows,
  empty,
}: {
  rows: BreakdownRow[]
  empty: string
}) {
  if (rows.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>
    )
  }
  const max = Math.max(1, ...rows.map((row) => row.count))
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => {
        const body = (
          <>
            <span className="mb-1 flex justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">
                {row.label}
                {row.hint && (
                  <span className="text-muted-foreground"> · {row.hint}</span>
                )}
              </span>
              <span className="font-medium tabular-nums">
                {formatNumber(row.count)}
              </span>
            </span>
            <span className="block h-1.5 rounded-full bg-muted">
              <span
                className={cn("block h-1.5 rounded-full", row.barClass)}
                style={{ width: `${Math.max(2, (row.count / max) * 100)}%` }}
              />
            </span>
          </>
        )
        return (
          <li key={row.key}>
            {row.to ? (
              <Link
                to={row.to}
                className="-m-1 block rounded-md p-1 hover:bg-muted/50"
              >
                {body}
              </Link>
            ) : (
              <div className="p-0">{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
