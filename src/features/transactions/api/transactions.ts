import { apiFetch, toSearchParams } from "@/lib/api"
import type { TransactionFilters, TransactionPage } from "../types"

export const getTransactions = (filters: TransactionFilters) =>
  apiFetch<TransactionPage>(`/admin/transactions?${toSearchParams(filters)}`)
