import { Skeleton } from "@/components/ui/skeleton"
import {
  CEYPASS_STATUSES,
  ceypassLabel,
  type CeyPassStatus,
} from "@/features/members"

import { useAnalyticsBreakdowns } from "../hooks/use-analytics"
import { useAnalyticsRange } from "../hooks/use-analytics-range"
import { BreakdownBars, type BreakdownRow } from "./breakdown-bars"
import { WidgetError } from "./widget-error"

const barClass: Record<CeyPassStatus, string> = {
  connected: "bg-green-600 dark:bg-green-500",
  not_connected: "bg-muted-foreground/40",
  needs_reconnect: "bg-amber-500",
  on_hold: "bg-red-600 dark:bg-red-500",
}

function toRows(counts: { status: string; count: number }[]): BreakdownRow[] {
  const byStatus = new Map(counts.map((c) => [c.status, c.count]))
  return CEYPASS_STATUSES.filter(
    (status) => (byStatus.get(status) ?? 0) > 0
  ).map((status) => ({
    key: status,
    label: ceypassLabel[status],
    count: byStatus.get(status) ?? 0,
    barClass: barClass[status],
    to: `/members?ceypass=${status}`,
  }))
}

/**
 * Members per CeyPass status; each row opens the Members list filtered to it.
 * (Was the KYC funnel: KYC now lives in CeyPass, and the stored status it
 * counted no longer changes.)
 */
export function CeyPassStatusWidget() {
  const [range] = useAnalyticsRange()
  const { data, isPending, error } = useAnalyticsBreakdowns(range)

  if (error) return <WidgetError error={error} />
  if (isPending) return <Skeleton className="h-48 w-full" />
  return (
    <BreakdownBars rows={toRows(data.ceypass ?? [])} empty="No members yet" />
  )
}
