import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { getMembers } from "../api/members"
import type { MemberFilters } from "../types"

export function useMembers(filters: MemberFilters) {
  return useQuery({
    queryKey: ["admin", "members", filters],
    queryFn: () => getMembers(filters),
    placeholderData: keepPreviousData,
  })
}
