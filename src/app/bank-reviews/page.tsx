import { useMemo } from "react"
import { LandmarkIcon } from "lucide-react"

import {
  DataTable,
  DataTablePagination,
  DataTableSearch,
  PAGE_SIZES,
  useDataTable,
  type PageSize,
} from "@/components/data-table"
import { BankReviewDetailsSheet } from "@/components/bank-reviews/details-sheet"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { bankReviewColumns } from "@/components/bank-reviews/columns"
import { useBankReviewFilters } from "@/hooks/use-bank-review-filters"
import {
  useBankReviews,
  usePendingBankReviewCount,
} from "@/hooks/use-bank-reviews"
import type { BankReviewStatus } from "@/types/bank-review"

const tabs: { value: BankReviewStatus; label: string }[] = [
  { value: "PENDING_REVIEW", label: "Pending" },
  { value: "VERIFIED", label: "Verified" },
  { value: "REJECTED", label: "Rejected" },
]

const emptyMessages: Record<BankReviewStatus, string> = {
  PENDING_REVIEW: "No bank accounts awaiting review",
  VERIFIED: "No verified bank accounts",
  REJECTED: "No rejected bank accounts",
}

export function BankReviewsPage() {
  const [filters, setFilters] = useBankReviewFilters()
  const { review: reviewId, ...listFilters } = filters
  const {
    data,
    isPending,
    isError,
    error,
    isPlaceholderData,
    refetch,
    isRefetching,
  } = useBankReviews(listFilters)
  const { data: pending, refetch: refetchPending } = usePendingBankReviewCount()

  const columns = useMemo(
    () => bankReviewColumns((r) => void setFilters({ review: r.id })),
    [setFilters]
  )
  const table = useDataTable({
    data: data?.items ?? [],
    columns,
    getRowId: (row) => row.id,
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

  const selected = data?.items.find((r) => r.id === reviewId) ?? null

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LandmarkIcon}
        title="Bank Reviews"
        description={
          pending?.pending
            ? `${pending.pending} bank account${pending.pending === 1 ? "" : "s"} waiting for review`
            : "Check members' bank statements before payouts"
        }
        onRefresh={() => {
          void refetch()
          void refetchPending()
        }}
        refreshing={isRefetching}
      />
      <div className="flex flex-wrap items-end justify-between gap-2">
        <Tabs
          value={filters.status}
          onValueChange={(status: BankReviewStatus) =>
            void setFilters({ status, page: null, review: null })
          }
        >
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
                {tab.value === "PENDING_REVIEW" && !!pending?.pending && (
                  <Badge className="ml-1 h-5 min-w-5 px-1 tabular-nums">
                    {pending.pending}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <DataTableSearch
          value={filters.q}
          onChange={(q) =>
            void setFilters({ q, page: null }, { history: "replace" })
          }
          placeholder="Telegram ID, name or account number"
          label="Search bank accounts"
        />
      </div>

      <div className="flex flex-col gap-4">
        {isPending ? (
          <Skeleton className="h-96 w-full" />
        ) : isError ? (
          <p className="text-sm text-destructive">
            Couldn&apos;t load bank accounts: {error.message}
          </p>
        ) : (
          <>
            <DataTable
              table={table}
              dimmed={isPlaceholderData}
              onRowClick={(r) => void setFilters({ review: r.id })}
              emptyMessage={
                filters.q
                  ? "No bank accounts match this search"
                  : emptyMessages[filters.status]
              }
            />
            <DataTablePagination table={table} />
          </>
        )}
      </div>

      <BankReviewDetailsSheet
        review={selected}
        onClose={() => void setFilters({ review: null })}
      />
    </div>
  )
}
