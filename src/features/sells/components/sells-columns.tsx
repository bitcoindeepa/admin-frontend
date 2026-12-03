import { createColumnHelper } from "@tanstack/react-table"

import type {
  DataTableColumns,
  DataTableFeatures,
} from "@/components/data-table"
import { formatDateTime, formatLkr, formatNumber } from "@/lib/format"

import type { Sell } from "../types"
import { SellStatusBadge } from "./sell-status-badge"

const column = createColumnHelper<DataTableFeatures, Sell>()

const date = column.accessor("createdAt", {
  header: "Date",
  cell: (info) => formatDateTime(info.getValue()),
  meta: { className: "whitespace-nowrap" },
})
const member = column.accessor("user", {
  header: "Member",
  cell: (info) => {
    const user = info.getValue()
    return user ? (
      <div className="flex flex-col">
        <span>{user.name}</span>
        <span className="text-xs text-muted-foreground">{user.id}</span>
      </div>
    ) : (
      "—"
    )
  },
})
const sats = column.accessor("sats", {
  header: "Sats",
  cell: (info) => formatNumber(info.getValue()),
  meta: { className: "text-right tabular-nums" },
})
const paidOut = column.accessor("amountLkr", {
  header: "Paid out",
  cell: (info) => formatLkr(info.getValue()),
  meta: { className: "text-right tabular-nums" },
})
const fees = column.accessor((sell) => sell.feeLkr + sell.bankChargeLkr, {
  id: "fees",
  header: "Fee + bank",
  cell: (info) => formatLkr(info.getValue()),
  meta: { className: "text-right tabular-nums text-muted-foreground" },
})
const bank = column.accessor("bank", {
  header: "Bank",
  cell: (info) => {
    const bank = info.getValue()
    return bank ? (
      <div className="flex flex-col">
        <span>{bank.name}</span>
        <span className="text-xs text-muted-foreground">
          ••••{bank.accountLast4}
        </span>
      </div>
    ) : (
      "—"
    )
  },
})
const status = column.accessor("status", {
  header: "Status",
  cell: (info) => <SellStatusBadge status={info.getValue()} />,
  meta: { mobileRole: "aside" },
})

/** Full set for the Sells page */
export const sellColumns: DataTableColumns<Sell> = [
  date,
  member,
  sats,
  paidOut,
  fees,
  bank,
  status,
]

/** Compact set for the dashboard */
export const recentSellColumns: DataTableColumns<Sell> = [
  date,
  member,
  sats,
  paidOut,
  status,
]
