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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { useCreateInvite } from "../hooks/use-admins"
import type { AdminRole, SentInvite } from "../types"
import { RoleSelect } from "./role-select"

/** Invite someone by email with a role; they set their own password. */
export function InviteAdminDialog({
  open,
  onOpenChange,
  roles,
  onNotEmailed,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  roles: AdminRole[]
  /** The email didn't go out: show the link to pass on */
  onNotEmailed: (invite: SentInvite) => void
}) {
  const create = useCreateInvite()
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
        roleId,
      },
      {
        onSuccess: (invite) => {
          if (invite.emailSent) toast.success(`Invite sent to ${invite.email}`)
          else onNotEmailed(invite)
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
            <DialogTitle>Invite admin</DialogTitle>
            <DialogDescription>
              They get an email to set their password. The link works once, for
              7 days.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="invite-name">Name</FieldLabel>
              <Input id="invite-name" name="name" maxLength={100} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="invite-email">Email</FieldLabel>
              <Input
                id="invite-email"
                name="email"
                type="email"
                autoComplete="off"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="invite-role">Role</FieldLabel>
              <RoleSelect
                id="invite-role"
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
              {create.isPending ? "Sending…" : "Send invite"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
