import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  approveBankReview,
  getBankReviews,
  getBankStatement,
  getPendingBankReviewCount,
  rejectBankReview,
} from "@/lib/api/bank-reviews"
import type { BankReviewFilters } from "@/types/bank-review"

const KEY = ["admin", "bank-reviews"] as const

export function useBankReviews(filters: BankReviewFilters) {
  return useQuery({
    queryKey: [...KEY, "list", filters],
    queryFn: () => getBankReviews(filters),
    placeholderData: keepPreviousData,
  })
}

export function usePendingBankReviewCount() {
  return useQuery({
    queryKey: [...KEY, "pending-count"],
    queryFn: getPendingBankReviewCount,
    refetchInterval: 60_000,
  })
}

/**
 * Presigned links expire after 5 minutes: never serve a stale one, and renew
 * it while the sheet is open so "Open in new tab" keeps working.
 */
export function useBankStatement(id: string) {
  return useQuery({
    queryKey: [...KEY, "statement", id],
    queryFn: () => getBankStatement(id),
    staleTime: 4 * 60_000,
    gcTime: 4 * 60_000,
    refetchInterval: 4 * 60_000,
  })
}

export function useApproveBank() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: approveBankReview,
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

export function useRejectBank() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      rejectBankReview(id, reason),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}
