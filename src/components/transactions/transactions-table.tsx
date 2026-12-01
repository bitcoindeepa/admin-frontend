import { DataTable, useDataTable } from "@/components/data-table"

import type { Transaction } from "@/types/transaction"
import { recentTransactionColumns } from "./columns"

/** Read-only list without pagination (dashboard). */
export function TransactionsTable({
  transactions,
}: {
  transactions: Transaction[]
}) {
  const table = useDataTable({
    data: transactions,
    columns: recentTransactionColumns,
    getRowId: (tx) => tx.id,
  })
  return <DataTable table={table} emptyMessage="No transactions yet" />
}
