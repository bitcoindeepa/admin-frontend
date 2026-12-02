import { useMemo, useState } from "react"
import { PlusIcon, ShieldUserIcon, UserPlusIcon } from "lucide-react"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import { DataTable, useDataTable } from "@/components/data-table"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { usePermissions } from "@/features/auth"

import { adminColumns } from "../components/admins-columns"
import { ChangeRoleDialog } from "../components/change-role-dialog"
import { DeleteRoleDialog } from "../components/delete-role-dialog"
import { InviteAdminDialog } from "../components/invite-admin-dialog"
import { InviteLinkDialog } from "../components/invite-link-dialog"
import { InvitesList } from "../components/invites-list"
import { RoleDialog } from "../components/role-dialog"
import { RolesList } from "../components/roles-list"
import { SetActiveDialog } from "../components/set-active-dialog"
import { useAdmins, useInvites, useRoles } from "../hooks/use-admins"
import type { AdminRole, AdminUser, SentInvite } from "../types"

const TABS = ["admins", "invites", "roles"] as const

function LoadError({ what, error }: { what: string; error: Error }) {
  return (
    <p className="text-sm text-destructive">
      Couldn&apos;t load {what}: {error.message}
    </p>
  )
}

export function AdminsPage() {
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(TABS).withDefault("admins")
  )
  const { data: me, can } = usePermissions()
  const canWrite = can("iam", "write")
  const admins = useAdmins()
  const invites = useInvites()
  const roles = useRoles()
  const roleList = roles.data ?? []

  const [inviting, setInviting] = useState(false)
  const [notEmailed, setNotEmailed] = useState<SentInvite | null>(null)
  const [changingRole, setChangingRole] = useState<AdminUser | null>(null)
  const [settingActive, setSettingActive] = useState<AdminUser | null>(null)
  // undefined: closed, null: new role
  const [editingRole, setEditingRole] = useState<AdminRole | null | undefined>()
  const [deletingRole, setDeletingRole] = useState<AdminRole | null>(null)

  const columns = useMemo(
    () =>
      adminColumns({
        meId: me?.id,
        canWrite,
        onChangeRole: setChangingRole,
        onSetActive: setSettingActive,
      }),
    [me?.id, canWrite]
  )
  const table = useDataTable({
    data: admins.data ?? [],
    columns,
    getRowId: (admin) => admin.id,
  })

  const refetch = () => {
    void admins.refetch()
    void invites.refetch()
    void roles.refetch()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ShieldUserIcon}
        title="Admins"
        description="Who can sign in to this dashboard, and what their role lets them do"
        onRefresh={refetch}
        refreshing={
          admins.isRefetching || invites.isRefetching || roles.isRefetching
        }
      >
        {canWrite &&
          (tab !== "roles" ? (
            <Button
              size="sm"
              disabled={!roles.data}
              onClick={() => setInviting(true)}
            >
              <UserPlusIcon />
              Invite admin
            </Button>
          ) : (
            <Button size="sm" onClick={() => setEditingRole(null)}>
              <PlusIcon />
              New role
            </Button>
          ))}
      </PageHeader>
      <Tabs value={tab} onValueChange={(value) => void setTab(value)}>
        <TabsList>
          <TabsTrigger value="admins">Admins</TabsTrigger>
          <TabsTrigger value="invites">
            Invites
            {!!invites.data?.length && (
              <Badge variant="secondary" className="px-1.5 py-0 text-xs">
                {invites.data.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="roles">Roles</TabsTrigger>
        </TabsList>
        <TabsContent value="admins" className="pt-2">
          {admins.isPending ? (
            <Skeleton className="h-48 w-full" />
          ) : admins.isError ? (
            <LoadError what="admins" error={admins.error} />
          ) : (
            <DataTable
              table={table}
              emptyMessage="No admins"
              emptyHint={null}
            />
          )}
        </TabsContent>
        <TabsContent value="invites" className="pt-2">
          {invites.isPending ? (
            <Skeleton className="h-48 w-full" />
          ) : invites.isError ? (
            <LoadError what="invites" error={invites.error} />
          ) : (
            <InvitesList
              invites={invites.data}
              canWrite={canWrite}
              onNotEmailed={setNotEmailed}
            />
          )}
        </TabsContent>
        <TabsContent value="roles" className="pt-2">
          {roles.isPending ? (
            <Skeleton className="h-48 w-full" />
          ) : roles.isError ? (
            <LoadError what="roles" error={roles.error} />
          ) : (
            <RolesList
              roles={roleList}
              features={me?.features ?? []}
              canWrite={canWrite}
              onEdit={setEditingRole}
              onDelete={setDeletingRole}
            />
          )}
        </TabsContent>
      </Tabs>

      <InviteAdminDialog
        open={inviting}
        onOpenChange={setInviting}
        roles={roleList}
        onNotEmailed={setNotEmailed}
      />
      <InviteLinkDialog
        invite={notEmailed}
        onClose={() => setNotEmailed(null)}
      />
      <ChangeRoleDialog
        admin={changingRole}
        roles={roleList}
        onClose={() => setChangingRole(null)}
      />
      <SetActiveDialog
        admin={settingActive}
        onClose={() => setSettingActive(null)}
      />
      <RoleDialog
        open={editingRole !== undefined}
        role={editingRole ?? null}
        features={me?.features ?? []}
        onClose={() => setEditingRole(undefined)}
      />
      <DeleteRoleDialog
        role={deletingRole}
        onClose={() => setDeletingRole(null)}
      />
    </div>
  )
}
