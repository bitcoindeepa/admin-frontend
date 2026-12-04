import { useQueries } from "@tanstack/react-query"

import { Skeleton } from "@/components/ui/skeleton"
import {
  AUDIT_ACTIONS,
  describeEntry,
  getAuditLog,
  type AuditEntry,
} from "@/features/audit-log"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

const SHOWN = 8

/** Everything but page views (READ): every dashboard visit writes several */
const ACTIONS = AUDIT_ACTIONS.filter((action) => action !== "READ")

/**
 * Latest changes, sign-ins and consents from the audit log. The API filters
 * by one action at a time, so this asks for the latest few of each and merges
 * them: filtering READs out of the newest rows here would leave nothing.
 */
export function AdminActivityWidget() {
  const { entries, isPending, error } = useQueries({
    queries: ACTIONS.map((action) => ({
      queryKey: ["admin", "audit-log", { action, pageSize: 10 }],
      queryFn: () => getAuditLog({ action, pageSize: 10 }),
    })),
    combine: (results) => ({
      entries: results
        .flatMap((r) => r.data?.items ?? [])
        .sort((a: AuditEntry, b: AuditEntry) =>
          b.createdAt.localeCompare(a.createdAt)
        )
        .slice(0, SHOWN),
      isPending: results.some((r) => r.isPending),
      error: results.find((r) => r.error)?.error ?? null,
    }),
  })

  if (isPending) return <Skeleton className="h-48 w-full" />
  if (error) return <p className="text-sm text-destructive">{error.message}</p>

  if (entries.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No changes or sign-ins yet
      </p>
    )
  }

  return (
    <ul className="divide-y text-sm">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex flex-wrap items-baseline gap-x-3 py-2"
        >
          <span className="w-36 shrink-0 text-xs text-muted-foreground tabular-nums">
            {formatDateTime(entry.createdAt)}
          </span>
          <span className="w-32 shrink-0 truncate font-medium">
            {entry.admin?.name ?? entry.actorEmail ?? "Unknown"}
          </span>
          <span
            className={cn(
              "min-w-0 flex-1 truncate",
              !entry.succeeded && "text-red-700 dark:text-red-400"
            )}
          >
            {describeEntry(entry)}
          </span>
        </li>
      ))}
    </ul>
  )
}
