import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { apiFetch, apiPost } from "@/lib/api"

export interface ReviewMember {
  id: string
  name: string
  tgUsername: string | null
}

export interface StoppedSettlement {
  paymentId: string
  kind: "RECURRING" | "ONE_TIME"
  member: ReviewMember | null
  grossLkr: number | null
  satoshis: number | null
  /** LOW_BALANCE, AUTH, UNKNOWN, ... (null = not recorded) */
  failure: string | null
  /** What the failure means and what to check */
  failureHint: string | null
  retryCount: number
  lastRetryAt: string | null
  createdAt: string
}

export interface HeldBuy {
  paymentId: string
  member: ReviewMember | null
  grossLkr: number | null
  satoshis: number | null
  holdReason: string
  createdAt: string
}

export interface SaleInReview {
  orderId: string
  member: ReviewMember | null
  satoshis: number | null
  amountLkr: number | null
  failureReason: string | null
  updatedAt: string
}

export interface PlanStillBilling {
  subscriptionId: string
  member: ReviewMember | null
  endedReason: "SWITCHED" | "DUPLICATE"
  replacedBy: string | null
  endedAt: string | null
}

export interface ReviewQueue<T> {
  /** Everything waiting; `items` lists the oldest 100 */
  total: number
  items: T[]
}

export interface SettlementReviews {
  total: number
  stoppedSettlements: ReviewQueue<StoppedSettlement>
  heldBuys: ReviewQueue<HeldBuy>
  salesInReview: ReviewQueue<SaleInReview>
  plansStillBilling: ReviewQueue<PlanStillBilling>
}

const KEY = ["admin", "settlement-reviews"] as const

export const settlementReviewsQueryOptions = () =>
  queryOptions({
    queryKey: [...KEY, "list"],
    queryFn: () => apiFetch<SettlementReviews>("/admin/settlement-reviews"),
    refetchInterval: 60_000,
  })

export const pendingSettlementReviewsQueryOptions = () =>
  queryOptions({
    queryKey: [...KEY, "pending-count"],
    queryFn: () =>
      apiFetch<{ pending: number }>("/admin/settlement-reviews/pending-count"),
    refetchInterval: 60_000,
  })

export type ReviewAction =
  | { type: "retry"; paymentId: string }
  | { type: "release-hold"; paymentId: string }
  | { type: "mark-refunded"; paymentId: string }
  | { type: "cancel-plan"; subscriptionId: string; alreadyCancelled: boolean }

const actionRequest = (action: ReviewAction) => {
  switch (action.type) {
    case "retry":
      return apiPost(
        `/admin/settlement-reviews/payments/${encodeURIComponent(action.paymentId)}/retry`
      )
    case "release-hold":
      return apiPost(
        `/admin/settlement-reviews/payments/${encodeURIComponent(action.paymentId)}/release-hold`
      )
    case "mark-refunded":
      return apiPost(
        `/admin/settlement-reviews/payments/${encodeURIComponent(action.paymentId)}/mark-refunded`
      )
    case "cancel-plan":
      return apiPost(
        `/admin/settlement-reviews/plans/${encodeURIComponent(action.subscriptionId)}/cancel`,
        { alreadyCancelled: action.alreadyCancelled }
      )
  }
}

export function useReviewAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: actionRequest,
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}
