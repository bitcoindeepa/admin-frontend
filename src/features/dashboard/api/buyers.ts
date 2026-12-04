import { queryOptions } from "@tanstack/react-query"

import { apiFetch } from "@/lib/api"

export const BUYERS_PERIODS = [
  "dip",
  "24h",
  "7d",
  "30d",
  "3m",
  "1y",
  "all",
] as const
export type BuyersPeriod = (typeof BUYERS_PERIODS)[number]

export const BUYERS_PERIOD_LABEL: Record<BuyersPeriod, string> = {
  dip: "Dip",
  "24h": "24h",
  "7d": "7d",
  "30d": "30d",
  "3m": "3m",
  "1y": "1y",
  all: "All",
}

/** What each period means, for the card's description */
export const BUYERS_PERIOD_SUB: Record<BuyersPeriod, string> = {
  dip: "since the 7-day high",
  "24h": "in the last 24 hours",
  "7d": "in the last 7 days",
  "30d": "in the last 30 days",
  "3m": "in the last 3 months",
  "1y": "in the last year",
  all: "ever",
}

export interface BuyerPoint {
  /** ms epoch (start of the bucket) */
  t: number
  memberId: string
  handle: string
  avatarSeed: string
  lkr: number
  sats: number
  /** LKR per BTC at purchase */
  priceLkr: number
  count: number
}

export interface TopBuyer {
  memberId: string
  handle: string
  avatarSeed: string
  lkr: number
  sats: number
  buys: number
}

export interface BuyersVsPrice {
  period: BuyersPeriod
  from: number
  to: number
  bucketSeconds: number
  price: { t: number; lkr: number }[]
  buys: BuyerPoint[]
  top: TopBuyer[]
  stats: {
    members: number
    buys: number
    lkr: number
    sats: number
    priceChangePct: number | null
  }
}

const SHORT_PERIODS: BuyersPeriod[] = ["dip", "24h", "7d"]

export const buyersVsPriceQueryOptions = (
  period: BuyersPeriod,
  oneTimeOnly: boolean
) =>
  queryOptions({
    queryKey: ["admin", "analytics", "buyers-vs-price", period, oneTimeOnly],
    queryFn: () =>
      apiFetch<BuyersVsPrice>(
        `/admin/analytics/buyers-vs-price?period=${period}&oneTimeOnly=${oneTimeOnly}`
      ),
    // Each load is an audit log READ row: refresh the short views every
    // minute, the long ones (whose buckets are hours or days) every 5 minutes
    refetchInterval: SHORT_PERIODS.includes(period) ? 60_000 : 5 * 60_000,
  })
