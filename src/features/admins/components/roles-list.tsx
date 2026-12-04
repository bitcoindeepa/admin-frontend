import { LockIcon, PencilIcon, Trash2Icon, UsersIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { FeatureInfo } from "@/features/auth"

import type { AdminRole } from "../types"

/** Short summary of a role's grants: "Members", "Bank reviews (write)". */
function grantSummary(role: AdminRole, features: FeatureInfo[]) {
  return features
    .filter((f) => role.permissions[f.key]?.read)
    .map((f) => ({
      key: f.key,
      label: f.label,
      write: role.permissions[f.key].write && f.writeLabel !== null,
    }))
}

export function RolesList({
  roles,
  features,
  canWrite,
  onEdit,
  onDelete,
}: {
  roles: AdminRole[]
  features: FeatureInfo[]
  canWrite: boolean
  onEdit: (role: AdminRole) => void
  onDelete: (role: AdminRole) => void
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {roles.map((role) => {
        const grants = grantSummary(role, features)
        return (
          <Card key={role.id}>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{role.name}</h3>
                    {role.isSystem && (
                      <Badge
                        variant="secondary"
                        className="px-1.5 py-0 text-xs"
                      >
                        System
                      </Badge>
                    )}
                  </div>
                  {role.description && (
                    <p className="text-sm text-muted-foreground">
                      {role.description}
                    </p>
                  )}
                </div>
                {canWrite &&
                  (role.isSuperAdmin ? (
                    <LockIcon
                      className="mt-1 size-4 shrink-0 text-muted-foreground"
                      aria-label="Super Admin can't be changed"
                    />
                  ) : (
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${role.name}`}
                        onClick={() => onEdit(role)}
                      >
                        <PencilIcon />
                      </Button>
                      {!role.isSystem && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${role.name}`}
                          onClick={() => onDelete(role)}
                        >
                          <Trash2Icon />
                        </Button>
                      )}
                    </div>
                  ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {role.isSuperAdmin ? (
                  <Badge variant="outline">Everything</Badge>
                ) : grants.length === 0 ? (
                  <span className="text-sm text-muted-foreground">
                    No access
                  </span>
                ) : (
                  grants.map((g) => (
                    <Badge key={g.key} variant="outline">
                      {g.label}
                      {g.write && (
                        <span className="text-muted-foreground">· write</span>
                      )}
                    </Badge>
                  ))
                )}
              </div>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <UsersIcon className="size-3.5" />
                {role.adminCount} admin{role.adminCount === 1 ? "" : "s"}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
