import { Skeleton } from "@/components/ui/skeleton"
import { sellStatusLabel, type SellStatus } from "@/features/sells"

import { useAnalyticsBreakdowns } from "../hooks/use-analytics"
import { useAnalyticsRange } from "../hooks/use-analytics-range"
import { rangeSince } from "../types"
import { BreakdownBars } from "./breakdown-bars"
import { WidgetError } from "./widget-error"

// A sale's path: in flight first, then how they ended
const ORDER: SellStatus[] = [
  "NEEDS_REVIEW",
  "QUOTED",
  "COLLECTING",
  "SATS_COLLECTED",
  "PAYOUT_PENDING",
  "REFUNDING",
  "COMPLETED",
  "REFUNDED",
  "EXPIRED",
]

const barClass: Record<SellStatus, string> = {
  QUOTED: "bg-muted-foreground/40",
  COLLECTING: "bg-amber-500",
  SATS_COLLECTED: "bg-amber-500",
  PAYOUT_PENDING: "bg-sky-600 dark:bg-sky-500",
  COMPLETED: "bg-green-600 dark:bg-green-500",
  EXPIRED: "bg-muted-foreground/40",
  REFUNDING: "bg-amber-500",
  REFUNDED: "bg-muted-foreground/60",
  NEEDS_REVIEW: "bg-red-600 dark:bg-red-500",
}

/** YYYY-MM-DD in Sri Lanka time, `daysAgo` days before today */
const colomboDay = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * 864e5).toLocaleDateString("en-CA", {
    timeZone: "Asia/Colombo",
  })

/** Sell orders started in the chosen range, per status. */
export function SellStatusesWidget() {
  const [range] = useAnalyticsRange()
  const { data, isPending, error } = useAnalyticsBreakdowns(range)

  if (error) return <WidgetError error={error} />
  if (isPending) return <Skeleton className="h-48 w-full" />

  // The range's days, today included (like the daily charts); none for all time
  const from = range === "all" ? null : colomboDay(range - 1)
  const byStatus = new Map(data.sellStatuses.map((s) => [s.status, s.count]))
  const rows = ORDER.filter((status) => (byStatus.get(status) ?? 0) > 0).map(
    (status) => ({
      key: status,
      label: sellStatusLabel(status),
      count: byStatus.get(status) ?? 0,
      barClass: barClass[status],
      // Same days as the count, so the Sells page lists the same orders
      to: `/sells?status=${status}${from ? `&from=${from}` : ""}`,
    })
  )
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        {range === "all" ? "Every sale so far" : `Started ${rangeSince(range)}`}
      </p>
      <BreakdownBars
        rows={rows}
        empty={
          range === "all" ? "No sales yet" : `No sales ${rangeSince(range)}`
        }
      />
    </div>
  )
}
