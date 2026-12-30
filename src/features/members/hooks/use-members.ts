import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { getMemberDetails, getMembers } from "../api/members"
import type { MemberFilters } from "../types"

export function useMembers(filters: MemberFilters) {
  return useQuery({
    queryKey: ["admin", "members", filters],
    queryFn: () => getMembers(filters),
    placeholderData: keepPreviousData,
  })
}

/** Wallets and bank accounts of the member open in the details sheet */
export function useMemberDetails(id: string | null) {
  return useQuery({
    queryKey: ["admin", "members", id, "details"],
    queryFn: () => getMemberDetails(id!),
    enabled: id !== null,
  })
}
