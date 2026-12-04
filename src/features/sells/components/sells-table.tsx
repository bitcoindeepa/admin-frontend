import { useNavigate } from "react-router"

import { DataTable, useDataTable } from "@/components/data-table"

import type { Sell } from "../types"
import { recentSellColumns } from "./sells-columns"

/** Read-only list without pagination (dashboard). Rows open on the Sells page. */
export function SellsTable({ sells }: { sells: Sell[] }) {
  const navigate = useNavigate()
  const table = useDataTable({
    data: sells,
    columns: recentSellColumns,
    getRowId: (sell) => sell.id,
  })
  return (
    <DataTable
      table={table}
      emptyMessage="No sales yet"
      emptyHint={null}
      onRowClick={(sell) => {
        // q narrows the list to this sale, so the sheet finds it on any later visit
        const id = encodeURIComponent(sell.id)
        void navigate(`/sells?q=${id}&sale=${id}`)
      }}
    />
  )
}
