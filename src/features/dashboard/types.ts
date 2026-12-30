export interface AnalyticsSummary {
  users: {
    total: number
    /** Stored (pre-CeyPass) KYC status: no longer updated */
    kycApproved: number
    /** Linked to CeyPass and fine (newer backends only) */
    ceypassConnected?: number
    newLast30Days: number
  }
  subscriptions: { active: number; total: number }
  payments: {
    successful: number
    grossLkr: number
    netLkr: number
    bitcoindeepaFeesLkr: number
    /** Fees of payments made in the last 30 days (newer backends only) */
    bitcoindeepaFeesLkrLast30Days?: number
    satoshis: number
    grossLkrLast30Days: number
  }
  /** SUCCESS payments whose sats weren't sent (yet); not in `payments` */
  unsettled: { count: number; grossLkr: number; satoshis: number }
  /**
   * Sell orders; totals are COMPLETED sales. Missing on a backend from
   * before sells were added to the dashboard
   */
  sells?: {
    completed: number
    /** LKR paid out to members, after fee and bank charge */
    paidOutLkr: number
    paidOutLkrLast30Days: number
    grossLkr: number
    feesLkr: number
    /** Fees of sales completed in the last 30 days (newer backends only) */
    feesLkrLast30Days?: number
    /** Sats collected by completed sales */
    satoshis: number
    /** Collecting, sats collected, payout pending, refunding */
    inFlight: number
    needsReview: number
  }
}

export interface DailyPoint {
  date: string
  /** Settled payments */
  grossLkr: number
  payments: number
  /** Paid, sats not sent (yet) */
  unsettledGrossLkr: number
  newUsers: number
  /** LKR paid out by sales completed that day (newer backends only) */
  soldLkr?: number
  sales?: number
}

export interface AnalyticsBreakdowns {
  /** Stored (pre-CeyPass) KYC status: no longer updated */
  kyc: { status: string; count: number }[]
  /** Members per CeyPass status (newer backends only) */
  ceypass?: { status: string; count: number }[]
  activePlans: {
    packageId: string | null
    name: string
    frequency: string | null
    amountLkr: number | null
    count: number
  }[]
  /** Sell orders created in the window, per status */
  sellStatuses: { status: string; count: number }[]
}

/** Live BTC/LKR and both sides' fees; rates are null while the price is down */
export interface AnalyticsPrice {
  available: boolean
  btcLkrRate: number | null
  btcUsd: number | null
  usdtLkr: number | null
  buy: {
    paymentProcessorFeeBasisPoints: number
    bitcoindeepaFeeBasisPoints: number
  }
  sell: { feeBasisPoints: number; bankChargeLkr: number }
}

/** Chart range: days, today included, or all time */
export const ANALYTICS_RANGES = [7, 30, 90, "all"] as const
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number]

/** "7d", or "All" */
export const rangeLabel = (range: AnalyticsRange) =>
  range === "all" ? "All" : `${range}d`

/** "in the last 7 days", or "since the start", for descriptions */
export const rangeSince = (range: AnalyticsRange) =>
  range === "all" ? "since the start" : `in the last ${range} days`

export type LiquidityWalletKey = "dca" | "ceyloncash_multisig"

/** One of Bitcoin Deepa's own bot wallets (never a member's) */
export interface LiquidityWallet {
  key: LiquidityWalletKey
  label: string
  description: string
  /** False when the backend has no Telegram ID for it */
  configured: boolean
  ok: boolean
  error: string | null
  /** Whole wallet, savings pots included */
  balanceSats: number | null
  /** What can be sent now */
  availableSats: number | null
  potSats: number | null
  /** 2-dp strings; null while the price is down */
  balanceLkr: string | null
  availableLkr: string | null
}

export type LiquidityStatus = "ok" | "low" | "critical"

/** When the DCA hot wallet needs a top-up (backend liquidity-plan.ts) */
export interface LiquidityPlan {
  status: LiquidityStatus
  lookbackDays: number
  avgDailyOutflowSats: number
  /** SUCCESS payments still to be paid out */
  owedSats: number
  owedCount: number
  owedLkr: string | null
  /** Settlement stopped (attempts used up): not in owedSats, needs a person */
  stoppedSats?: number
  stoppedCount?: number
  /** Owed payments with no price yet: not in owedSats */
  unpricedCount?: number
  lowDays: number
  targetDays: number
  lowThresholdSats: number
  targetSats: number
  suggestedTopUpSats: number
  suggestedTopUpLkr: string | null
  /** null when nothing was paid out in the lookback window */
  daysOfCover: number | null
}

export interface LiquidityOverview {
  checkedAt: string
  btcLkr: number | null
  wallets: LiquidityWallet[]
  /** null when the DCA wallet's balance couldn't be read */
  dca: LiquidityPlan | null
}
