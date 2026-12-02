import { Skeleton } from "@/components/ui/skeleton"
import { describeEntry, useAuditLog } from "@/features/audit-log"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

const SHOWN = 8

/**
 * Latest changes, sign-ins and consents from the audit log. Page views
 * (READ) are left out: every dashboard visit writes several.
 */
export function AdminActivityWidget() {
  const { data, isPending, isError, error } = useAuditLog({ pageSize: 50 })

  if (isPending) return <Skeleton className="h-48 w-full" />
  if (isError)
    return <p className="text-sm text-destructive">{error.message}</p>

  const entries = data.items
    .filter((entry) => entry.action !== "READ")
    .slice(0, SHOWN)

  if (entries.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No changes or sign-ins among the latest entries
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
