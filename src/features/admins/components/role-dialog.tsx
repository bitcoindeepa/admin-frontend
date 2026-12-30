import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { FeatureInfo, PermissionMap } from "@/features/auth"

import { useSaveRole } from "../hooks/use-admins"
import type { AdminRole, PermissionsInput } from "../types"

type Draft = {
  name: string
  description: string
  permissions: PermissionsInput
}

const draftFor = (role: AdminRole | null): Draft => ({
  name: role?.name ?? "",
  description: role?.description ?? "",
  permissions: role ? { ...role.permissions } : {},
})

/** Create a role, or edit one: name, description and read/write per feature. */
export function RoleDialog({
  open,
  role,
  features,
  onClose,
}: {
  open: boolean
  /** null: a new role */
  role: AdminRole | null
  features: FeatureInfo[]
  onClose: () => void
}) {
  const save = useSaveRole()
  const [draft, setDraft] = useState<Draft>(() => draftFor(role))
  const [shownFor, setShownFor] = useState<string | null | undefined>()
  const key = open ? (role?.id ?? "new") : undefined
  if (key !== shownFor) {
    setShownFor(key)
    setDraft(draftFor(role))
    save.reset()
  }

  const grant = (feature: keyof PermissionMap) =>
    draft.permissions[feature] ?? { read: false, write: false }

  const setGrant = (
    feature: keyof PermissionMap,
    level: "read" | "write",
    on: boolean
  ) => {
    const current = grant(feature)
    // Write needs read; taking read away takes write too
    const next =
      level === "write"
        ? { read: on || current.read, write: on }
        : { read: on, write: on && current.write }
    setDraft((d) => ({
      ...d,
      permissions: { ...d.permissions, [feature]: next },
    }))
  }

  const close = () => {
    if (!save.isPending) onClose()
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    save.mutate(
      {
        id: role?.id ?? null,
        input: {
          name: draft.name.trim(),
          description: draft.description.trim(),
          permissions: draft.permissions,
        },
      },
      {
        onSuccess: (saved) => {
          toast.success(role ? `${saved.name} saved` : `${saved.name} created`)
          onClose()
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{role ? `Edit ${role.name}` : "New role"}</DialogTitle>
            <DialogDescription>
              Pick what admins with this role can see (read) and change (write).
              Changes apply on their next page load.
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="role-name">Name</FieldLabel>
            <Input
              id="role-name"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              maxLength={100}
              disabled={role?.isSystem}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="role-description">Description</FieldLabel>
            <Textarea
              id="role-description"
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
              maxLength={500}
              rows={2}
              className="resize-none"
            />
          </Field>
          <div className="overflow-hidden rounded-lg border">
            <div className="grid grid-cols-[1fr_4rem_4rem] items-center gap-2 border-b bg-muted/50 px-3 py-2 text-sm font-semibold">
              <span>Feature</span>
              <span className="text-center">Read</span>
              <span className="text-center">Write</span>
            </div>
            <div className="max-h-80 divide-y overflow-y-auto">
              {features.map((feature) => {
                const current = grant(feature.key)
                return (
                  <div
                    key={feature.key}
                    className="grid grid-cols-[1fr_4rem_4rem] items-center gap-2 px-3 py-2"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {feature.label}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {feature.writeLabel
                          ? `Write: ${feature.writeLabel}`
                          : feature.description}
                      </span>
                    </div>
                    <div className="flex justify-center">
                      <Checkbox
                        aria-label={`${feature.label}: read`}
                        checked={current.read}
                        onCheckedChange={(on) =>
                          setGrant(feature.key, "read", on)
                        }
                      />
                    </div>
                    <div className="flex justify-center">
                      {feature.writeLabel ? (
                        <Checkbox
                          aria-label={`${feature.label}: write`}
                          checked={current.write}
                          onCheckedChange={(on) =>
                            setGrant(feature.key, "write", on)
                          }
                        />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          {save.error && <FieldError>{save.error.message}</FieldError>}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={save.isPending}
              onClick={close}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={save.isPending || !draft.name.trim()}
            >
              {save.isPending ? "Saving…" : role ? "Save" : "Create role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
