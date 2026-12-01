import {
  BitcoinIcon,
  BanknoteIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import { StatTile } from "@/components/dashboard/stat-tile"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAnalyticsSummary } from "@/hooks/use-analytics"
import { formatBtc, formatLkr, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

function SectionCard({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon
  title: string
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="size-4 text-muted-foreground" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">{children}</CardContent>
    </Card>
  )
}

export function SectionCards() {
  const { data, isPending, isError, error } = useAnalyticsSummary()

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Couldn&apos;t load the summary: {error.message}
      </p>
    )
  }

  const loading = isPending
  const { users, subscriptions, payments, unsettled } = data ?? {}
  const hasUnsettled = (unsettled?.count ?? 0) > 0

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <SectionCard icon={UsersIcon} title="Members">
        <StatTile
          label="Total"
          value={users && formatNumber(users.total)}
          isLoading={loading}
        />
        <StatTile
          label="New (30 days)"
          value={users && `+${formatNumber(users.newLast30Days)}`}
          isLoading={loading}
        />
        <StatTile
          label="KYC approved"
          value={users && formatNumber(users.kycApproved)}
          isLoading={loading}
        />
        <StatTile
          label="Active subscriptions"
          value={subscriptions && formatNumber(subscriptions.active)}
          hint={
            subscriptions && `${formatNumber(subscriptions.total)} all time`
          }
          isLoading={loading}
        />
      </SectionCard>

      <SectionCard icon={BanknoteIcon} title="Collected">
        <StatTile
          label="Settled"
          value={payments && formatLkr(payments.grossLkr)}
          isLoading={loading}
        />
        <StatTile
          label="Last 30 days"
          value={payments && formatLkr(payments.grossLkrLast30Days)}
          isLoading={loading}
        />
        <StatTile
          label="Settled payments"
          value={payments && formatNumber(payments.successful)}
          isLoading={loading}
        />
        <StatTile
          label="Platform fees"
          value={payments && formatLkr(payments.bitcoindeepaFeesLkr)}
          isLoading={loading}
        />
      </SectionCard>

      <SectionCard icon={BitcoinIcon} title="Bitcoin">
        <StatTile
          label="Purchased"
          value={payments && formatBtc(payments.satoshis)}
          hint={payments && `${formatNumber(payments.satoshis)} sats`}
          isLoading={loading}
          className="col-span-2"
        />
        <StatTile
          label="Unsettled"
          value={unsettled && formatLkr(unsettled.grossLkr)}
          hint={
            unsettled &&
            `${formatNumber(unsettled.count)} paid, sats not sent · not in the totals`
          }
          isLoading={loading}
          className={cn(
            "col-span-2",
            hasUnsettled &&
              "border-amber-500/40 bg-amber-500/5 dark:border-amber-400/40"
          )}
        />
      </SectionCard>
    </div>
  )
}
