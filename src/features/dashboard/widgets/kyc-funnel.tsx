import { Skeleton } from "@/components/ui/skeleton"
import { kycLabel, useKycBreakdown, type KycStatus } from "@/features/members"
import { ApiError } from "@/lib/api"

import { useAnalyticsBreakdowns } from "../hooks/use-analytics"
import { useAnalyticsRange } from "../hooks/use-analytics-range"
import { BreakdownBars, type BreakdownRow } from "./breakdown-bars"
import { WidgetError } from "./widget-error"

const barClass: Record<KycStatus, string> = {
  APPROVED: "bg-green-600 dark:bg-green-500",
  IN_REVIEW: "bg-sky-600 dark:bg-sky-500",
  IN_PROGRESS: "bg-amber-500",
  NOT_STARTED: "bg-muted-foreground/40",
  DECLINED: "bg-red-600 dark:bg-red-500",
  KYC_EXPIRED: "bg-muted-foreground/60",
  EXPIRED: "bg-muted-foreground/60",
  ABANDONED: "bg-muted-foreground/60",
}

// Funnel order: furthest along first
const ORDER: KycStatus[] = [
  "APPROVED",
  "IN_REVIEW",
  "IN_PROGRESS",
  "NOT_STARTED",
  "DECLINED",
  "KYC_EXPIRED",
  "EXPIRED",
  "ABANDONED",
]

function toRows(counts: { status: string; count: number }[]): BreakdownRow[] {
  const byStatus = new Map(counts.map((c) => [c.status, c.count]))
  return ORDER.filter((status) => (byStatus.get(status) ?? 0) > 0).map(
    (status) => ({
      key: status,
      label: kycLabel(status),
      count: byStatus.get(status) ?? 0,
      barClass: barClass[status],
      to: `/members?kyc=${status}`,
    })
  )
}

/** For an API without /admin/analytics/breakdowns: 8 member-list totals */
function KycFunnelFromMembers() {
  const { data, isPending, error } = useKycBreakdown()
  if (error) return <WidgetError error={error} />
  if (isPending || !data) return <Skeleton className="h-48 w-full" />
  return <BreakdownBars rows={toRows(data)} empty="No members yet" />
}

/** Members per KYC status; each row opens the Members list filtered to it. */
export function KycFunnelWidget() {
  const [range] = useAnalyticsRange()
  const { data, isPending, error } = useAnalyticsBreakdowns(range)

  if (error instanceof ApiError && error.status === 404) {
    return <KycFunnelFromMembers />
  }
  if (error) return <WidgetError error={error} />
  if (isPending) return <Skeleton className="h-48 w-full" />
  return <BreakdownBars rows={toRows(data.kyc)} empty="No members yet" />
}
