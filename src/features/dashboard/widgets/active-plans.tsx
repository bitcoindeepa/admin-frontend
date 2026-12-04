import { Skeleton } from "@/components/ui/skeleton"
import { formatLkr } from "@/lib/format"

import { useAnalyticsBreakdowns } from "../hooks/use-analytics"
import { useAnalyticsRange } from "../hooks/use-analytics-range"
import { BreakdownBars } from "./breakdown-bars"
import { WidgetError } from "./widget-error"

const BARS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
]

/** Active subscriptions per package, most popular first. */
export function ActivePlansWidget() {
  const [range] = useAnalyticsRange()
  const { data, isPending, error } = useAnalyticsBreakdowns(range)

  if (error) return <WidgetError error={error} />
  if (isPending) return <Skeleton className="h-40 w-full" />

  const total = data.activePlans.reduce((sum, plan) => sum + plan.count, 0)
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        {total.toLocaleString("en-US")} active subscriptions
      </p>
      <BreakdownBars
        empty="No active subscriptions"
        rows={data.activePlans.map((plan, i) => ({
          key: plan.packageId ?? `plan-${i}`,
          label: plan.name,
          hint: [
            plan.amountLkr !== null ? formatLkr(plan.amountLkr) : null,
            plan.frequency,
          ]
            .filter(Boolean)
            .join(" "),
          count: plan.count,
          barClass: BARS[i % BARS.length],
        }))}
      />
    </div>
  )
}
