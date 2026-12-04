import { Skeleton } from "@/components/ui/skeleton"
import { TransactionsTable, useTransactions } from "@/features/transactions"
import { useIsMobile } from "@/hooks/use-mobile"

/** Latest payments: 6 rows (5 on phones, where each is a tall card). */
export function RecentTransactionsWidget() {
  const isMobile = useIsMobile()
  const { data, isPending, isError, error } = useTransactions({
    pageSize: 10,
  })

  if (isPending) return <Skeleton className="h-64 w-full" />
  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Couldn&apos;t load transactions: {error.message}
      </p>
    )
  }
  if (data.items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No transactions yet
      </p>
    )
  }
  // The table clips rather than scrolls: give it room and scroll the widget instead
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <div className="md:min-w-[660px]">
        <TransactionsTable
          transactions={data.items.slice(0, isMobile ? 5 : 6)}
        />
      </div>
    </div>
  )
}
