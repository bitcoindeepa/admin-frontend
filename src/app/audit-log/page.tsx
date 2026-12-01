import { useMemo } from "react"
import { ScrollTextIcon } from "lucide-react"

import {
  DataTable,
  DataTablePagination,
  PAGE_SIZES,
  useDataTable,
  type PageSize,
} from "@/components/data-table"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

import { auditLogColumns } from "@/components/audit-log/columns"
import { AuditEntrySheet } from "@/components/audit-log/details-sheet"
import { AuditLogFilters } from "@/components/audit-log/filters"
import { useAuditLog } from "@/hooks/use-audit-log"
import { useAuditLogFilters } from "@/hooks/use-audit-log-filters"

/**
 * Who did what as an admin: dashboard requests, sign-ins, MCP client
 * consents and DB MCP queries (backend audit_log).
 */
export function AuditLogPage() {
  const [{ entry: entryId, ...filters }, setFilters] = useAuditLogFilters()
  const {
    data,
    isPending,
    isError,
    error,
    isPlaceholderData,
    refetch,
    isRefetching,
  } = useAuditLog(filters)
  const columns = useMemo(
    () => auditLogColumns((entry) => void setFilters({ entry: entry.id })),
    [setFilters]
  )

  const table = useDataTable({
    data: data?.items ?? [],
    columns,
    getRowId: (entry) => entry.id,
    pagination: {
      page: filters.page,
      pageSize: filters.pageSize,
      total: data?.total ?? 0,
      onChange: ({ page, pageSize }) =>
        void setFilters(
          pageSize !== filters.pageSize
            ? {
                pageSize: PAGE_SIZES.includes(pageSize as PageSize)
                  ? (pageSize as PageSize)
                  : null,
                page: null,
              }
            : { page }
        ),
    },
  })

  const selected = data?.items.find((item) => item.id === entryId) ?? null
  const pastLastPage = data && data.items.length === 0 && data.total > 0

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ScrollTextIcon}
        title="Audit Log"
        description="Admin requests, sign-ins, MCP consents and DB MCP queries"
        onRefresh={() => void refetch()}
        refreshing={isRefetching}
      />
      <AuditLogFilters />
      <div className="flex flex-col gap-4">
        {isPending ? (
          <Skeleton className="h-96 w-full" />
        ) : isError ? (
          <p className="text-sm text-destructive">
            Couldn&apos;t load the audit log: {error.message}
          </p>
        ) : (
          <>
            <DataTable
              table={table}
              dimmed={isPlaceholderData}
              onRowClick={(entry) => void setFilters({ entry: entry.id })}
              emptyMessage={
                pastLastPage ? (
                  <div className="flex flex-col items-center gap-2">
                    This page is empty.
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void setFilters({ page: null })}
                    >
                      Go to first page
                    </Button>
                  </div>
                ) : (
                  "Nothing in the audit log matches these filters"
                )
              }
            />
            <DataTablePagination table={table} />
          </>
        )}
      </div>
      <AuditEntrySheet
        entry={selected}
        onClose={() => void setFilters({ entry: null })}
      />
    </div>
  )
}
