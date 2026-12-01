import { apiFetch, toSearchParams } from "@/lib/api-utils"
import type { MemberFilters, MemberPage } from "@/types/member"

export const getMembers = (filters: MemberFilters) =>
  apiFetch<MemberPage>(`/admin/members?${toSearchParams(filters)}`)
