import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { useCreateAdmin } from "../hooks/use-admins"
import { MIN_ADMIN_PASSWORD_LENGTH, type AdminRole } from "../types"
import { RoleSelect } from "./role-select"

/** Add another admin with a role: they sign in with this email and password. */
export function AddAdminDialog({
  open,
  onOpenChange,
  roles,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  roles: AdminRole[]
}) {
  const create = useCreateAdmin()
  const [roleId, setRoleId] = useState<string | null>(null)

  const close = () => {
    create.reset()
    setRoleId(null)
    onOpenChange(false)
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!roleId) return
    const form = new FormData(event.currentTarget)
    create.mutate(
      {
        name: String(form.get("name")),
        email: String(form.get("email")),
        password: String(form.get("password")),
        roleId,
      },
      {
        onSuccess: (admin) => {
          toast.success(`${admin.email} can now sign in`)
          close()
        },
      }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
    >
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Add admin</DialogTitle>
            <DialogDescription>
              They can do what their role allows. Share the password with them
              securely.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="admin-name">Name</FieldLabel>
              <Input id="admin-name" name="name" maxLength={100} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="admin-email">Email</FieldLabel>
              <Input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="off"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="admin-password">Password</FieldLabel>
              <Input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={MIN_ADMIN_PASSWORD_LENGTH}
                maxLength={128}
                required
              />
              <FieldDescription>
                At least {MIN_ADMIN_PASSWORD_LENGTH} characters
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="admin-role">Role</FieldLabel>
              <RoleSelect
                id="admin-role"
                roles={roles}
                value={roleId}
                onChange={setRoleId}
              />
            </Field>
            {create.error && <FieldError>{create.error.message}</FieldError>}
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={create.isPending}
              onClick={close}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending || !roleId}>
              {create.isPending ? "Adding…" : "Add admin"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
