import { useQuery } from "@tanstack/react-query"
import { CheckCircle2Icon, ChevronRightIcon } from "lucide-react"
import { Link } from "react-router"

import { Skeleton } from "@/components/ui/skeleton"
import { usePermissions } from "@/features/auth"
import { usePendingBankReviewCount } from "@/features/bank-reviews"
import { settlementReviewsQueryOptions } from "@/features/settlement-reviews"
import { formatLkr, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

import { useAnalyticsSummary } from "../hooks/use-analytics"

interface Item {
  key: string
  count: number
  label: string
  hint: string
  to: string
  /** Money is stuck until someone acts */
  urgent?: boolean
}

/**
 * Everything waiting for a person, in one list: the settlement review queues,
 * bank accounts to verify and paid-but-unsent payments. Empty queues are left out.
 */
export function NeedsAttentionWidget() {
  // Only the queues this admin's role can see (the API refuses the others)
  const { can } = usePermissions()
  const canReviews = can("settlement_review")
  const canBank = can("bank_review")
  const reviews = useQuery({
    ...settlementReviewsQueryOptions(),
    enabled: canReviews,
  })
  const bank = usePendingBankReviewCount({ enabled: canBank })
  const summary = useAnalyticsSummary()

  if (
    (canReviews && reviews.isPending) ||
    (canBank && bank.isPending) ||
    summary.isPending
  ) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    )
  }

  const r = reviews.data
  const items: Item[] = [
    r && {
      key: "sales",
      count: r.salesInReview.total,
      label: "Sales needing review",
      hint: "Payout outcome unknown",
      to: "/settlement-reviews",
      urgent: true,
    },
    r?.refundsAwaitingApproval && {
      key: "refunds",
      count: r.refundsAwaitingApproval.total,
      label: "Refunds waiting for approval",
      hint: r.refundsAwaitingApproval.overdue
        ? `${formatNumber(r.refundsAwaitingApproval.overdue)} over ${r.refundsAwaitingApproval.overdueAfterHours}h, approve in the bot`
        : "Approve in the bot",
      to: "/settlement-reviews",
      urgent: true,
    },
    r && {
      key: "stopped",
      count: r.stoppedSettlements.total,
      label: "Stopped settlements",
      hint: "Retries used up",
      to: "/settlement-reviews",
      urgent: true,
    },
    r && {
      key: "held",
      count: r.heldBuys.total,
      label: "Held one-time buys",
      hint: "Release or refund",
      to: "/settlement-reviews",
      urgent: true,
    },
    r && {
      key: "plans",
      count: r.plansStillBilling.total,
      label: "Ended plans still billing",
      hint: "PayHere may still charge",
      to: "/settlement-reviews",
    },
    bank.data && {
      key: "bank",
      count: bank.data.pending,
      label: "Bank accounts to verify",
      hint: "Needed before selling",
      to: "/bank-reviews",
    },
    summary.data && {
      key: "unsettled",
      count: summary.data.unsettled.count,
      label: "Unsettled payments",
      hint: `${formatLkr(summary.data.unsettled.grossLkr)} paid, sats not sent`,
      to: "/transactions",
    },
  ].filter((item): item is Item => !!item && item.count > 0)

  const errors = [reviews.error, bank.error, summary.error].filter(Boolean)

  return (
    <div className="space-y-2">
      {items.length === 0 && errors.length === 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          <CheckCircle2Icon className="size-4 text-green-600" />
          Nothing waiting. All caught up.
        </div>
      )}
      {items.map((item) => (
        <Link
          key={item.key}
          to={item.to}
          className={cn(
            "flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors hover:bg-muted/50",
            item.urgent &&
              "border-amber-500/40 bg-amber-500/5 hover:bg-amber-500/10"
          )}
        >
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-semibold tabular-nums",
              item.urgent &&
                "bg-amber-500/15 text-amber-800 dark:text-amber-300"
            )}
          >
            {formatNumber(item.count)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">{item.label}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {item.hint}
            </span>
          </span>
          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
        </Link>
      ))}
      {errors.map((error) => (
        <p key={error!.message} className="text-sm text-destructive">
          {error!.message}
        </p>
      ))}
    </div>
  )
}
