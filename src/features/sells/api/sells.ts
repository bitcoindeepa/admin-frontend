import { apiFetch, toSearchParams } from "@/lib/api"

import type { SellFilters, SellPage } from "../types"

export const getSells = (filters: SellFilters) =>
  apiFetch<SellPage>(`/admin/sells?${toSearchParams(filters)}`)
