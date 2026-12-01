import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/**
 * Compact KPI tile for use inside a Card: label, headline value, optional
 * sub-line. Keep the value plain text: colour belongs to marks, not numbers.
 */
export function StatTile({
  label,
  value,
  hint,
  isLoading,
  className,
}: {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  isLoading?: boolean
  className?: string
}) {
  return (
    <div className={cn("rounded-md border px-3 py-2", className)}>
      <div className="text-xs text-muted-foreground">{label}</div>
      {isLoading ? (
        <Skeleton className="mt-1 h-7 w-20" />
      ) : (
        <div className="text-xl font-semibold tabular-nums">{value}</div>
      )}
      {hint ? (
        <div className="text-xs text-muted-foreground">{hint}</div>
      ) : null}
    </div>
  )
}
