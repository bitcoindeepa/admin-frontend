import { createColumnHelper } from "@tanstack/react-table"
import {
  MoreHorizontalIcon,
  ShieldIcon,
  UserCheckIcon,
  UserXIcon,
} from "lucide-react"

import type {
  DataTableColumns,
  DataTableFeatures,
} from "@/components/data-table"
import { StatusBadge } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatDateTime } from "@/lib/format"

import type { AdminUser } from "../types"

const column = createColumnHelper<DataTableFeatures, AdminUser>()

export function adminColumns({
  meId,
  canWrite,
  onChangeRole,
  onSetActive,
}: {
  meId: string | undefined
  canWrite: boolean
  onChangeRole: (admin: AdminUser) => void
  onSetActive: (admin: AdminUser) => void
}): DataTableColumns<AdminUser> {
  return column.columns([
    column.accessor("name", {
      header: "Admin",
      cell: (info) => (
        <div className="flex flex-col">
          <span className="flex items-center gap-2">
            {info.getValue()}
            {info.row.original.id === meId && (
              <Badge variant="outline" className="px-1.5 py-0 text-xs">
                You
              </Badge>
            )}
          </span>
          <span className="text-xs text-muted-foreground">
            {info.row.original.email}
          </span>
        </div>
      ),
      meta: { mobileRole: "title" },
    }),
    column.accessor("roleName", {
      header: "Role",
      cell: (info) =>
        info.getValue() ?? (
          <span className="text-muted-foreground">No role</span>
        ),
    }),
    column.accessor("active", {
      header: "Status",
      cell: (info) =>
        info.getValue() ? (
          <StatusBadge tone="success">Active</StatusBadge>
        ) : (
          <StatusBadge tone="danger">Deactivated</StatusBadge>
        ),
      meta: { mobileRole: "aside" },
    }),
    column.accessor("lastActiveAt", {
      header: "Last active",
      cell: (info) => {
        const value = info.getValue()
        return value ? formatDateTime(value) : "—"
      },
      meta: { className: "whitespace-nowrap" },
    }),
    column.accessor("createdAt", {
      header: "Added",
      cell: (info) => formatDateTime(info.getValue()),
      meta: { className: "whitespace-nowrap" },
    }),
    column.display({
      id: "actions",
      header: "",
      meta: { className: "w-10 text-right" },
      cell: (info) => {
        const admin = info.row.original
        if (!canWrite || admin.id === meId) return null
        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" aria-label="Actions" />
              }
            >
              <MoreHorizontalIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => onChangeRole(admin)}>
                <ShieldIcon />
                Change role
              </DropdownMenuItem>
              <DropdownMenuItem
                variant={admin.active ? "destructive" : "default"}
                onClick={() => onSetActive(admin)}
              >
                {admin.active ? <UserXIcon /> : <UserCheckIcon />}
                {admin.active ? "Deactivate" : "Reactivate"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    }),
  ])
}
