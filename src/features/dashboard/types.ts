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
}

export interface DailyPoint {
  date: string
  /** Settled payments */
  grossLkr: number
  payments: number
  /** Paid, sats not sent (yet) */
  unsettledGrossLkr: number
  newUsers: number
}

export const ANALYTICS_RANGES = [7, 30, 90] as const
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number]
