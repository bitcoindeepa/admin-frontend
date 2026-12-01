import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { getTransactions } from "../api/transactions"
import type { TransactionFilters } from "../types"

export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: ["admin", "transactions", filters],
    queryFn: () => getTransactions(filters),
    // Keep the current page on screen while the next one loads
    placeholderData: keepPreviousData,
  })
}
