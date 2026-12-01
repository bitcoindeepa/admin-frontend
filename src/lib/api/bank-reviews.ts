import { apiFetch, apiPost, toSearchParams } from "@/lib/api-utils"
import type {
  BankReviewFilters,
  BankReviewPage,
  BankReviewStatus,
} from "@/types/bank-review"

export const getBankReviews = (filters: BankReviewFilters) =>
  apiFetch<BankReviewPage>(`/admin/bank-reviews?${toSearchParams(filters)}`)

export const getPendingBankReviewCount = () =>
  apiFetch<{ pending: number }>("/admin/bank-reviews/pending-count")

/** 5-minute presigned link to the uploaded statement */
export const getBankStatement = (id: string) =>
  apiFetch<{ url: string }>(`/admin/bank-reviews/${id}/statement`)

export const approveBankReview = (id: string) =>
  apiPost<{ id: string; status: BankReviewStatus }>(
    `/admin/bank-reviews/${id}/approve`
  )

export const rejectBankReview = (id: string, reason: string) =>
  apiPost<{ id: string; status: BankReviewStatus }>(
    `/admin/bank-reviews/${id}/reject`,
    { reason }
  )
