import { useState } from "react"
import { ShieldUserIcon, UserPlusIcon } from "lucide-react"

import { DataTable, useDataTable } from "@/components/data-table"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

import { useAdmins } from "@/hooks/use-admins"
import { adminColumns } from "@/components/admins/columns"
import { AddAdminDialog } from "@/components/admins/add-admin-dialog"

export function AdminsPage() {
  const [adding, setAdding] = useState(false)
  const { data, isPending, isError, error, refetch, isRefetching } = useAdmins()

  const table = useDataTable({
    data: data ?? [],
    columns: adminColumns,
    getRowId: (admin) => admin.id,
  })

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ShieldUserIcon}
        title="Admins"
        description="People who can sign in to this dashboard"
        onRefresh={() => void refetch()}
        refreshing={isRefetching}
      >
        <Button size="sm" onClick={() => setAdding(true)}>
          <UserPlusIcon />
          Add admin
        </Button>
      </PageHeader>
      <div>
        {isPending ? (
          <Skeleton className="h-48 w-full" />
        ) : isError ? (
          <p className="text-sm text-destructive">
            Couldn&apos;t load admins: {error.message}
          </p>
        ) : (
          <DataTable table={table} emptyMessage="No admins" emptyHint={null} />
        )}
      </div>
      <AddAdminDialog open={adding} onOpenChange={setAdding} />
    </div>
  )
}
