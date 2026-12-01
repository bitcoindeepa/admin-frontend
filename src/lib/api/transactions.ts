import { apiFetch, toSearchParams } from "@/lib/api-utils"
import type { TransactionFilters, TransactionPage } from "@/types/transaction"

export const getTransactions = (filters: TransactionFilters) =>
  apiFetch<TransactionPage>(`/admin/transactions?${toSearchParams(filters)}`)
