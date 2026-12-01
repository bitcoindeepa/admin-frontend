import { apiFetch, toSearchParams } from "@/lib/api"
import type { MemberFilters, MemberPage } from "../types"

export const getMembers = (filters: MemberFilters) =>
  apiFetch<MemberPage>(`/admin/members?${toSearchParams(filters)}`)
