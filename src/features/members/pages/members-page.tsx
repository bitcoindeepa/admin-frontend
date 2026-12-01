import { UsersIcon } from "lucide-react"

import {
  DataTable,
  DataTablePagination,
  PAGE_SIZES,
  useDataTable,
  type PageSize,
} from "@/components/data-table"
import { MemberDetailsSheet } from "../components/member-details-sheet"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

import { memberColumns } from "../components/members-columns"
import { MembersFilters } from "../components/members-filters"
import { useMemberFilters } from "../hooks/use-member-filters"
import { useMembers } from "../hooks/use-members"

export function MembersPage() {
  const [{ member: memberId, ...filters }, setFilters] = useMemberFilters()
  const {
    data,
    isPending,
    isError,
    error,
    isPlaceholderData,
    refetch,
    isRefetching,
  } = useMembers(filters)

  const table = useDataTable({
    data: data?.items ?? [],
    columns: memberColumns,
    getRowId: (member) => member.id,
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

  const selected = data?.items.find((m) => m.id === memberId) ?? null
  const pastLastPage = data && data.items.length === 0 && data.total > 0

  return (
    <div className="space-y-6">
      <PageHeader
        icon={UsersIcon}
        title="Members"
        description="Telegram members, KYC and what they have bought"
        onRefresh={() => void refetch()}
        refreshing={isRefetching}
      />
      <MembersFilters />
      <div className="flex flex-col gap-4">
        {isPending ? (
          <Skeleton className="h-96 w-full" />
        ) : isError ? (
          <p className="text-sm text-destructive">
            Couldn&apos;t load members: {error.message}
          </p>
        ) : (
          <>
            <DataTable
              table={table}
              dimmed={isPlaceholderData}
              onRowClick={(m) => void setFilters({ member: m.id })}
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
                  "No members match these filters"
                )
              }
            />
            <DataTablePagination table={table} />
          </>
        )}
      </div>
      <MemberDetailsSheet
        member={selected}
        onClose={() => void setFilters({ member: null })}
      />
    </div>
  )
}
