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
      onRowClick={(tx) => void navigate(`/transactions?tx=${tx.id}`)}
    />
  )
}
