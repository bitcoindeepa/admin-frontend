import type { PageSize } from "@/components/data-table"

export const TRANSACTION_STATUSES = [
  "SUCCESS",
  "PENDING",
  "CANCELLED",
  "FAILED",
  "CHARGEBACK",
] as const
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number]

/** RECURRING = plan charge, ONE_TIME = one-time buy */
export const TRANSACTION_KINDS = ["RECURRING", "ONE_TIME"] as const
export type TransactionKind = (typeof TRANSACTION_KINDS)[number]

export interface Transaction {
  id: string
  createdAt: string
  status: TransactionStatus
  kind: TransactionKind
  settled: boolean
  grossLkr: number | null
  netLkr: number | null
  satoshis: number | null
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
  packageName: string | null
}

export interface TransactionPage {
  items: Transaction[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export interface TransactionFilters {
  page?: number
  pageSize?: PageSize
  status?: TransactionStatus | null
  kind?: TransactionKind | null
  /** YYYY-MM-DD, Sri Lanka time, inclusive */
  from?: string | null
  to?: string | null
  q?: string | null
}
