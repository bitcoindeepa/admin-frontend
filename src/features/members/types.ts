import type { PageSize } from "@/components/data-table"

export const KYC_STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "IN_REVIEW",
  "APPROVED",
  "DECLINED",
  "KYC_EXPIRED",
  "EXPIRED",
  "ABANDONED",
] as const
export type KycStatus = (typeof KYC_STATUSES)[number]

/**
 * A member's CeyPass link: connected, never connected, connected but dead
 * (they stopped sharing or deleted their CeyPass account) or held by CeyPass
 */
export const CEYPASS_STATUSES = [
  "connected",
  "not_connected",
  "needs_reconnect",
  "on_hold",
] as const
export type CeyPassStatus = (typeof CEYPASS_STATUSES)[number]

export const SUBSCRIPTION_FILTERS = ["active", "none"] as const
export type SubscriptionFilter = (typeof SUBSCRIPTION_FILTERS)[number]

export interface Member {
  /** Member ID */
  id: string
  /** Null when the member has no Telegram (older backends don't send it) */
  telegramId?: string | null
  /** When the member was merged into another and can no longer sign in (older backends don't send it) */
  retiredAt?: string | null
  /** Member ID it was merged into */
  retiredInto?: string | null
  name: string
  /** Telegram username at the last login */
  tgUsername: string | null
  /** Bitcoin Deepa @username */
  username: string | null
  email: string | null
  phone: string | null
  city: string | null
  country: string | null
  /** null when CeyPass couldn't be read for this member (liveUnavailable) */
  kycStatus: KycStatus | null
  /** CeyPass couldn't be read: contact details and KYC are missing */
  liveUnavailable?: boolean
  /** Their CeyPass link (older backends don't send it) */
  ceypass?: CeyPassStatus
  joinedAt: string
  activePlan: string | null
  /** Settled payments: paid and sats sent */
  totalPaidLkr: number
  satoshis: number
  /** Paid, sats not sent (yet) */
  unsettledLkr: number
  /**
   * Completed sales: sats sold and LKR paid out to the member. Missing on a
   * backend from before profit was added
   */
  soldSatoshis?: number
  receivedLkr?: number
}

export interface MemberPage {
  items: Member[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export interface MemberFilters {
  page?: number
  pageSize?: PageSize
  ceypass?: CeyPassStatus | null
  subscription?: SubscriptionFilter | null
  q?: string | null
}
