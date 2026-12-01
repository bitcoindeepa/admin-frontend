import { apiFetch, toSearchParams } from "@/lib/api-utils"
import type { AuditFilters, AuditPage } from "@/types/audit-log"

export const getAuditLog = (filters: AuditFilters) =>
  apiFetch<AuditPage>(`/admin/audit-log?${toSearchParams(filters)}`)
