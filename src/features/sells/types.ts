import type { PageSize } from "@/components/data-table"

/** sell_order.status, in the order a sale moves through them */
export const SELL_STATUSES = [
  "QUOTED",
  "COLLECTING",
  "SATS_COLLECTED",
  "PAYOUT_PENDING",
  "COMPLETED",
  "EXPIRED",
  "REFUNDING",
  "REFUNDED",
  "NEEDS_REVIEW",
] as const
export type SellStatus = (typeof SELL_STATUSES)[number]

export interface Sell {
  id: string
  createdAt: string
  completedAt: string | null
  status: SellStatus
  /** Where the bot's collect request is, while collecting */
  collectState: string | null
  sats: number
  /** Priced in LKR, before the fee and bank charge */
  grossLkr: number
  feeLkr: number
  bankChargeLkr: number
  /** What the member gets */
  amountLkr: number
  btcLkrRate: number
  failureReason: string | null
  user: {
    /** Member ID */
    id: string
    /** Null when the member has no Telegram (older backends don't send it) */
    telegramId?: string | null
    name: string
    /** Telegram username at the last login */
    tgUsername: string | null
    /** Bitcoin Deepa @username */
    username: string | null
  } | null
  /** Payout account: only the last 4 digits */
  bank: { name: string; accountLast4: string } | null
}

export interface SellPage {
  items: Sell[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export interface SellFilters {
  page?: number
  pageSize?: PageSize
  status?: SellStatus | null
  /** YYYY-MM-DD, Sri Lanka time, inclusive */
  from?: string | null
  to?: string | null
  q?: string | null
}
