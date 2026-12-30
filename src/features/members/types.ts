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

export interface MemberWallet {
  id: string
  kind: "telegram" | "web"
  /** Telegram account of a "telegram" wallet */
  telegramId: string | null
  label: string | null
  /** Whether their CeyPass account links this Telegram account; null = never confirmed */
  ceypassTelegram: "linked" | "unlinked" | null
  createdAt: string
  /** No longer used (its member was retired) */
  closedAt: string | null
}

export interface MemberBankAccount {
  id: string
  bankName: string
  /** Last 4 digits only */
  accountNumber: string
  holderName: string
  status: string
  rejectionReason: string | null
  /** CeyPass's default; null for an account kept in Bitcoin Deepa */
  isDefault: boolean | null
  /** Sells pay out to this one */
  payout: boolean
  /** Came from CeyPass (older backends don't send it) */
  fromCeyPass?: boolean
}

/** GET /admin/members/:id/details */
export interface MemberDetails {
  wallets: MemberWallet[]
  /** null = CeyPass couldn't be read */
  bankAccounts: MemberBankAccount[] | null
  /** Live from CeyPass, or the accounts kept in Bitcoin Deepa (CeyPass can't be read for them) */
  bankSource: "ceypass" | "stored"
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
