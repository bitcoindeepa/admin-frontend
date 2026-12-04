export interface AnalyticsSummary {
  users: { total: number; kycApproved: number; newLast30Days: number }
  subscriptions: { active: number; total: number }
  payments: {
    successful: number
    grossLkr: number
    netLkr: number
    bitcoindeepaFeesLkr: number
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
  kyc: { status: string; count: number }[]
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

export const ANALYTICS_RANGES = [7, 30, 90] as const
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number]
