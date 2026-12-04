import { Skeleton } from "@/components/ui/skeleton"
import { formatLkr, formatNumber } from "@/lib/format"

import { useAnalyticsPrice } from "../hooks/use-analytics"
import { WidgetError } from "./widget-error"

const pct = (basisPoints: number) =>
  `${(basisPoints / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}%`

/**
 * The live BTC/LKR buys and sells are priced at, and the fees on each side.
 * The rate is the same both ways; members see it net of these fees.
 */
export function BtcPriceWidget() {
  const { data, isPending, error, dataUpdatedAt } = useAnalyticsPrice()

  if (error) return <WidgetError error={error} />
  if (isPending) return <Skeleton className="h-36 w-full" />

  const buyFees =
    data.buy.paymentProcessorFeeBasisPoints +
    data.buy.bitcoindeepaFeeBasisPoints

  return (
    <div className="flex flex-1 flex-col gap-3">
      {data.available && data.btcLkrRate !== null ? (
        <div>
          <div className="text-2xl font-semibold tracking-tight tabular-nums">
            {formatLkr(data.btcLkrRate)}
          </div>
          <p className="text-sm text-muted-foreground">
            per BTC
            {data.btcUsd !== null && data.usdtLkr !== null && (
              <>
                {" "}
                · ${formatNumber(data.btcUsd)} × {data.usdtLkr} LKR
              </>
            )}
          </p>
        </div>
      ) : (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-sm text-amber-800 dark:text-amber-300">
          Price unavailable right now. Quotes and new sales are paused until
          it&apos;s back.
        </p>
      )}
      <dl className="mt-auto grid grid-cols-2 gap-2 border-t pt-3 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">Buy fees</dt>
          <dd className="font-medium tabular-nums">{pct(buyFees)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Sell fee</dt>
          <dd className="font-medium tabular-nums">
            {pct(data.sell.feeBasisPoints)} +{" "}
            {formatLkr(data.sell.bankChargeLkr)}
          </dd>
        </div>
      </dl>
      <p className="text-xs text-muted-foreground">
        Updated{" "}
        {new Date(dataUpdatedAt).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </p>
    </div>
  )
}
