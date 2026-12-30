import { Skeleton } from "@/components/ui/skeleton"
import { formatBtc, formatLkr, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

import { useAnalyticsSummary } from "../hooks/use-analytics"
import type { AnalyticsSummary } from "../types"

/** Headline number with up to two lines under it. */
function Kpi({
  pick,
}: {
  pick: (summary: AnalyticsSummary) => {
    value: string
    primary?: string
    secondary?: string
    /** Needs someone to look at it */
    warning?: boolean
  }
}) {
  const { data, isPending, isError, error } = useAnalyticsSummary()

  if (isPending) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-4 w-40" />
      </div>
    )
  }
  if (isError) {
    return <p className="text-sm text-destructive">{error.message}</p>
  }

  const { value, primary, secondary, warning } = pick(data)
  return (
    <div className="space-y-1">
      <div
        className={cn(
          "text-2xl font-semibold tracking-tight tabular-nums @[16rem]/widget:text-3xl",
          warning && "text-amber-700 dark:text-amber-400"
        )}
      >
        {value}
      </div>
      {primary && <p className="text-sm font-medium">{primary}</p>}
      {secondary && (
        <p className="text-sm text-muted-foreground">{secondary}</p>
      )}
    </div>
  )
}

export function MembersKpi() {
  return (
    <Kpi
      pick={({ users }) => ({
        value: formatNumber(users.total),
        primary: `+${formatNumber(users.newLast30Days)} in the last 30 days`,
        secondary: `${formatNumber(users.ceypassConnected ?? 0)} connected to CeyPass`,
      })}
    />
  )
}

export function SubscriptionsKpi() {
  return (
    <Kpi
      pick={({ subscriptions }) => ({
        value: formatNumber(subscriptions.active),
        primary: `${formatNumber(subscriptions.total)} all time`,
        secondary: "Recurring PayHere plans",
      })}
    />
  )
}

export function CollectedKpi() {
  return (
    <Kpi
      pick={({ payments }) => ({
        value: formatLkr(payments.grossLkr),
        primary: `${formatLkr(payments.grossLkrLast30Days)} in the last 30 days`,
        secondary: `${formatNumber(payments.successful)} settled payments`,
      })}
    />
  )
}

export function BitcoinKpi() {
  return (
    <Kpi
      pick={({ payments }) => ({
        value: formatBtc(payments.satoshis),
        primary: `${formatNumber(payments.satoshis)} sats`,
        secondary: "Sent to members",
      })}
    />
  )
}

/** Our fees from both sides: settled buys and completed sales */
export function FeesKpi() {
  return (
    <Kpi
      pick={({ payments, sells }) => {
        const buys = payments.bitcoindeepaFeesLkr
        // A backend from before sells were on the dashboard: buy fees only
        if (!sells) {
          return {
            value: formatLkr(buys),
            primary: "Buy fees only",
            secondary: "Sale fees need the latest backend",
          }
        }
        const recent =
          payments.bitcoindeepaFeesLkrLast30Days != null &&
          sells.feesLkrLast30Days != null
            ? payments.bitcoindeepaFeesLkrLast30Days + sells.feesLkrLast30Days
            : null
        return {
          value: formatLkr(buys + sells.feesLkr),
          primary:
            recent == null
              ? undefined
              : `${formatLkr(recent)} in the last 30 days`,
          secondary: `Sales ${formatLkr(sells.feesLkr)} · buys ${formatLkr(buys)}`,
        }
      }}
    />
  )
}

export function UnsettledKpi() {
  return (
    <Kpi
      pick={({ unsettled }) => ({
        value: formatLkr(unsettled.grossLkr),
        primary: `${formatNumber(unsettled.count)} paid, sats not sent`,
        secondary: `${formatNumber(unsettled.satoshis)} sats owed · not in the totals`,
        warning: unsettled.count > 0,
      })}
    />
  )
}

export function CeyPassConnectedKpi() {
  return (
    <Kpi
      pick={({ users }) => {
        const connected = users.ceypassConnected ?? 0
        return {
          value: formatNumber(connected),
          primary:
            users.total > 0
              ? `${Math.round((connected / users.total) * 100)}% of members`
              : undefined,
          secondary: `${formatNumber(users.total - connected)} not connected, or blocked`,
        }
      }}
    />
  )
}

export function SoldKpi() {
  return (
    <Kpi
      pick={({ sells }) =>
        sells
          ? {
              value: formatLkr(sells.paidOutLkr),
              primary: `${formatLkr(sells.paidOutLkrLast30Days)} in the last 30 days`,
              secondary: `${formatNumber(sells.completed)} sales · ${formatNumber(sells.satoshis)} sats bought back`,
            }
          : {
              value: "—",
              secondary: "Needs the latest backend",
            }
      }
    />
  )
}
