import { Skeleton } from "@/components/ui/skeleton"
import { TransactionsTable, useTransactions } from "@/features/transactions"

export function RecentTransactionsWidget() {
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
  return <TransactionsTable transactions={data.items} />
}
