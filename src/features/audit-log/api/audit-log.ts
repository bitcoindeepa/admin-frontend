import { apiFetch, toSearchParams } from "@/lib/api"
import type { AuditFilters, AuditPage } from "../types"

export const getAuditLog = (filters: AuditFilters) =>
  apiFetch<AuditPage>(`/admin/audit-log?${toSearchParams(filters)}`)
