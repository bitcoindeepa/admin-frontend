import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDay, formatNumber } from "@/lib/format"

import { useDailyAnalytics } from "../hooks/use-analytics"
import { useAnalyticsRange } from "../hooks/use-analytics-range"
import { rangeSince } from "../types"

const chartConfig = {
  newUsers: { label: "New members", color: "var(--chart-2)" },
} satisfies ChartConfig

export function NewMembersWidget() {
  const [range] = useAnalyticsRange()
  const { data, isPending, isError, error } = useDailyAnalytics(range)

  if (isPending) return <Skeleton className="min-h-[220px] w-full flex-1" />
  if (isError) {
    return <p className="text-sm text-destructive">{error.message}</p>
  }

  const total = data.reduce((sum, day) => sum + day.newUsers, 0)
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        <span className="text-2xl font-semibold text-foreground tabular-nums">
          {formatNumber(total)}
        </span>{" "}
        joined {rangeSince(range)}
      </p>
      <ChartContainer
        config={chartConfig}
        className="aspect-auto min-h-[180px] w-full flex-1"
      >
        <BarChart data={data}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={24}
            tickFormatter={formatDay}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={32}
            allowDecimals={false}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                labelFormatter={(value) => formatDay(String(value))}
                indicator="dot"
              />
            }
          />
          <Bar dataKey="newUsers" fill="var(--color-newUsers)" radius={3} />
        </BarChart>
      </ChartContainer>
    </div>
  )
}
