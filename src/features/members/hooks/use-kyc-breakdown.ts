import { useQueries } from "@tanstack/react-query"

import { getMembers } from "../api/members"
import { KYC_STATUSES, type KycStatus } from "../types"

export interface KycCount {
  status: KycStatus
  count: number
}

/**
 * Members per KYC status, read from each filtered list's `total` (smallest
 * page). There's no breakdown endpoint yet: this is 8 small requests, so only
 * mount it where it's shown.
 */
export function useKycBreakdown() {
  return useQueries({
    queries: KYC_STATUSES.map((kyc) => ({
      queryKey: ["admin", "members", { kyc, pageSize: 10 }],
      queryFn: () => getMembers({ kyc, pageSize: 10 }),
      staleTime: 5 * 60_000,
    })),
    combine: (results) => ({
      data: results.every((r) => r.data)
        ? KYC_STATUSES.map((status, i): KycCount => ({
            status,
            count: results[i].data!.total,
          }))
        : undefined,
      isPending: results.some((r) => r.isPending),
      error: results.find((r) => r.error)?.error ?? null,
    }),
  })
}
