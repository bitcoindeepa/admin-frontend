import { HandCoinsIcon } from "lucide-react"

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

import { SellDetailsSheet } from "../components/sell-details-sheet"
import { sellColumns } from "../components/sells-columns"
import { SellsFilters } from "../components/sells-filters"
import { useSellFilters } from "../hooks/use-sell-filters"
import { useSells } from "../hooks/use-sells"

export function SellsPage() {
  const [{ sale: saleId, ...filters }, setFilters] = useSellFilters()
  const {
    data,
    isPending,
    isError,
    error,
    isPlaceholderData,
    refetch,
    isRefetching,
  } = useSells(filters)

  const table = useDataTable({
    data: data?.items ?? [],
    columns: sellColumns,
    getRowId: (sell) => sell.id,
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

  const selected = data?.items.find((s) => s.id === saleId) ?? null
  const pastLastPage = data && data.items.length === 0 && data.total > 0

  return (
    <div className="space-y-6">
      <PageHeader
        icon={HandCoinsIcon}
        title="Sells"
        description="Members selling sats for LKR, paid out by CeyPay"
        onRefresh={() => void refetch()}
        refreshing={isRefetching}
      />
      <SellsFilters />
      <div className="flex flex-col gap-4">
        {isPending ? (
          <Skeleton className="h-96 w-full" />
        ) : isError ? (
          <p className="text-sm text-destructive">
            Couldn&apos;t load sales: {error.message}
          </p>
        ) : (
          <>
            <DataTable
              table={table}
              dimmed={isPlaceholderData}
              onRowClick={(s) => void setFilters({ sale: s.id })}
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
                  "No sales match these filters"
                )
              }
            />
            <DataTablePagination table={table} />
          </>
        )}
      </div>
      <SellDetailsSheet
        sell={selected}
        onClose={() => void setFilters({ sale: null })}
      />
    </div>
  )
}
