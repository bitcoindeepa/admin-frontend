import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"

import { useSetAdminRole } from "../hooks/use-admins"
import type { AdminRole, AdminUser } from "../types"
import { RoleSelect } from "./role-select"

export function ChangeRoleDialog({
  admin,
  roles,
  onClose,
}: {
  admin: AdminUser | null
  roles: AdminRole[]
  onClose: () => void
}) {
  const setRole = useSetAdminRole()
  const [roleId, setRoleId] = useState<string | null>(admin?.roleId ?? null)
  // Reset the picked role whenever a different admin is opened
  const [shownFor, setShownFor] = useState(admin?.id)
  if (admin?.id !== shownFor) {
    setShownFor(admin?.id)
    setRoleId(admin?.roleId ?? null)
  }

  const close = () => {
    if (setRole.isPending) return
    setRole.reset()
    onClose()
  }

  const onSave = () => {
    if (!admin) return
    setRole.mutate(
      { id: admin.id, roleId },
      {
        onSuccess: (updated) => {
          toast.success(
            `${updated.name} is now ${updated.roleName ?? "without a role"}`
          )
          setRole.reset()
          onClose()
        },
      }
    )
  }

  return (
    <Dialog open={!!admin} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change role</DialogTitle>
          <DialogDescription>
            {admin?.name} ({admin?.email}). The change applies on their next
            page load.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="change-role">Role</FieldLabel>
          <RoleSelect
            id="change-role"
            roles={roles}
            value={roleId}
            onChange={setRoleId}
            allowNone
          />
        </Field>
        {setRole.error && <FieldError>{setRole.error.message}</FieldError>}
        <DialogFooter>
          <Button
            variant="outline"
            disabled={setRole.isPending}
            onClick={close}
          >
            Cancel
          </Button>
          <Button
            disabled={setRole.isPending || roleId === (admin?.roleId ?? null)}
            onClick={onSave}
          >
            {setRole.isPending ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
