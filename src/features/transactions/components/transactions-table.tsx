import { useNavigate } from "react-router"

import { DataTable, useDataTable } from "@/components/data-table"
import type { Transaction } from "../types"

import { recentTransactionColumns } from "./transactions-columns"

/** Read-only list without pagination (dashboard). Rows open on the Transactions page. */
export function TransactionsTable({
  transactions,
}: {
  transactions: Transaction[]
}) {
  const navigate = useNavigate()
  const table = useDataTable({
    data: transactions,
    columns: recentTransactionColumns,
    getRowId: (tx) => tx.id,
  })
  return (
    <DataTable
      table={table}
      emptyMessage="No transactions yet"
      emptyHint={null}
      onRowClick={(tx) => {
        // q narrows the list to this payment, so the sheet finds it on any later visit
        const id = encodeURIComponent(tx.id)
        void navigate(`/transactions?q=${id}&tx=${id}`)
      }}
    />
  )
}
