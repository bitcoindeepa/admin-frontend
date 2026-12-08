import { DetailRow, DetailSection } from "@/components/detail-list"
import { Skeleton } from "@/components/ui/skeleton"
import { formatBtc, formatLkr, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

import { useLivePrice } from "../hooks/use-live-price"
import { memberProfit } from "../profit"
import type { Member } from "../types"

/** "+LKR 1,000" / "−LKR 1,000", green or red */
function Signed({ value }: { value: number }) {
  const rounded = Math.round(value)
  return (
    <span
      className={cn(
        "tabular-nums",
        rounded > 0 && "text-green-700 dark:text-green-400",
        rounded < 0 && "text-red-700 dark:text-red-400"
      )}
    >
      {rounded > 0 ? "+" : rounded < 0 ? "−" : ""}
      {formatLkr(Math.abs(rounded))}
    </span>
  )
}

/** All-time profit and profit on what they hold, at today's price */
export function MemberProfitSection({ member }: { member: Member }) {
  const { soldSatoshis, receivedLkr } = member
  const supported = soldSatoshis !== undefined && receivedLkr !== undefined
  const { data: price, isPending, isError } = useLivePrice(supported)

  let body: React.ReactNode
  if (!supported) {
    body = <p className="text-muted-foreground">Needs the latest backend</p>
  } else if (isPending) {
    body = (
      <>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
      </>
    )
  } else if (isError || price.btcLkrRate == null) {
    body = (
      <p className="text-muted-foreground">
        Couldn&apos;t get the live price, so profit can&apos;t be worked out
        right now.
      </p>
    )
  } else if (member.satoshis === 0 && soldSatoshis === 0) {
    body = <p className="text-muted-foreground">Nothing bought or sold yet</p>
  } else {
    const p = memberProfit(
      { ...member, soldSatoshis, receivedLkr },
      price.btcLkrRate
    )
    body = (
      <>
        <DetailRow label="All time">
          <Signed value={p.allTimeLkr} />
        </DetailRow>
        <DetailRow label="On what they hold">
          {p.onBalanceLkr == null ? "—" : <Signed value={p.onBalanceLkr} />}
        </DetailRow>
        <DetailRow label="Holding">
          {formatBtc(p.heldSats)}
          <span className="block text-xs font-normal text-muted-foreground">
            worth {formatLkr(p.heldValueLkr)}
          </span>
        </DetailRow>
        {soldSatoshis > 0 && (
          <DetailRow label="Sold">
            {formatNumber(soldSatoshis)} sats
            <span className="block text-xs font-normal text-muted-foreground">
              {formatLkr(receivedLkr)} paid out
            </span>
          </DetailRow>
        )}
        <p className="text-xs text-muted-foreground">
          At {formatLkr(price.btcLkrRate)} per BTC, from what they bought (fees
          included) and sold here.
          {p.soldMoreThanBought &&
            " They sold more sats than they bought here, so the extra counts as free."}
        </p>
      </>
    )
  }
  return <DetailSection title="Profit">{body}</DetailSection>
}
