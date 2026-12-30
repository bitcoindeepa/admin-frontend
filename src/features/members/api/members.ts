import { apiFetch, toSearchParams } from "@/lib/api"
import type { MemberDetails, MemberFilters, MemberPage } from "../types"

export const getMembers = (filters: MemberFilters) =>
  apiFetch<MemberPage>(`/admin/members?${toSearchParams(filters)}`)

/** The part of the dashboard's live price the member sheet needs */
export interface LivePrice {
  available: boolean
  /** LKR per BTC; null while the price is down */
  btcLkrRate: number | null
}

export const getLivePrice = () => apiFetch<LivePrice>("/admin/analytics/price")

export const getMemberDetails = (id: string) =>
  apiFetch<MemberDetails>(`/admin/members/${encodeURIComponent(id)}/details`)
