import type { PageSize } from "@/components/data-table"

import type { KycStatus } from "@/features/members"

export const BANK_REVIEW_STATUSES = [
  "PENDING_REVIEW",
  "VERIFIED",
  "REJECTED",
] as const
export type BankReviewStatus = (typeof BANK_REVIEW_STATUSES)[number]

export interface BankReview {
  id: string
  /** Member ID */
  userId: string
  /** Null when the member has no Telegram (older backends don't send it) */
  telegramId?: string | null
  /** Telegram profile name: the member can change it, not proof of identity */
  memberName: string
  /** Name Didit read from the member's ID: what the statement must match */
  verifiedName: string | null
  /** null when CeyPass couldn't be read */
  kycStatus: KycStatus | null
  accountName: string
  /** 0..1 match of accountName against verifiedName (a hint only) */
  nameMatchScore: number | null
  bankCode: number
  bankName: string
  accountNumber: string
  status: BankReviewStatus
  rejectionReason: string | null
  reviewedBy: string | null
  reviewedAt: string | null
  createdAt: string
}

export interface BankReviewPage {
  items: BankReview[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export interface BankReviewFilters {
  status?: BankReviewStatus
  page?: number
  pageSize?: PageSize
  q?: string | null
}
