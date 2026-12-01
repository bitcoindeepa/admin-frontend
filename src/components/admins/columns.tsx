import { createColumnHelper } from "@tanstack/react-table"

import type {
  DataTableColumns,
  DataTableFeatures,
} from "@/components/data-table"
import { StatusBadge } from "@/components/status-badge"
import { formatDateTime } from "@/lib/format"

import type { AdminUser } from "@/types/admin"

const column = createColumnHelper<DataTableFeatures, AdminUser>()

const columns = column.columns([
  column.accessor("name", { header: "Name" }),
  column.accessor("email", { header: "Email" }),
  column.accessor("banned", {
    header: "Status",
    cell: (info) =>
      info.getValue() ? (
        <StatusBadge tone="danger">Banned</StatusBadge>
      ) : (
        <StatusBadge tone="success">Active</StatusBadge>
      ),
    meta: { mobileRole: "aside" },
  }),
  column.accessor("createdAt", {
    header: "Added",
    cell: (info) => formatDateTime(info.getValue()),
    meta: { className: "whitespace-nowrap" },
  }),
])

export const adminColumns: DataTableColumns<AdminUser> = columns
