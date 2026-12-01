import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { getMembers } from "@/lib/api/members"
import type { MemberFilters } from "@/types/member"

export function useMembers(filters: MemberFilters) {
  return useQuery({
    queryKey: ["admin", "members", filters],
    queryFn: () => getMembers(filters),
    placeholderData: keepPreviousData,
  })
}
