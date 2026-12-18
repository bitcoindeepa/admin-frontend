import { apiFetch, toSearchParams } from "@/lib/api"
import type { MemberDetails, MemberFilters, MemberPage } from "../types"

export const getMembers = (filters: MemberFilters) =>
  apiFetch<MemberPage>(`/admin/members?${toSearchParams(filters)}`)

export const getMemberDetails = (id: string) =>
  apiFetch<MemberDetails>(`/admin/members/${encodeURIComponent(id)}/details`)
