import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { getSells } from "../api/sells"
import type { SellFilters } from "../types"

export function useSells(filters: SellFilters) {
  return useQuery({
    queryKey: ["admin", "sells", filters],
    queryFn: () => getSells(filters),
    // Keep the current page on screen while the next one loads
    placeholderData: keepPreviousData,
  })
}
