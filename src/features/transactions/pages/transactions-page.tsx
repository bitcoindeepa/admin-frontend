import { ReceiptTextIcon } from "lucide-react"

import {
  DataTable,
  DataTablePagination,
  PAGE_SIZES,
  useDataTable,
  type PageSize,
} from "@/components/data-table"
import { PageHeader } from "@/components/page-header"
import { TransactionDetailsSheet } from "../components/transaction-details-sheet"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

import { transactionColumns } from "../components/transactions-columns"
import { TransactionsFilters } from "../components/transactions-filters"
import { useTransactionFilters } from "../hooks/use-transaction-filters"
import { useTransactions } from "../hooks/use-transactions"

export function TransactionsPage() {
  const [{ tx: txId, ...filters }, setFilters] = useTransactionFilters()
  const {
    data,
    isPending,
    isError,
    error,
    isPlaceholderData,
    refetch,
    isRefetching,
  } = useTransactions(filters)

  const table = useDataTable({
    data: data?.items ?? [],
    columns: transactionColumns,
    getRowId: (tx) => tx.id,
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

  const selected = data?.items.find((t) => t.id === txId) ?? null
  const pastLastPage = data && data.items.length === 0 && data.total > 0

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ReceiptTextIcon}
        title="Transactions"
        description="PayHere payments: plan charges and one-time buys"
        onRefresh={() => void refetch()}
        refreshing={isRefetching}
      />
      <TransactionsFilters />
      <div className="flex flex-col gap-4">
        {isPending ? (
          <Skeleton className="h-96 w-full" />
        ) : isError ? (
          <p className="text-sm text-destructive">
            Couldn&apos;t load transactions: {error.message}
          </p>
        ) : (
          <>
            <DataTable
              table={table}
              dimmed={isPlaceholderData}
              onRowClick={(t) => void setFilters({ tx: t.id })}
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
                  "No transactions match these filters"
                )
              }
            />
            <DataTablePagination table={table} />
          </>
        )}
      </div>
      <TransactionDetailsSheet
        transaction={selected}
        onClose={() => void setFilters({ tx: null })}
      />
    </div>
  )
}
