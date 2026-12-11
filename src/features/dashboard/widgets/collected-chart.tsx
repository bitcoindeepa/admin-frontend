import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDay, formatLkr, formatNumber } from "@/lib/format"

import { useDailyAnalytics } from "../hooks/use-analytics"
import { useAnalyticsRange } from "../hooks/use-analytics-range"

const chartConfig = {
  grossLkr: { label: "Settled", color: "var(--primary)" },
  unsettledGrossLkr: { label: "Unsettled", color: "var(--chart-4)" },
  soldLkr: { label: "Sold (paid out)", color: "var(--chart-2)" },
} satisfies ChartConfig

export function CollectedChartWidget() {
  const [range] = useAnalyticsRange()
  const { data, isPending, isError, error } = useDailyAnalytics(range)

  const total = data?.reduce((sum, day) => sum + day.grossLkr, 0) ?? 0
  const payments = data?.reduce((sum, day) => sum + day.payments, 0) ?? 0
  const unsettled =
    data?.reduce((sum, day) => sum + day.unsettledGrossLkr, 0) ?? 0
  // Older backends don't send sales per day
  const hasSales = data?.some((day) => day.soldLkr !== undefined) ?? false
  const sold = data?.reduce((sum, day) => sum + (day.soldLkr ?? 0), 0) ?? 0

  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {data
          ? `${formatLkr(total)} bought in ${formatNumber(payments)} payments${hasSales ? ` · ${formatLkr(sold)} paid out to sellers` : ""}${unsettled > 0 ? ` · ${formatLkr(unsettled)} unsettled` : ""} · ${range === "all" ? "all time" : `last ${range} days`}`
          : range === "all"
            ? "All time"
            : `Last ${range} days`}
      </p>
      {isPending ? (
        <Skeleton className="min-h-[240px] w-full flex-1" />
      ) : isError ? (
        <p className="text-sm text-destructive">
          Couldn&apos;t load the chart: {error.message}
        </p>
      ) : (
        <ChartContainer
          config={chartConfig}
          className="aspect-auto min-h-[240px] w-full flex-1"
        >
          <AreaChart data={data}>
            <defs>
              <linearGradient
                id="fillCollectedWidget"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="var(--color-grossLkr)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-grossLkr)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={formatDay}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(value: number) =>
                new Intl.NumberFormat("en", { notation: "compact" }).format(
                  value
                )
              }
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => formatDay(String(value))}
                  formatter={(value) => formatLkr(Number(value))}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="grossLkr"
              type="monotone"
              fill="url(#fillCollectedWidget)"
              stroke="var(--color-grossLkr)"
            />
            <Area
              dataKey="unsettledGrossLkr"
              type="monotone"
              fill="var(--color-unsettledGrossLkr)"
              fillOpacity={0.15}
              stroke="var(--color-unsettledGrossLkr)"
              strokeDasharray="4 4"
            />
            {hasSales && (
              <Area
                dataKey="soldLkr"
                type="monotone"
                fill="var(--color-soldLkr)"
                fillOpacity={0.12}
                stroke="var(--color-soldLkr)"
                strokeWidth={2}
              />
            )}
          </AreaChart>
        </ChartContainer>
      )}
    </div>
  )
}
