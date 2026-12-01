import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { getAuditLog } from "@/lib/api/audit-log"
import type { AuditFilters } from "@/types/audit-log"

export function useAuditLog(filters: AuditFilters) {
  return useQuery({
    queryKey: ["admin", "audit-log", filters],
    queryFn: () => getAuditLog(filters),
    placeholderData: keepPreviousData,
  })
}
